const express = require('express');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const mineRoutes = require('./routes/mine');
const adminRoutes = require('./routes/admin');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

dotenv.config();
const app = express();
app.use(express.json());

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

app.use('/auth/request-message', rateLimit({ windowMs: 60*60*1000, max: 20 }));
app.use('/auth/verify', rateLimit({ windowMs: 60*60*1000, max: 50 }));
app.use('/mine', rateLimit({ windowMs: 10*1000, max: 5 }));

app.use('/auth', authRoutes);
app.use('/mine', mineRoutes);
app.use('/admin', adminRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
