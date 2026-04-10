const mongoose = require('mongoose');

const animalSchema = new mongoose.Schema({
    name: { type: String, required: true },
    species: { type: String, required: true },
    age: { type: String, default: 'Unknown' },
    imageUrl: { type: String, default: '' },
    description: { type: String, default: '' },
    status: {
        type: String,
        enum: ['available', 'adopted', 'sponsored'],
        default: 'available',
    },
    adoptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Animal', animalSchema);
