const jwt = require('jsonwebtoken');
const prisma = require('../db');

async function requireActiveUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please sign in.' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });

    if (!user) {
      return res.status(401).json({ message: 'Your account has been deleted. Please sign in again.' });
    }

    if (user.status === 'BLOCKED') {
      return res.status(403).json({ message: 'Your account is blocked.' });
    }

    req.currentUser = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session. Please sign in again.' });
  }
}

module.exports = requireActiveUser;