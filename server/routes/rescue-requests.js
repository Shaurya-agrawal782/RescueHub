const express = require('express');
const multer = require('multer');
const RescueRequest = require('../models/RescueRequest');
const NGO = require('../models/NGO');
const User = require('../models/User');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const { protectNGO } = require('../middleware/ngoAuth');
const { validateObjectId, sanitizeString, isValidCoordinates } = require('../middleware/validation');
const { getNearbyNGOs } = require('../utils/geolocation');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB max per file
    }
});

// Error handler for multer
const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        console.error('❌ Multer error:', err.message);
        return res.status(400).json({ message: `Upload error: ${err.message}` });
    } else if (err) {
        console.error('❌ Upload error:', err.message);
        return res.status(400).json({ message: `Upload error: ${err.message}` });
    }
    next();
};

// @route POST /api/rescue-requests
// @desc Create new rescue request
router.post('/', protect, upload.fields([
    { name: 'photos', maxCount: 10 },
    { name: 'videos', maxCount: 5 }
]), handleMulterError, async (req, res) => {
    try {
        console.log('📋 POST /rescue-requests:', {
            user: req.user?.email,
            body: req.body,
            files: {
                photos: req.files?.photos?.length || 0,
                videos: req.files?.videos?.length || 0
            }
        });

        const { animalType, animalDescription, healthSeverity, healthDetails, reporterPhone, reporterLocation } = req.body;

        // Parse reporterLocation if it's a string
        let parsedLocation = reporterLocation;
        if (typeof reporterLocation === 'string') {
            try {
                parsedLocation = JSON.parse(reporterLocation);
            } catch (e) {
                console.error('Error parsing location:', e);
                parsedLocation = JSON.parse(reporterLocation);
            }
        }

        if (!animalType || !healthSeverity || !parsedLocation || !parsedLocation.lat || !parsedLocation.lng) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Parse healthDetails if it's a string
        let parsedHealthDetails = healthDetails;
        if (typeof healthDetails === 'string') {
            parsedHealthDetails = JSON.parse(healthDetails);
        }

        // Store file info (in production, upload to cloud storage)
        const photoUrls = req.files?.photos?.map(f => `photo_${Date.now()}_${Math.random()}`) || [];
        const videoUrls = req.files?.videos?.map(f => `video_${Date.now()}_${Math.random()}`) || [];

        const rescueRequest = await RescueRequest.create({
            reportedBy: req.user._id,
            reporterPhone: reporterPhone || req.user.phone,
            animalType,
            animalDescription,
            healthSeverity,
            healthDetails: parsedHealthDetails || [],
            reporterLocation: parsedLocation,
            photoUrls,
            videoUrls,
            status: 'PENDING'
        });

        console.log('✅ RescueRequest created:', rescueRequest._id);

        // Get nearby NGOs
        const nearbyNGOs = await getNearbyNGOs(NGO, parsedLocation.lat, parsedLocation.lng);

        // Update rescue request with nearby NGOs
        rescueRequest.nearbyNGOs = nearbyNGOs;
        rescueRequest.status = 'ASSIGNED';
        await rescueRequest.save();

        const populatedRequest = await rescueRequest.populate('reportedBy', 'name email phone');

        res.status(201).json(populatedRequest.toObject());
    } catch (err) {
        console.error('❌ Error creating rescue request:', err);
        console.error('Error name:', err.name);
        console.error('Error message:', err.message);
        if (err.errors) {
            console.error('Validation errors:', JSON.stringify(err.errors, null, 2));
        }
        console.error('Full error:', JSON.stringify(err, null, 2));
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/rescue-requests
// @desc Get rescue requests (user's own or NGO's assigned ones)
router.get('/', protect, async (req, res) => {
    try {
        let filter = {};

        // If user is admin, return all. Otherwise, return user's own
        if (req.user.role === 'admin') {
            // Admin can see all
        } else {
            filter.reportedBy = req.user._id;
        }

        const requests = await RescueRequest.find(filter)
            .populate('reportedBy', 'name email phone')
            .populate('assignedNGO', 'name phone email status averageRating')
            .sort({ createdAt: -1 });

        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/rescue-requests/nearby (NGO specific)
// @desc Get nearby rescue requests for NGO
router.get('/ngo/nearby', protectNGO, async (req, res) => {
    try {
        if (!req.ngo.location || !req.ngo.location.lat || !req.ngo.location.lng) {
            return res.status(400).json({ message: 'NGO location not set' });
        }

        // Find pending/assigned requests near NGO
        const requests = await RescueRequest.find({
            status: { $in: ['PENDING', 'ASSIGNED'] },
            assignedNGO: { $ne: req.ngo._id }
        }).populate('reportedBy', 'name email phone');

        // Calculate distance and filter
        const nearbyRequests = requests
            .map(request => {
                const distance = require('../utils/geolocation').calculateDistance(
                    request.reporterLocation.lat,
                    request.reporterLocation.lng,
                    req.ngo.location.lat,
                    req.ngo.location.lng
                );
                return { ...request.toObject(), distance };
            })
            .filter(r => r.distance <= 25) // Max 25km
            .sort((a, b) => {
                // Sort by severity first
                const severityOrder = { CRITICAL: 0, SERIOUS: 1, MINOR: 2 };
                if (severityOrder[a.healthSeverity] !== severityOrder[b.healthSeverity]) {
                    return severityOrder[a.healthSeverity] - severityOrder[b.healthSeverity];
                }
                // Then by distance
                return a.distance - b.distance;
            });

        res.json(nearbyRequests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route GET /api/rescue-requests/:id
// @desc Get specific rescue request
router.get('/:id', validateObjectId('id'), async (req, res) => {
    try {
        const rescueRequest = await RescueRequest.findById(req.params.id)
            .populate('reportedBy', 'name email phone')
            .populate('assignedNGO', 'name phone email status averageRating');

        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        res.json(rescueRequest);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/rescue-requests/:id/nearby-ngos
// @desc Get ranked nearby NGOs for a request
router.post('/:id/nearby-ngos', protect, validateObjectId('id'), async (req, res) => {
    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        // Verify user owns this request
        if (rescueRequest.reportedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        // Return already calculated nearby NGOs
        res.json(rescueRequest.nearbyNGOs || []);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/rescue-requests/:id/assign
// @desc Assign request to specific NGO
router.post('/:id/assign', protect, validateObjectId('id'), async (req, res) => {
    const { ngoId } = req.body;
    if (!ngoId) {
        return res.status(400).json({ message: 'NGO ID required' });
    }

    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        // Verify user owns this request
        if (rescueRequest.reportedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        // Validate NGO exists and is verified
        const ngo = await NGO.findById(ngoId);
        if (!ngo || !ngo.verified || !ngo.isActive) {
            return res.status(400).json({ message: 'NGO not found or not verified' });
        }

        // Check if NGO is in nearby list
        const isNearby = rescueRequest.nearbyNGOs.some(n => n.ngoId.toString() === ngoId);
        if (!isNearby) {
            return res.status(400).json({ message: 'NGO is not in nearby list' });
        }

        rescueRequest.assignedNGO = ngoId;
        rescueRequest.status = 'ASSIGNED';
        rescueRequest.assignedAt = new Date();
        await rescueRequest.save();

        // TODO: Send push notification to NGO

        const updatedRequest = await rescueRequest.populate('assignedNGO', 'name phone email');
        res.json(updatedRequest);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/rescue-requests/:id/accept
// @desc NGO accepts rescue request
router.post('/:id/accept', protectNGO, validateObjectId('id'), async (req, res) => {
    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        if (rescueRequest.assignedNGO && rescueRequest.assignedNGO.toString() !== req.ngo._id.toString()) {
            return res.status(403).json({ message: 'This rescue is not assigned to your NGO' });
        }

        rescueRequest.assignedNGO = req.ngo._id;
        rescueRequest.status = 'ACCEPTED';
        rescueRequest.acceptedAt = new Date();
        await rescueRequest.save();

        // TODO: Send notification to user

        const updatedRequest = await rescueRequest.populate('reportedBy', 'name phone email');
        res.json(updatedRequest);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/rescue-requests/:id/reject
// @desc NGO rejects rescue request
router.post('/:id/reject', protectNGO, validateObjectId('id'), async (req, res) => {
    const { reason } = req.body;

    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        if (rescueRequest.assignedNGO && rescueRequest.assignedNGO.toString() !== req.ngo._id.toString()) {
            return res.status(403).json({ message: 'This rescue is not assigned to your NGO' });
        }

        rescueRequest.assignedNGO = null;
        rescueRequest.status = 'PENDING';
        rescueRequest.rejectionReason = reason || 'NGO rejected';
        await rescueRequest.save();

        // TODO: Notify user, show next closest NGO

        res.json({ message: 'Request rejected successfully', request: rescueRequest });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route PUT /api/rescue-requests/:id/status
// @desc Update request status (IN_PROGRESS, RESCUED, COMPLETED, etc)
router.put('/:id/status', protectNGO, validateObjectId('id'), async (req, res) => {
    const { status, notes, photoUrls } = req.body;

    const validStatuses = ['IN_PROGRESS', 'RESCUED', 'COMPLETED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        if (rescueRequest.assignedNGO.toString() !== req.ngo._id.toString()) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        rescueRequest.status = status;

        // Add rescue update
        rescueRequest.rescueUpdates.push({
            updatedBy: 'ngo',
            updatedById: req.ngo._id,
            status,
            notes: notes || '',
            photoUrls: photoUrls || []
        });

        if (status === 'COMPLETED') {
            rescueRequest.completionTime = new Date();
        }

        await rescueRequest.save();

        // TODO: Send notification to user

        res.json(rescueRequest);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route POST /api/rescue-requests/:id/rate
// @desc Rate NGO after rescue
router.post('/:id/rate', protect, validateObjectId('id'), async (req, res) => {
    const { score, review } = req.body;

    if (!score || score < 1 || score > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    try {
        const rescueRequest = await RescueRequest.findById(req.params.id);
        if (!rescueRequest) {
            return res.status(404).json({ message: 'Rescue request not found' });
        }

        if (rescueRequest.reportedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        if (rescueRequest.status !== 'COMPLETED') {
            return res.status(400).json({ message: 'Can only rate completed rescues' });
        }

        rescueRequest.rating = {
            ratedBy: req.user._id,
            score,
            review: review || '',
            timestamp: new Date()
        };

        await rescueRequest.save();

        // Update NGO average rating
        const ngo = await NGO.findById(rescueRequest.assignedNGO);
        if (ngo) {
            const allRatings = await RescueRequest.find({
                assignedNGO: ngo._id,
                'rating.score': { $exists: true }
            });

            const totalScore = allRatings.reduce((sum, r) => sum + (r.rating.score || 0), 0);
            ngo.averageRating = totalScore / allRatings.length;
            await ngo.save();
        }

        res.json(rescueRequest);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
