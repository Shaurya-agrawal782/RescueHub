const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isValidEmail, isValidPhone } = require('../middleware/validation');
const router = express.Router();

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, phone, password } = req.body;

    // Validation
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }

    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) {
        return res.status(400).json({ message: 'Name must be 2-100 characters' });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (phone && !isValidPhone(phone)) {
        return res.status(400).json({ message: 'Invalid phone format' });
    }

    try {
        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const user = await User.create({ name: name.trim(), email, phone, password });
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                token: generateToken(user._id),
            });
        }
        res.status(401).json({ message: 'Invalid email or password' });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Login failed. Please try again.' });
    }
});

module.exports = router;
