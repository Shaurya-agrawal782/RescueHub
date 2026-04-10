const express = require('express');
const Report = require('../models/Report');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route POST /api/reports  — Submit a new report
router.post('/', protect, async (req, res) => {
    const { animalType, notes, location, photoUrl } = req.body;
    if (!animalType || !location?.address)
        return res.status(400).json({ message: 'Animal type and location are required' });

    try {
        const report = await Report.create({
            animalType,
            notes,
            location,
            photoUrl,
            reportedBy: req.user._id,
        });
        res.status(201).json(report);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/reports  — Admin: all reports; User: own reports
router.get('/', protect, async (req, res) => {
    try {
        const filter = req.user.role === 'admin' ? {} : { reportedBy: req.user._id };
        const reports = await Report.find(filter)
            .populate('reportedBy', 'name email phone')
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/reports/:id
router.get('/:id', protect, async (req, res) => {
    try {
        const report = await Report.findById(req.params.id).populate('reportedBy', 'name email phone');
        if (!report) return res.status(404).json({ message: 'Report not found' });
        res.json(report);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/reports/:id/status  — Admin: update status
router.put('/:id/status', protect, async (req, res) => {
    if (req.user.role !== 'admin')
        return res.status(403).json({ message: 'Admin access required' });
    const { status } = req.body;
    const allowed = ['pending', 'accepted', 'rescued', 'rejected'];
    if (!allowed.includes(status))
        return res.status(400).json({ message: 'Invalid status' });
    try {
        const report = await Report.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        if (!report) return res.status(404).json({ message: 'Report not found' });
        res.json(report);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
