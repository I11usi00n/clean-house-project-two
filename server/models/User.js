const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['client', 'courier', 'admin'],
        default: 'client'
    },
    profile: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        phone: { type: String, required: true }
    },
    address: {
        street: String,
        city: String,
        zipCode: String,
        coordinates: {
            lat: Number,
            lng: Number
        }
    },
    activeSubscription: {
        subscription: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subscription'
        },
        purchasedAt: {
            type: Date,
            default: Date.now
        },
        expiresAt: Date,
        ordersUsed: {
            type: Number,
            default: 0
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    registrationType: {
        type: String,
        enum: ['self', 'admin_created'],
        default: 'self'
    }
}, {
    timestamps: true
});

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    return user;
};

module.exports = mongoose.model('User', userSchema);