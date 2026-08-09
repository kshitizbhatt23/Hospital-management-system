const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
    try {
        // Check if authorization header exists
        if (!req.headers.authorization) {
            return res.status(401).json({ message: 'Unauthorized - No token provided' });
        }
        
        // Get token from header
        const token = req.headers.authorization.split(' ')[1];
        
        if (!token || token === '') {
            return res.status(401).json({ message: 'Unauthorized - Token is empty' });
        }
        
        // Verify token
        const payload = jwt.verify(token, 'secretKey');
        req.user = payload;
        next();
    } catch (error) {
        // Handle specific JWT errors
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token' });
        } else if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired' });
        } else {
            return res.status(401).json({ message: 'Unauthorized' });
        }
    }
}

module.exports = verifyToken;
