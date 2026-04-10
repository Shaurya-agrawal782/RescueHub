const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    rescueRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'RescueRequest', required: true },
    sender: { type: String, enum: ['user', 'ngo'], required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId },
    senderName: { type: String, required: true },
    content: { type: String, required: true },
    mediaUrls: [{ type: String }],
    read: { type: Boolean, default: false },
    readAt: Date
}, { timestamps: true });

// Index for quick queries
messageSchema.index({ rescueRequestId: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
