const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Store = require('../models/Store');
const User = require('../models/User');
const { protect, admin, shopOwner } = require('../middleware/authMiddleware');

const router = express.Router();

// Calculate EMI
const calculateEMI = (principal, months, annualRate) => {
    const r = annualRate / (12 * 100); // monthly interest rate
    if (r === 0) return { monthly: Math.ceil(principal / months), total: principal, interest: 0 };
    const emi = Math.ceil((principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
    const total = emi * months;
    return { monthly: emi, total, interest: total - principal };
};

// @route   POST /api/orders
// @desc    Create new order (with EMI support)
router.post('/', protect, async (req, res) => {
    try {
        const { items, shippingAddress, paymentMethod, emiMonths } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        let totalAmount = 0;
        const orderItems = [];
        let storeRef = null;

        for (const item of items) {
            const product = await Product.findById(item.product).populate('store');
            if (!product) {
                return res.status(404).json({ message: `Product not found: ${item.product}` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
            }

            totalAmount += product.price * item.quantity;
            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity,
                image: product.image
            });

            // Use the first item's store as order store
            if (!storeRef && product.store) {
                storeRef = product.store._id || product.store;
            }

            // Reduce stock
            product.stock -= item.quantity;
            await product.save();
        }

        // Build order data
        const orderData = {
            user: req.user._id,
            items: orderItems,
            totalAmount,
            shippingAddress,
            paymentMethod: paymentMethod || 'COD',
            store: storeRef
        };

        // Handle EMI
        if (paymentMethod === 'EMI') {
            const months = [3, 6, 12].includes(Number(emiMonths)) ? Number(emiMonths) : 6;
            const annualRate = 12; // 12% annual interest for EMI
            const emiCalc = calculateEMI(totalAmount, months, annualRate);
            orderData.emiDetails = {
                months,
                monthlyAmount: emiCalc.monthly,
                interestRate: annualRate,
                totalWithInterest: emiCalc.total
            };
        }

        const order = await Order.create(orderData);
        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/orders/my
// @desc    Get logged in customer's orders
router.get('/my', protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .populate('items.product', 'name image')
            .populate('store', 'name phone');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/orders/store
// @desc    Get all orders for the shop owner's store
router.get('/store', protect, shopOwner, async (req, res) => {
    try {
        if (!req.user.storeId) {
            return res.status(400).json({ message: 'No store associated with your account' });
        }
        const orders = await Order.find({ store: req.user.storeId })
            .sort({ createdAt: -1 })
            .populate('user', 'name email phone')
            .populate('items.product', 'name image');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/orders
// @desc    Get all orders (admin only)
router.get('/', protect, admin, async (req, res) => {
    try {
        const orders = await Order.find()
            .sort({ createdAt: -1 })
            .populate('user', 'name email')
            .populate('items.product', 'name image')
            .populate('store', 'name');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
router.get('/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('user', 'name email')
            .populate('items.product', 'name image')
            .populate('store', 'name phone');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Customer can see their own order; shop owner can see orders from their store; admin sees all
        if (
            order.user._id.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin' &&
            !(req.user.role === 'shop' && req.user.storeId?.toString() === order.store?._id?.toString())
        ) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status - shop owner or admin
router.put('/:id/status', protect, shopOwner, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Shop owner can only update orders from their store
        if (req.user.role === 'shop') {
            if (!req.user.storeId || req.user.storeId.toString() !== order.store?.toString()) {
                return res.status(403).json({ message: 'Not authorized' });
            }
        }

        order.status = req.body.status;
        if (req.body.status === 'Delivered') {
            order.deliveredAt = Date.now();
        }
        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/orders/notify-customer
// @desc    Shop owner sends stock-out/availability notification to a customer
router.post('/notify-customer', protect, shopOwner, async (req, res) => {
    try {
        const { customerId, message, productName } = req.body;

        if (!customerId || !message) {
            return res.status(400).json({ message: 'Customer ID and message are required' });
        }

        const customer = await User.findById(customerId);
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        // Get shop store name
        const store = await Store.findById(req.user.storeId);
        const storeName = store ? store.name : 'Local Store';

        customer.notifications.push({
            message,
            fromStore: req.user.storeId,
            fromStoreName: storeName,
            productName: productName || '',
            read: false
        });

        await customer.save();

        res.json({ message: `Notification sent to ${customer.name}` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
