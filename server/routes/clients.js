const router = require('express').Router();
const crypto = require('crypto');
const User = require('../models/User');
const { protect, restrictTo } = require('../middleware/auth');
const { sendCredentials } = require('../utils/mail');

router.use(protect, restrictTo('admin'));
const ping = (req) => req.app.get('io').to('admins').emit('requests-changed'); // refreshes the pending badge

async function approve(user, chosen) {
  const temp = chosen || crypto.randomBytes(9).toString('base64url');
  user.password = temp; user.status = 'approved'; user.mustChangePassword = true;
  user.folder = `taxmagic/clients/${user._id}`;
  await user.save();
  let emailed = true;
  try { await sendCredentials(user, temp); }
  catch (e) { console.error('Mail failed:', e.message); emailed = false; }
  return { emailed, tempPassword: temp }; // shown once to the admin
}

router.get('/', async (req, res) => res.json(await User.find({ role: 'client' }).sort('-createdAt')));
router.get('/stats', async (req, res) =>
  res.json({ pending: await User.countDocuments({ role: 'client', status: 'pending' }) }));

router.get('/:id', async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: 'client' });
  u ? res.json(u) : res.status(404).json({ message: 'Client not found.' });
});

router.post('/', async (req, res) => { // admin adds a client and approves immediately
  const { name, email, phone, notes, password } = req.body;
  if (!name || !email || !phone) return res.status(400).json({ message: 'Name, email and phone are required.' });
  if (password && (password.length < 10 || !/\d/.test(password) || !/[A-Za-z]/.test(password)))
    return res.status(400).json({ message: 'Password needs at least 10 characters with letters and numbers.' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'That email is already registered.' });
  const user = new User({ name, email, phone, notes });
  res.status(201).json({ client: user, ...(await approve(user, password)) });
});

router.patch('/:id/approve', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'client' });
  if (!user) return res.status(404).json({ message: 'Client not found.' });
  const result = await approve(user); ping(req);
  res.json({ client: user, ...result });
});

router.patch('/:id/reset-password', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'client', status: 'approved' });
  if (!user) return res.status(404).json({ message: 'Approved client not found.' });
  const { password } = req.body;
  if (password && (password.length < 10 || !/\d/.test(password) || !/[A-Za-z]/.test(password)))
    return res.status(400).json({ message: 'Password needs at least 10 characters with letters and numbers.' });
  res.json({ client: user, ...(await approve(user, password)) });
});

router.patch('/:id/deny', async (req, res) => { // also revokes access for approved clients
  const user = await User.findOneAndUpdate({ _id: req.params.id, role: 'client' }, { status: 'denied' }, { new: true });
  ping(req);
  user ? res.json({ client: user }) : res.status(404).json({ message: 'Client not found.' });
});

router.patch('/:id', async (req, res) => {
  const { name, phone, notes } = req.body;
  const user = await User.findOneAndUpdate({ _id: req.params.id, role: 'client' }, { name, phone, notes }, { new: true, runValidators: true });
  user ? res.json(user) : res.status(404).json({ message: 'Client not found.' });
});

module.exports = router;
