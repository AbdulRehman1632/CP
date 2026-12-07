const router = require('express').Router();
const Message = require('../models/Message');
const User = require('../models/User');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);
const isAdmin = (req) => req.user.role === 'admin';

router.get('/threads', restrictTo('admin'), async (req, res) => {
  const clients = await User.find({ role: 'client', status: 'approved' }).select('name email').lean();
  const stats = await Message.aggregate([{ $group: { _id: '$client', last: { $max: '$createdAt' },
    unread: { $sum: { $cond: [{ $and: [{ $eq: ['$sender', 'client'] }, { $eq: ['$read', false] }] }, 1, 0] } } } }]);
  const byId = Object.fromEntries(stats.map((s) => [String(s._id), s]));
  res.json(clients.map((c) => ({ ...c, last: byId[c._id]?.last, unread: byId[c._id]?.unread || 0 }))
    .sort((a, b) => (b.unread - a.unread) || (new Date(b.last || 0) - new Date(a.last || 0))));
});

router.get('/', async (req, res) => {
  const client = isAdmin(req) ? req.query.clientId : req.user._id;
  const other = isAdmin(req) ? 'client' : 'admin'; // reading marks the other side's messages as read
  await Message.updateMany({ client, sender: other, read: false }, { read: true });
  res.json(await Message.find({ client }).sort('createdAt').limit(500));
});

router.post('/', async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Write a message first.' });
  const client = isAdmin(req) ? req.body.clientId : req.user._id;
  if (!(await User.exists({ _id: client, role: 'client', status: 'approved' }))) return res.status(404).json({ message: 'Client not found.' });
  const msg = await Message.create({ client, text, sender: req.user.role });
  req.app.get('io').to(`client:${client}`).to('admins').emit('message', msg);
  res.status(201).json(msg);
});

router.post('/broadcast', restrictTo('admin'), async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Write the announcement first.' });
  const clients = await User.find({ role: 'client', status: 'approved' }).select('_id');
  if (!clients.length) return res.status(400).json({ message: 'There are no approved clients to message yet.' });
  const msgs = await Message.insertMany(clients.map((c) => ({ client: c._id, sender: 'admin', text, broadcast: true })));
  const io = req.app.get('io');
  msgs.forEach((m) => io.to(`client:${m.client}`).emit('message', m));
  io.to('admins').emit('broadcast', msgs);
  res.status(201).json({ sent: msgs.length });
});

module.exports = router;
