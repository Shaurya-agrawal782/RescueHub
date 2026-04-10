const express = require('express');
const jwt = require('jsonwebtoken');
const NGO = require('../models/NGO');
const { protectNGO, ngoVerifiedOnly, ngoActiveOnly } = require('../middleware/ngoAuth');
const { validateObjectId, isValidEmail, isValidPhone, isValidCoordinates } = require('../middleware/validation');
const router = express.Router();

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// @route POST /api/ngo/register
// @desc NGO self-registration
router.post('/register', async (req, res) => {
    const { name, email, phone, password, bio, website } = req.body;

    // Validation
    if (!name || !email || !phone || !password) {
        return res.status(400).json({ message: 'Name, email, phone, and password are required' });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }

    if (!isValidPhone(phone)) {
        return res.status(400).json({ message: 'Invalid phone format' });
    }

    if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    if (typeof name !== 'string' || name.trim().length < 3 || name.length > 150) {
        return res.status(400).json({ message: 'NGO name must be 3-150 characters' });
    }

    try {
        const exists = await NGO.findOne({ $or: [{ email }, { name }] });
        if (exists) {
            return res.status(400).json({ message: 'NGO already exists with this email or name' });
        }

        const ngo = await NGO.create({
            name: name.trim(),
            email,
            phone,
            password,
            bio: bio ? bio.slice(0, 500) : '',
            website: website ? website.slice(0, 255) : '',
            registrationType: 'self-registered',
            verified: false
        });

        res.status(201).json({
            _id: ngo._id,
            name: ngo.name,
            email: ngo.email,
            phone: ngo.phone,
            verified: ngo.verified,
            registrationType: ngo.registrationType,
            message: 'Registration successful. Please wait for admin verification.'
        });
    } catch (err) {
        console.error('NGO registration error:', err);
        res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
});

// @route POST /api/ngo/login
// @desc NGO login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const ngo = await NGO.findOne({ email });
        if (!ngo) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (!ngo.isActive) {
            return res.status(403).json({ message: 'NGO account has been deactivated' });
        }

        if (await ngo.matchPassword(password)) {
            return res.json({
                _id: ngo._id,
                name: ngo.name,
                email: ngo.email,
                phone: ngo.phone,
                verified: ngo.verified,
                status: ngo.status,
                averageRating: ngo.averageRating,
                totalRescues: ngo.totalRescues,
                token: generateToken(ngo._id),
            });
        }
        res.status(401).json({ message: 'Invalid email or password' });
    } catch (err) {
        console.error('NGO login error:', err);
        res.status(500).json({ message: 'Login failed. Please try again.' });
    }
});

// @route GET /api/ngo/me
// @desc Get current NGO profile
router.get('/me', protectNGO, async (req, res) => {
    try {
        const ngo = await NGO.findById(req.ngo._id).select('-password');
        res.json(ngo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/ngo/me
// @desc Update NGO profile
router.put('/me', protectNGO, async (req, res) => {
    const { name, phone, bio, website, logo, maxSimultaneousRescues, preferredCommunication } = req.body;
    try {
        const ngo = await NGO.findByIdAndUpdate(
            req.ngo._id,
            {
                ...(name && { name }),
                ...(phone && { phone }),
                ...(bio !== undefined && { bio }),
                ...(website && { website }),
                ...(logo && { logo }),
                ...(maxSimultaneousRescues && { maxSimultaneousRescues }),
                ...(preferredCommunication && { preferredCommunication })
            },
            { new: true, runValidators: true }
        ).select('-password');

        res.json(ngo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/ngo/me/location
// @desc Update NGO real-time location
router.put('/me/location', protectNGO, ngoActiveOnly, async (req, res) => {
    const { lat, lng, address } = req.body;

    if (!lat || !lng) {
        return res.status(400).json({ message: 'Latitude and longitude required' });
    }

    if (!isValidCoordinates(lat, lng)) {
        return res.status(400).json({ message: 'Invalid coordinates' });
    }

    try {
        const ngo = await NGO.findByIdAndUpdate(
            req.ngo._id,
            {
                location: {
                    lat: parseFloat(lat),
                    lng: parseFloat(lng),
                    address: address ? address.slice(0, 255) : ''
                }
            },
            { new: true }
        ).select('-password');

        res.json(ngo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/ngo/me/status
// @desc Update NGO availability status
router.put('/me/status', protectNGO, ngoActiveOnly, async (req, res) => {
    const { status } = req.body;
    if (!['online', 'offline', 'on_rescue'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    try {
        const ngo = await NGO.findByIdAndUpdate(
            req.ngo._id,
            { status },
            { new: true }
        ).select('-password');

        res.json(ngo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/ngo/me/service-zones
// @desc Update NGO service zones
router.put('/me/service-zones', protectNGO, async (req, res) => {
    const { serviceZones } = req.body;
    if (!serviceZones || !Array.isArray(serviceZones)) {
        return res.status(400).json({ message: 'Service zones must be an array' });
    }

    try {
        const ngo = await NGO.findByIdAndUpdate(
            req.ngo._id,
            { serviceZones },
            { new: true, runValidators: true }
        ).select('-password');

        res.json(ngo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/ngo/:id
// @desc Get public NGO profile
router.get('/:id', validateObjectId('id'), async (req, res) => {
    try {
        const ngo = await NGO.findById(req.params.id).select('-password');
        if (!ngo) {
            return res.status(404).json({ message: 'NGO not found' });
        }
        res.json(ngo);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/ngo
// @desc List all verified NGOs (public)
router.get('/', async (req, res) => {
    try {
        const ngos = await NGO.find({ verified: true, isActive: true }).select('-password');
        res.json(ngos);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
