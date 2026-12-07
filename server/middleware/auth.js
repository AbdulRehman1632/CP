const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || user.status !== 'approved') return res.status(401).json({ message: 'Access revoked or session invalid.' });
    req.user = user;
    next();
  } catch { res.status(401).json({ message: 'Please sign in again.' }); }
};
exports.restrictTo = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You do not have permission to do that.' });
