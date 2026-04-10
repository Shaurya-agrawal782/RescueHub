const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    animalType: {
        type: String,
        enum: ['dog', 'cat', 'cow', 'goat', 'buffalo', 'bird', 'other'],
        required: true,
    },
    notes: { type: String, default: '' },
    location: {
        address: { type: String, required: true },
        lat: { type: Number },
        lng: { type: Number },
    },
    photoUrl: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rescued', 'rejected'],
        default: 'pending',
    },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
