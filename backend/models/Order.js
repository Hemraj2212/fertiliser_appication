const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    store: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Store'
    },
    items: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        name: String,
        price: Number,
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        image: String
    }],
    totalAmount: {
        type: Number,
        required: true
    },
    shippingAddress: {
        street: String,
        city: String,
        state: String,
        pincode: String
    },
    paymentMethod: {
        type: String,
        enum: ['COD', 'Online', 'EMI'],
        default: 'COD'
    },
    // EMI plan details
    emiDetails: {
        months: { type: Number },          // 3, 6, 12
        monthlyAmount: { type: Number },   // calculated monthly installment
        interestRate: { type: Number },    // annual interest %
        totalWithInterest: { type: Number }
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Pending'
    },
    deliveredAt: Date,
    // Expected delivery within 1 day for local stores
    expectedDeliveryDate: {
        type: Date
    }
}, { timestamps: true });

// Auto-set expected delivery date (1 day from order creation)
orderSchema.pre('save', function (next) {
    if (this.isNew && !this.expectedDeliveryDate) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        this.expectedDeliveryDate = tomorrow;
    }
    next();
});

module.exports = mongoose.model('Order', orderSchema);
