const express = require('express');
const Product = require('../models/Product');
const Store = require('../models/Store');
const { protect, admin, shopOwner } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with search, filter, sort, pagination
router.get('/', async (req, res) => {
    try {
        const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12, featured, storeId } = req.query;

        let query = {};

        // Filter by store
        if (storeId) {
            query.store = storeId;
        }

        // Search
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { brand: { $regex: search, $options: 'i' } }
            ];
        }

        // Category filter
        if (category && category !== 'All') {
            query.category = category;
        }

        // Price range
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Featured
        if (featured === 'true') {
            query.featured = true;
        }

        // Sort
        let sortOption = {};
        switch (sort) {
            case 'price_low': sortOption = { price: 1 }; break;
            case 'price_high': sortOption = { price: -1 }; break;
            case 'rating': sortOption = { rating: -1 }; break;
            case 'newest': sortOption = { createdAt: -1 }; break;
            default: sortOption = { createdAt: -1 };
        }

        const total = await Product.countDocuments(query);
        const products = await Product.find(query)
            .populate('store', 'name address.city')
            .sort(sortOption)
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit));

        res.json({
            products,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/products/categories
// @desc    Get all categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/products/my
// @desc    Get products for logged-in shop owner's store
router.get('/my', protect, shopOwner, async (req, res) => {
    try {
        if (!req.user.storeId) {
            return res.status(404).json({ message: 'No store associated with this account' });
        }
        const products = await Product.find({ store: req.user.storeId }).sort({ createdAt: -1 });
        res.json({ products, total: products.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/products/:id
// @desc    Get single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('store', 'name address phone');
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/products
// @desc    Create product - admin OR shop owner (linked to their store)
router.post('/', protect, shopOwner, async (req, res) => {
    try {
        let productData = { ...req.body };

        // If shop owner, force store to their own store
        if (req.user.role === 'shop') {
            if (!req.user.storeId) {
                return res.status(400).json({ message: 'No store associated with your account' });
            }
            productData.store = req.user.storeId;
        }

        const product = await Product.create(productData);
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/products/:id
// @desc    Update product - admin OR shop owner of that product
router.put('/:id', protect, shopOwner, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Shop owner can only edit their own products
        if (req.user.role === 'shop') {
            if (!product.store || product.store.toString() !== req.user.storeId?.toString()) {
                return res.status(403).json({ message: 'Not authorized to edit this product' });
            }
        }

        const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/products/:id
// @desc    Delete product - admin OR shop owner of that product
router.delete('/:id', protect, shopOwner, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Shop owner can only delete their own products
        if (req.user.role === 'shop') {
            if (!product.store || product.store.toString() !== req.user.storeId?.toString()) {
                return res.status(403).json({ message: 'Not authorized to delete this product' });
            }
        }

        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
