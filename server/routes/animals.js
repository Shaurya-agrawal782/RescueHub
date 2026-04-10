const express = require('express');
const Animal = require('../models/Animal');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route GET /api/animals  — List all available animals
router.get('/', async (req, res) => {
    try {
        const { species } = req.query;
        const filter = {};
        if (species && species !== 'all') filter.species = { $regex: species, $options: 'i' };
        const animals = await Animal.find(filter).sort({ createdAt: -1 });
        res.json(animals);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/animals/:id
router.get('/:id', async (req, res) => {
    try {
        const animal = await Animal.findById(req.params.id);
        if (!animal) return res.status(404).json({ message: 'Animal not found' });
        res.json(animal);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/animals/:id/adopt
router.post('/:id/adopt', protect, async (req, res) => {
    try {
        const animal = await Animal.findById(req.params.id);
        if (!animal) return res.status(404).json({ message: 'Animal not found' });
        if (animal.status !== 'available')
            return res.status(400).json({ message: 'Animal is not available for adoption' });
        animal.status = 'adopted';
        animal.adoptedBy = req.user._id;
        await animal.save();
        res.json({ message: 'Adoption request submitted!', animal });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/animals/:id/sponsor
router.post('/:id/sponsor', protect, async (req, res) => {
    try {
        const animal = await Animal.findById(req.params.id);
        if (!animal) return res.status(404).json({ message: 'Animal not found' });
        animal.status = 'sponsored';
        await animal.save();
        res.json({ message: 'Sponsorship confirmed!', animal });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/animals  — Admin: add a new animal
router.post('/', protect, async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Admin access required' });
    const { name, species, age, imageUrl, description } = req.body;
    try {
        const animal = await Animal.create({ name, species, age, imageUrl, description });
        res.status(201).json(animal);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
