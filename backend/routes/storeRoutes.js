const express = require('express');
const Store = require('../models/Store');
const Product = require('../models/Product');
const { protect, admin, shopOwner } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/stores
// @desc    Get all stores
router.get('/', async (req, res) => {
    try {
        const { city, search } = req.query;
        let query = { isActive: true };

        if (city) {
            query['address.city'] = { $regex: city, $options: 'i' };
        }
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { 'address.city': { $regex: search, $options: 'i' } }
            ];
        }

        const stores = await Store.find(query).sort({ rating: -1 });
        res.json(stores);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/stores/my
// @desc    Get the store owned by the logged-in shop user
router.get('/my', protect, shopOwner, async (req, res) => {
    try {
        const store = await Store.findOne({ ownerUserId: req.user._id });
        if (!store) {
            return res.status(404).json({ message: 'No store found for this account' });
        }
        res.json(store);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/stores/:id
// @desc    Get single store
router.get('/:id', async (req, res) => {
    try {
        const store = await Store.findById(req.params.id);
        if (!store) {
            return res.status(404).json({ message: 'Store not found' });
        }
        res.json(store);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/stores
// @desc    Create store (admin only)
router.post('/', protect, admin, async (req, res) => {
    try {
        const store = await Store.create(req.body);
        res.status(201).json(store);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/stores/my
// @desc    Shop owner updates their own store
router.put('/my', protect, shopOwner, async (req, res) => {
    try {
        const store = await Store.findOneAndUpdate(
            { ownerUserId: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );
        if (!store) {
            return res.status(404).json({ message: 'Store not found' });
        }
        res.json(store);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/stores/:id
// @desc    Update store (admin)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const store = await Store.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!store) {
            return res.status(404).json({ message: 'Store not found' });
        }
        res.json(store);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/stores/:id
// @desc    Delete store (admin)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const store = await Store.findByIdAndDelete(req.params.id);
        if (!store) {
            return res.status(404).json({ message: 'Store not found' });
        }
        res.json({ message: 'Store deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
