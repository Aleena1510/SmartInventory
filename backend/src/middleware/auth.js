import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ message: 'Please log in' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Session expired' });
  }

  const user = await User.findById(payload.id);
  if (!user || !user.isActive) {
    return res.status(401).json({ message: 'Account unavailable' });
  }

  // Reject tokens issued before the last password change
  const changed = user.passwordChangedAt?.getTime() ?? 0;
  if (changed > 0 && payload.iat < Math.floor(changed / 1000)) {
    return res.status(401).json({ message: 'Please log in again' });
  }

  req.user = user;
  next();
}

export const adminOnly = (req, res, next) =>
  req.user?.role === 'admin'
    ? next()
    : res.status(403).json({ message: 'Admin access only' });
