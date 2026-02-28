const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: 0
    },
    originalPrice: {
        type: Number,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['Nitrogen Fertilizer', 'Phosphorus Fertilizer', 'Potassium Fertilizer', 'Organic Fertilizer', 'Bio Fertilizer', 'Micronutrient', 'Pesticide', 'Seed', 'Growth Promoter', 'Other'],
        default: 'Other'
    },
    image: {
        type: String,
        default: 'https://via.placeholder.com/300x300?text=Fertilizer'
    },
    brand: {
        type: String,
        trim: true
    },
    weight: {
        type: String,
        trim: true
    },
    stock: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },
    rating: {
        type: Number,
        default: 4.0,
        min: 0,
        max: 5
    },
    numReviews: {
        type: Number,
        default: 0
    },
    store: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Store'
    },
    featured: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Text search index
productSchema.index({ name: 'text', description: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
