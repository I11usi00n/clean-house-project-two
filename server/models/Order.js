const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    courier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    subscription: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscription'
    },
    address: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        zipCode: String,
        coordinates: {
            lat: Number,
            lng: Number
        }
    },
    phone: {
        type: String,
        required: true
    },
    preferredTime: {
        type: String,
        required: true
    },
    notes: String,
    status: {
        type: String,
        enum: ['pending', 'assigned', 'in_progress', 'completed', 'cancelled', 'waiting_confirmation'],
        default: 'pending'
    },
    clientRating: {
        type: Number,
        min: 1,
        max: 5
    },
    clientComment: String,
    clientConfirmed: {
        type: Boolean,
        default: false
    },
    type: {
        type: String,
        enum: ['subscription', 'one_time'],
        default: 'subscription'
    },
    price: {
        type: Number,
        default: 0
    },
    preferredDate: Date,
    estimatedStartTime: Date,
    estimatedEndTime: Date,
    actualStartTime: Date,
    actualEndTime: Date,
    paymentMethod: {
        type: String,
        enum: ['card', 'cash'],
        default: 'card'
    },
    assignedAt: Date,
    startedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    clientConfirmedAt: Date
}, {
    timestamps: true
});

orderSchema.index({ client: 1, createdAt: -1 });
orderSchema.index({ courier: 1, status: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);