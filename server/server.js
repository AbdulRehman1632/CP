require('dotenv').config();
const express = require('express'), http = require('http'), mongoose = require('mongoose');
const helmet = require('helmet'), cors = require('cors'), rateLimit = require('express-rate-limit');
const sanitize = require('express-mongo-sanitize'), jwt = require('jsonwebtoken');
require('express-async-errors');
const { Server } = require('socket.io');
const User = require('./models/User');

const app = express(), server = http.createServer(app);
const origin = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin }));
app.use(express.json({ limit: '100kb' }));
app.use(sanitize());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true }), require('./routes/auth'));
app.use('/api/clients', require('./routes/clients'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/messages', require('./routes/messages'));
app.use((err, req, res, next) => { 
  console.error('Request error:', err.message || err);
  const big = err.code === 'LIMIT_FILE_SIZE';
  res.status(big ? 413 : err.http_code || 400).json({ message: big ? 'File is larger than 10 MB.' : err.message || 'Upload failed.' });
});

process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e));
process.on('uncaughtException', (e) => console.error('Uncaught exception:', e));
if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET)
  console.warn('WARNING: Cloudinary keys are missing in server/.env, so uploads will fail.');

const io = new Server(server, { cors: { origin } });
io.use(async (socket, next) => {
  try {
    const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || user.status !== 'approved') throw new Error();
    socket.join(user.role === 'admin' ? 'admins' : `client:${user._id}`);
    next();
  } catch { next(new Error('unauthorized')); }
});
app.set('io', io);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (!(await User.exists({ role: 'admin' }))) {
    await User.create({ name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: 'admin', status: 'approved' });
    console.log('Admin account created:', process.env.ADMIN_EMAIL);
  }
  server.listen(process.env.PORT || 5000, () => console.log('Tax Magic API running'));
})();
