const jwt = require('jsonwebtoken');

// Verifies JWT from HTTP-only cookie or Bearer header. Sets req.user = { id, role }
exports.protect = (req, res, next) => {
  const header = req.headers.authorization;
  const token =
    req.cookies?.token ||
    (header && header.startsWith('Bearer ') ? header.split(' ')[1] : null);
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Role guard: 403 when the role claim is not allowed
exports.requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    next();
  };
