const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../db');
const { sendConfirmationEmail } = require('../utils/mailer');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || password.length < 1) {
      return res.status(400).json({ message: 'Name, email, and a non-empty password are required.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // NO pre-check in code! Rely strictly on DB UNIQUE INDEX.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        status: 'UNVERIFIED',
        verificationToken,
        lastLoginAt: new Date(),
      },
    });

    // Send confirmation email asynchronously (do not block registration response)
    
    sendConfirmationEmail(user.email, user.name, verificationToken).catch((err) => {
      console.error('Failed to send confirmation email:', err.message);
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      message: 'Registration successful! A confirmation email has been sent to your address.',
      token,
      user: { id: user.id, name: user.name, email: user.email, status: user.status },
    });
  } catch (err) {

    // Catch PostgreSQL UNIQUE INDEX violation error (Prisma code P2002)

    if (err.code === 'P2002') {
      return res.status(409).json({
        message: 'A user with this email address already exists.',
      });
    }
    console.error(err);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
});

// GET /api/auth/verify?token

router.get('/verify', async (req, res) => {
  try {
    const token = String(req.query.token || '');
    if (!token) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?verified=invalid`);
    }

    const user = await prisma.user.findFirst({ where: { verificationToken: token } });
    if (!user) {
      return res.redirect(`${process.env.FRONTEND_URL}/login?verified=invalid`);
    }

    // Only change UNVERIFIED -> ACTIVE (BLOCKED stays BLOCKED)
    if (user.status === 'UNVERIFIED') {
      await prisma.user.update({
        where: { id: user.id },
        data: { status: 'ACTIVE', verificationToken: null },
      });
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: { verificationToken: null },
      });
    }

    return res.redirect(`${process.env.FRONTEND_URL}/login?verified=success`);
  } catch (err) {
    console.error(err);
    return res.redirect(`${process.env.FRONTEND_URL}/login?verified=error`);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || password.length < 1) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.status === 'BLOCKED') {
      return res.status(403).json({ message: 'Your account is blocked and cannot sign in.' });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = jwt.sign({ userId: updated.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      message: 'Signed in successfully.',
      token,
      user: { id: updated.id, name: updated.name, email: updated.email, status: updated.status },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

module.exports = router;