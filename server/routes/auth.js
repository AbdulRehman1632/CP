const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '8h' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, mustChangePassword: u.mustChangePassword });
const isEmail = (s) => typeof s === 'string' && /^\S+@\S+\.\S+$/.test(s);

router.post('/request-access', async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !isEmail(email)) return res.status(400).json({ message: 'Enter your name and a valid email.' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'A request with this email already exists.' });
  await User.create({ name, email, phone, status: 'pending' });
  req.app.get('io').to('admins').emit('requests-changed');
  res.status(201).json({ message: 'Request received. You will get an email once your access is approved.' });
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { password } = req.body;
  const user = isEmail(email) && typeof password === 'string' ? await User.findOne({ email }).select('+password') : null;
  const fail = (why) => { console.log(`[login failed] ${email}: ${why}`); return res.status(401).json({ message: 'Email or password is incorrect.' }); };
  if (!user) return fail('no account with this email');
  if (!user.password) return fail('account has no password yet (not approved?)');
  if (!(await user.matches(password))) return fail('password does not match');
  if (user.status === 'pending') return res.status(403).json({ message: 'Your access request is still awaiting approval.' });
  if (user.status === 'denied') return res.status(403).json({ message: 'Portal access is not enabled for this account.' });
  res.json({ token: sign(user), user: pub(user) });
});

router.get('/me', protect, (req, res) => res.json({ user: pub(req.user) }));

router.post('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matches(currentPassword))) return res.status(400).json({ message: 'Current password is incorrect.' });
  if (typeof newPassword !== 'string' || newPassword.length < 10 || !/\d/.test(newPassword) || !/[A-Za-z]/.test(newPassword))
    return res.status(400).json({ message: 'Use at least 10 characters with letters and numbers.' });
  user.password = newPassword; user.mustChangePassword = false;
  await user.save();
  res.json({ token: sign(user), user: pub(user) });
});

module.exports = router;
