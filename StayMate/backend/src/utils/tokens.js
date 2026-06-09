const jwt = require('jsonwebtoken');
function signToken(user) { return jwt.sign({ uid: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }); }
module.exports = { signToken };
