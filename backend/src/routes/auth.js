const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

router.post('/request-message', async (req, res) => {
  try {
    const { address } = req.body;
    if (!address) return res.status(400).json({ success: false, message: 'Address required' });
    const addr = address.toLowerCase();
    let user = await prisma.user.findUnique({ where: { walletAddress: addr } });
    const nonce = Math.random().toString(36).substring(2, 10);
    if (!user) {
      user = await prisma.user.create({ data: { walletAddress: addr, nonce } });
    } else {
      await prisma.user.update({ where: { walletAddress: addr }, data: { nonce } });
    }
    const message = `Sign this message to authenticate with POLYPEPE. Nonce: ${nonce}`;
    return res.json({ success: true, message });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { address, signature } = req.body;
    if (!address || !signature) return res.status(400).json({ success: false, message: 'Missing' });
    const addr = address.toLowerCase();
    const user = await prisma.user.findUnique({ where: { walletAddress: addr } });
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    const message = `Sign this message to authenticate with POLYPEPE. Nonce: ${user.nonce}`;
    const recovered = ethers.verifyMessage(message, signature);
    if (recovered.toLowerCase() !== addr) return res.status(400).json({ success: false, message: 'Invalid signature' });
    await prisma.user.update({ where: { walletAddress: addr }, data: { nonce: null } });
    if (user.banned) return res.status(403).json({ success:false, message:'This wallet is banned' });
    const token = jwt.sign({ walletAddress: addr, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
    return res.json({ success: true, token, user: { walletAddress: user.walletAddress, balance: user.balance, nextMineAt: user.nextMineAt, role: user.role } });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
