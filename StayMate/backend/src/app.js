// Clear broken proxy settings
for (const key of ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy']) {
  delete process.env[key];
}

require('dotenv').config();
// ... rest of your code
require('dotenv').config();

// Fix private key line breaks from .env
if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const parsed = JSON.parse(raw);
  parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify(parsed);
}

const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const roommateRoutes = require('./routes/roommateRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const postRoutes = require('./routes/postRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'StayMate API' }));
app.use('/auth', authRoutes);
app.use('/rooms', roomRoutes);
app.use('/roommates', roommateRoutes);
app.use('/favorites', favoriteRoutes);
app.use('/posts', postRoutes);
app.use('/reviews', reviewRoutes);
app.use('/messages', messageRoutes);
app.use('/notifications', notificationRoutes);
app.use((req, res) => res.status(404).json({ message: 'Route not found: ' + req.method + ' ' + req.originalUrl }));
app.use((error, _req, res, _next) => { console.error(error); res.status(error.status || 500).json({ message: error.message || 'Unexpected server error' }); });
module.exports = app;