const express = require('express');
const Message = require('../models/Message');
const RescueRequest = require('../models/RescueRequest');
const { protect } = require('../middleware/auth');
const { protectNGO } = require('../middleware/ngoAuth');
const router = express.Router();

// @route POST /api/rescue-requests/:id/messages
// @desc Send message in rescue chat
router.post('/:id/messages', async (req, res) => {
    const { sender, senderId, senderName, content, mediaUrls } = req.body;

    if (!sender || !senderId || !content) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        // Create and save message
        const message = await Message.create({
            rescueRequestId: req.params.id,
            sender,
            senderId,
            senderName,
            content,
            mediaUrls: mediaUrls || []
        });

        // Also add to embedded messages in RescueRequest
        rescueRequest.messages.push({
            sender,
            senderId,
            senderName,
            content,
            mediaUrls: mediaUrls || [],
            timestamp: new Date(),
            read: false
        });

        await rescueRequest.save();

        // TODO: Send real-time notification if using WebSocket

        res.status(201).json(message);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/rescue-requests/:id/messages
// @desc Get chat history for rescue request
router.get('/:id/messages', async (req, res) => {
    try {
        const messages = await Message.find({ rescueRequestId: req.params.id })
            .sort({ createdAt: 1 });

        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/messages/:messageId/read
// @desc Mark message as read
router.put('/:messageId/read', async (req, res) => {
    try {
        const message = await Message.findByIdAndUpdate(
            req.params.messageId,
            {
                read: true,
                readAt: new Date()
            },
            { new: true }
        );

        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        res.json(message);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route DELETE /api/messages/:messageId
// @desc Delete message (soft delete by clearing content) - optional
router.delete('/:messageId', async (req, res) => {
    try {
        const message = await Message.findByIdAndDelete(req.params.messageId);

        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        res.json({ message: 'Message deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
