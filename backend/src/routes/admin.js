const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/admin');

router.get('/users', auth, isAdmin, async (req, res) => {
  const { page = 1, per = 50 } = req.query;
  const skip = (page - 1) * per;
  const users = await prisma.user.findMany({ skip: parseInt(skip), take: parseInt(per), orderBy: { createdAt: 'desc' } });
  const total = await prisma.user.count();
  res.json({ success:true, users, total });
});

router.post('/user/update', auth, isAdmin, async (req, res) => {
  const { walletAddress, balance, nextMineAt, banned, role } = req.body;
  const data = {};
  if (balance !== undefined) data.balance = parseInt(balance);
  if (nextMineAt) data.nextMineAt = new Date(nextMineAt);
  if (banned !== undefined) data.banned = !!banned;
  if (role) data.role = role;
  const updated = await prisma.user.update({ where: { walletAddress }, data });
  res.json({ success:true, user: updated });
});

module.exports = router;
