const mongoose = require('mongoose');

const storeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Store name is required'],
        trim: true
    },
    description: {
        type: String
    },
    address: {
        street: String,
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: String
    },
    phone: {
        type: String,
        required: true
    },
    email: {
        type: String,
        lowercase: true
    },
    owner: {
        type: String,
        trim: true
    },
    // Link store to user account
    ownerUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    rating: {
        type: Number,
        default: 4.0,
        min: 0,
        max: 5
    },
    isActive: {
        type: Boolean,
        default: true
    },
    image: {
        type: String,
        default: 'https://via.placeholder.com/400x200?text=Store'
    },
    // Low-stock alert threshold
    lowStockThreshold: {
        type: Number,
        default: 5
    }
}, { timestamps: true });

module.exports = mongoose.model('Store', storeSchema);
