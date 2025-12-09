const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    ordersLimit: {
        type: Number,
        required: true,
        default: 1
    },
    period: {
        type: String,
        enum: ['day', 'week', 'month', 'unlimited'],
        default: 'week'
    },
    features: [{
        name: String,
        included: Boolean
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Subscription', subscriptionSchema);