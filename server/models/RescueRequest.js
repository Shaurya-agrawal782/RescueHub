const mongoose = require('mongoose');

const rescueRequestSchema = new mongoose.Schema({
    // Reporting Details
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reporterPhone: { type: String, required: true },
    reporterLocation: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        address: { type: String, default: '' }
    },

    // Animal Details
    animalType: { type: String, enum: ['dog', 'cat', 'cow', 'goat', 'buffalo', 'bird', 'other'], required: true },
    animalDescription: { type: String, default: '' },
    healthSeverity: { type: String, enum: ['CRITICAL', 'SERIOUS', 'MINOR'], required: true },
    healthDetails: [{ type: String, enum: ['Injured', 'Bleeding', 'Unconscious', 'Trapped', 'Lost', 'Other', 'Multiple'] }],

    // Media
    photoUrls: [{ type: String }],
    videoUrls: [{ type: String }],

    // Request Status & Routing
    status: { type: String, enum: ['PENDING', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'RESCUED', 'COMPLETED', 'REJECTED'], default: 'PENDING' },
    assignedNGO: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', default: null },

    // Ranked list of nearby NGOs shown to user
    nearbyNGOs: [{
        ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
        distance: Number,
        rating: Number,
        name: String,
        phone: String
    }],

    // Communication - embedded messages
    messages: [{
        sender: { type: String, enum: ['user', 'ngo'] },
        senderId: mongoose.Schema.Types.ObjectId,
        senderName: String,
        content: String,
        mediaUrls: [String],
        timestamp: { type: Date, default: Date.now },
        read: { type: Boolean, default: false }
    }],

    // Rescue Updates
    rescueUpdates: [{
        updatedBy: { type: String, enum: ['ngo', 'user'] },
        updatedById: mongoose.Schema.Types.ObjectId,
        status: String,
        notes: String,
        photoUrls: [String],
        timestamp: { type: Date, default: Date.now }
    }],

    // Rating & Completion
    completionTime: Date,
    rating: {
        ratedBy: mongoose.Schema.Types.ObjectId,
        score: { type: Number, min: 1, max: 5 },
        review: String,
        timestamp: Date
    },

    // Additional tracking
    assignedAt: Date,
    acceptedAt: Date,
    rejectionReason: String

}, { timestamps: true });

// Create geospatial index for location queries
rescueRequestSchema.index({ 'reporterLocation.lat': 1, 'reporterLocation.lng': 1 });
rescueRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('RescueRequest', rescueRequestSchema);
