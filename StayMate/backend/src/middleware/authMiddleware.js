const jwt = require('jsonwebtoken');
const { db } = require('../config/firebase');
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Missing authorization token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const snapshot = await db.collection('users').doc(decoded.uid).get();
    if (!snapshot.exists) return res.status(401).json({ message: 'User no longer exists' });
    req.user = { id: snapshot.id, ...snapshot.data() };
    next();
  } catch (_error) { res.status(401).json({ message: 'Invalid or expired token' }); }
}
function requireRole(...roles) { return (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You do not have permission for this action' }); }
module.exports = { requireAuth, requireRole };
