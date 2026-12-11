// Minimal stubs for the TDD RED phase; JWT verification and role checks are not implemented yet.

export const protect = (req, res, next) => {
  return res.status(501).json({ message: 'protect middleware is not implemented yet' });
};

export const adminOnly = (req, res, next) => {
  return res.status(501).json({ message: 'adminOnly middleware is not implemented yet' });
};
