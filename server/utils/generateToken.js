import jwt from 'jsonwebtoken';

/**
 * Generates a signed HS256 JWT containing only non-sensitive identity claims.
 */
export const generateToken = ({ userId, role }) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  // Allow configurable token lifetime while keeping 24h as the safe default.
  const expiresIn = process.env.JWT_EXPIRES_IN?.trim() || '24h';

  return jwt.sign({ userId, role }, secret, {
    algorithm: 'HS256',
    expiresIn,
  });
};

export default generateToken;
