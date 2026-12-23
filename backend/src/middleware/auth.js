import jwt from 'jsonwebtoken';
export function requireAuth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'development-only-change-this-secret');
    next();
  } catch { res.status(401).json({ error: 'Please log in to continue.' }); }
}
