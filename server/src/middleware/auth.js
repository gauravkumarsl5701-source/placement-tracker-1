import jwt from 'jsonwebtoken';
import { get } from '../db/database.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'placement-tracker-super-secret-key-2026';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err) {
      return res.status(403).json({ error: 'Session expired or invalid token. Please log in again.' });
    }
    const exists = get('SELECT id, email FROM users WHERE id = ?', [decodedUser.id]);
    if (!exists) {
      return res.status(404).json({ error: 'User account not found.' });
    }
    req.user = decodedUser;
    next();
  });
}

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, fullName: user.full_name },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}
