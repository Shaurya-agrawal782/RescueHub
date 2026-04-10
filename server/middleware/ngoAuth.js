const jwt = require('jsonwebtoken');
const NGO = require('../models/NGO');

const protectNGO = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.ngo = await NGO.findById(decoded.id).select('-password');
            if (!req.ngo) {
                return res.status(401).json({ message: 'NGO not found' });
            }
            next();
        } catch (err) {
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const ngoVerifiedOnly = (req, res, next) => {
    if (req.ngo && req.ngo.verified) return next();
    return res.status(403).json({ message: 'NGO must be verified before accessing this resource' });
};

const ngoActiveOnly = (req, res, next) => {
    if (req.ngo && req.ngo.isActive) return next();
    return res.status(403).json({ message: 'NGO is not active' });
};

module.exports = { protectNGO, ngoVerifiedOnly, ngoActiveOnly };
