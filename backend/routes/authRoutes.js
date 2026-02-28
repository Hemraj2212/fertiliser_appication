const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Store = require('../models/Store');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @route   POST /api/auth/register
// @desc    Register a new user (customer or shop owner)
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, address, role, storeName, storeDescription, storePhone } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Validate role
        const allowedRoles = ['customer', 'shop'];
        const userRole = allowedRoles.includes(role) ? role : 'customer';

        const user = await User.create({ name, email, password, phone, address, role: userRole });

        let store = null;

        // If shop owner, create a store linked to this user
        if (userRole === 'shop' && storeName) {
            store = await Store.create({
                name: storeName,
                description: storeDescription || '',
                address: address || { city: 'Shahada', state: 'Maharashtra' },
                phone: storePhone || phone || '8459608272',
                email: email,
                owner: name,
                ownerUserId: user._id
            });
            // Link store back to user
            user.storeId = store._id;
            await user.save();
        }

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            storeId: user.storeId,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/auth/login
// @desc    Login user & get token
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Auto-upgrade legacy 'consumer' shop accounts to proper 'shop' role
        if (user.role === 'consumer' && user.storeId) {
            user.role = 'shop';
            await user.save();
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            address: user.address,
            storeId: user.storeId,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/auth/profile
// @desc    Get user profile with notifications
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
router.put('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            user.name = req.body.name || user.name;
            user.phone = req.body.phone || user.phone;
            user.address = req.body.address || user.address;
            if (req.body.password) {
                user.password = req.body.password;
            }
            const updatedUser = await user.save();
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                phone: updatedUser.phone,
                address: updatedUser.address,
                storeId: updatedUser.storeId,
                token: generateToken(updatedUser._id)
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/auth/notifications/:id/read
// @desc    Mark notification as read
router.put('/notifications/:id/read', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const notif = user.notifications.id(req.params.id);
        if (notif) {
            notif.read = true;
            await user.save();
        }
        res.json({ message: 'Marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/auth/notifications/:id
// @desc    Delete a notification
router.delete('/notifications/:id', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.notifications = user.notifications.filter(
            n => n._id.toString() !== req.params.id
        );
        await user.save();
        res.json({ message: 'Notification deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
