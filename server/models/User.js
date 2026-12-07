const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, select: false },
  role: { type: String, enum: ['admin', 'client'], default: 'client' },
  status: { type: String, enum: ['pending', 'approved', 'denied'], default: 'pending' },
  mustChangePassword: { type: Boolean, default: false },
  notes: { type: String, maxlength: 2000 },
  folder: String,
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.matches = function (plain) { return bcrypt.compare(plain, this.password); };

module.exports = mongoose.model('User', userSchema);
