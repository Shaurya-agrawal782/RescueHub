const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;
    console.log('🔐 Auth middleware called for:', req.path);
    console.log('Authorization header:', req.headers.authorization?.substring(0, 20) + '...');

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            console.log('🔑 Token found, verifying...');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('✅ Token verified for user:', decoded.id);
            req.user = await User.findById(decoded.id).select('-password');
            console.log('👤 User loaded:', req.user?.email);
            next();
        } catch (err) {
            console.error('❌ Token verification failed:', err.message);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }
    if (!token) {
        console.error('❌ No token provided');
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') return next();
    return res.status(403).json({ message: 'Admin access required' });
};

module.exports = { protect, adminOnly };
