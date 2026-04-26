const jwt = require('jsonwebtoken');

// verifyToken: runs before any protected route.
// It reads the token from the "Authorization: Bearer <token>" header,
// verifies it is valid and unexpired, then attaches the decoded user info
// (id + role) onto req.user so routes can use it.
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // extract the part after "Bearer "

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();             // pass control to the actual route handler
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// requireAdmin: runs after verifyToken on admin-only routes.
// Blocks the request if the logged-in user is not an admin.
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
};

module.exports = { verifyToken, requireAdmin };
