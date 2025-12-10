const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token and protect routes
exports.verifyToken = async (req, res, next) => {
  // Get token from header
  const token = req.header('x-auth-token');

  // Check if no token
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Middleware to check user role
exports.checkRole = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ msg: 'User not authenticated' });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ msg: 'Unauthorized access' });
    }

    next();
  };
};

// Middleware to check if user is the owner of the resource
exports.checkOwnership = (model) => {
  return async (req, res, next) => {
    try {
      const resource = await model.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({ msg: 'Resource not found' });
      }

      // Check if user is admin or the owner of the resource
      if (req.user.role !== 'admin' && resource.user.toString() !== req.user.id) {
        return res.status(403).json({ msg: 'Not authorized to access this resource' });
      }

      req.resource = resource;
      next();
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  };
};

// Middleware to check if user is verified
exports.checkVerification = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user.isVerified) {
      return res.status(403).json({ 
        msg: 'Account not verified. Please complete the verification process.' 
      });
    }
    
    next();
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
