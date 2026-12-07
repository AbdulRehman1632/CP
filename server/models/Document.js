const mongoose = require('mongoose');
module.exports = mongoose.model('Document', new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  category: { type: String, enum: ['W-2', '1099', 'ID', 'Deductions', 'Prior return', 'Other'], default: 'Other' },
  taxYear: Number,
  publicId: String, resourceType: String, format: String, bytes: Number,
  status: { type: String, enum: ['uploaded', 'reviewed', 'needs-attention'], default: 'uploaded' },
  adminNote: String,
}, { timestamps: true }));
