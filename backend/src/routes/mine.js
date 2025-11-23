const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const auth = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const walletAddress = req.user.walletAddress;
    const user = await prisma.user.findUnique({ where: { walletAddress } });
    if (!user) return res.status(404).json({ success:false, message:'User not found' });
    if (user.banned) return res.status(403).json({ success:false, message:'Banned' });
    const now = Date.now();
    const nextMine = new Date(user.nextMineAt).getTime();
    if (now < nextMine) {
      return res.json({ success: false, message: 'Mining not ready', nextMineIn: nextMine - now });
    }
    const reward = 20;
    const updated = await prisma.user.update({
      where: { walletAddress },
      data: { balance: user.balance + reward, nextMineAt: new Date(now + 24 * 60 * 60 * 1000) }
    });
    return res.json({ success: true, reward, newBalance: updated.balance, nextMineAt: updated.nextMineAt });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success:false, message:'Server error' });
  }
});

module.exports = router;
