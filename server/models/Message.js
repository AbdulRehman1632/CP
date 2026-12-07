const mongoose = require('mongoose');
module.exports = mongoose.model('Message', new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // thread owner
  sender: { type: String, enum: ['client', 'admin'], required: true },
  text: { type: String, required: true, maxlength: 4000 },
  read: { type: Boolean, default: false },
  broadcast: { type: Boolean, default: false },
}, { timestamps: true }));
