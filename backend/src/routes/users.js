const express = require('express');
const prisma = require('../db');
const requireActiveUser = require('../middleware/auth');

const router = express.Router();

// Protect all user management routes
router.use(requireActiveUser);

// GET /api/users (Sorted by lastLoginAt DESC)
router.get('/', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: [{ lastLoginAt: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    res.json({ users, currentUserId: req.currentUser.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load users.' });
  }
});

// PATCH /api/users/block
router.patch('/block', async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
    if (ids.length === 0) {
      return res.status(400).json({ message: 'Please select at least one user.' });
    }

    const result = await prisma.user.updateMany({
      where: { id: { in: ids } },
      data: { status: 'BLOCKED' },
    });

    const selfAffected = ids.includes(req.currentUser.id);
    res.json({
      message: `Blocked ${result.count} user(s).`,
      selfAffected,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to block selected users.' });
  }
});

// PATCH /api/users/unblock
router.patch('/unblock', async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
    if (ids.length === 0) {
      return res.status(400).json({ message: 'Please select at least one user.' });
    }

    const result = await prisma.user.updateMany({
      where: { id: { in: ids } },
      data: { status: 'ACTIVE' },
    });

    res.json({ message: `Unblocked ${result.count} user(s).` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to unblock selected users.' });
  }
});

// DELETE /api/users
router.delete('/', async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
    if (ids.length === 0) {
      return res.status(400).json({ message: 'Please select at least one user.' });
    }

    // Hard delete from database
    const result = await prisma.user.deleteMany({
      where: { id: { in: ids } },
    });

    const selfAffected = ids.includes(req.currentUser.id);
    res.json({
      message: `Deleted ${result.count} user(s).`,
      selfAffected,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete selected users.' });
  }
});

// DELETE /api/users/unverified
router.delete('/unverified', async (req, res) => {
  try {
    const result = await prisma.user.deleteMany({
      where: { status: 'UNVERIFIED' },
    });

    const selfAffected = req.currentUser.status === 'UNVERIFIED';
    res.json({
      message: `Deleted ${result.count} unverified user(s).`,
      selfAffected,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete unverified users.' });
  }
});

module.exports = router;