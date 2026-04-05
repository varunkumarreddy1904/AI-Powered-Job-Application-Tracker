/**
 * JWT Authentication Middleware
 * 
 * Protects routes by verifying the Bearer token in the Authorization header.
 * On success, attaches the decoded user payload ({ id, email }) to req.user.
 * On failure, returns a 401 Unauthorized response.
 */

const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  try {
    // Extract the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    // Extract the token from "Bearer <token>"
    const token = authHeader.split(' ')[1];

    // Verify the token using the secret from environment
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to the request object for downstream handlers
    req.user = {
      id: decoded.id,
      email: decoded.email,
    };

    next();
  } catch (error) {
    // Handle specific JWT errors with descriptive messages
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please log in again.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please log in again.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Authentication failed.',
    });
  }
};

module.exports = verifyToken;
