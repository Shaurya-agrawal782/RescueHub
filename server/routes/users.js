const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route GET /api/users/me
router.get('/me', protect, async (req, res) => {
    res.json(req.user);
});

// @route PUT /api/users/me  — Update profile
router.put('/me', protect, async (req, res) => {
    const { name, phone, profilePhoto, language, theme } = req.body;
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (profilePhoto) user.profilePhoto = profilePhoto;
        if (language) user.language = language;
        if (theme) user.theme = theme;
        const updated = await user.save();
        res.json({
            _id: updated._id,
            name: updated.name,
            email: updated.email,
            phone: updated.phone,
            role: updated.role,
            profilePhoto: updated.profilePhoto,
            language: updated.language,
            theme: updated.theme,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/users/me/password
router.put('/me/password', protect, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    try {
        const user = await User.findById(req.user._id);
        if (!(await user.matchPassword(currentPassword)))
            return res.status(401).json({ message: 'Current password is incorrect' });
        user.password = newPassword;
        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/users/:id  — Admin: get any user
router.get('/:id', protect, async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Admin access required' });
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
