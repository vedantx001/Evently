import jwt from 'jsonwebtoken';

/**
 * Verifies the Bearer JWT from the Authorization header and attaches
 * the authenticated userId and role to req.user.
 */
export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (typeof authHeader !== 'string') {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  // Enforce strict "Bearer <token>" format so malformed headers are rejected early.
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return res.status(401).json({ message: 'Not authorized, invalid authorization format' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server authentication configuration error' });
  }

  try {
    // Restrict verification to HS256 to prevent algorithm-confusion attacks.
    const decoded = jwt.verify(parts[1], secret, { algorithms: ['HS256'] });

    if (
      !decoded ||
      typeof decoded !== 'object' ||
      typeof decoded.userId !== 'string' ||
      !decoded.userId.trim() ||
      (decoded.role !== 'user' && decoded.role !== 'admin')
    ) {
      return res.status(401).json({ message: 'Not authorized, invalid token payload' });
    }

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
  }
};

/**
 * Restricts route access to authenticated users with the "admin" role.
 */
export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorized, authentication required' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden: admin access required' });
  }

  return next();
};
