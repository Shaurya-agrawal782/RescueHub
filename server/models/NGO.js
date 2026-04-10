const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ngoSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    registrationType: { type: String, enum: ['self-registered', 'admin-added'], default: 'self-registered' },
    verified: { type: Boolean, default: false },
    logo: { type: String, default: '' },

    // Location & Service Area
    location: {
        lat: Number,
        lng: Number,
        address: String
    },
    serviceZones: [{
        zoneName: { type: String, default: 'Main Zone' },
        radiusKm: { type: Number, default: 5 },
        centerLat: Number,
        centerLng: Number
    }],

    // Status & Stats
    status: { type: String, enum: ['online', 'offline', 'on_rescue'], default: 'offline' },
    isActive: { type: Boolean, default: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRescues: { type: Number, default: 0 },

    // Preferences
    maxSimultaneousRescues: { type: Number, default: 3 },
    preferredCommunication: { type: String, enum: ['phone', 'chat', 'both'], default: 'both' },

    // Optional fields
    bio: { type: String, default: '' },
    website: { type: String, default: '' },
    licenseNumber: { type: String, default: '' }

}, { timestamps: true });

// Hash password before saving
ngoSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
ngoSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('NGO', ngoSchema);
