const jwt = require('jsonwebtoken');
const responseWrapper = require('../utils/responseWrapper');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(responseWrapper.error('No token provided, authorization denied', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    req.user = decoded; // Contains id and role
    next();
  } catch (error) {
    return res.status(401).json(responseWrapper.error('Token is not valid', 401));
  }
};

const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json(responseWrapper.error('Access denied: Insufficient permissions', 403));
    }
    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
