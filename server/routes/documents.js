const router = require('express').Router();
const multer = require('multer');
const Document = require('../models/Document');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const cloud = require('../utils/cloud');

const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
const upload = multer({
  storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, f, cb) => ALLOWED.includes(f.mimetype) ? cb(null, true) : cb(new Error('Unsupported file type.')),
});

router.use(protect);
const isAdmin = (req) => req.user.role === 'admin';
const owns = (req, doc) => isAdmin(req) || String(doc.client) === String(req.user._id);

router.get('/', async (req, res) => {
  const client = isAdmin(req) ? req.query.clientId : req.user._id;
  if (!client) return res.status(400).json({ message: 'clientId is required.' });
  res.json(await Document.find({ client }).sort('-createdAt'));
});

router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose a file to upload.' });
  const clientId = isAdmin(req) ? req.body.clientId : req.user._id;
  const client = await User.findOne({ _id: clientId, role: 'client', status: 'approved' });
  if (!client) return res.status(404).json({ message: 'Client not found.' });
  const r = await cloud.upload(req.file.buffer, client.folder || `taxmagic/clients/${client._id}`);
  const doc = await Document.create({
    client: client._id, uploadedBy: req.user._id, name: req.file.originalname.slice(0, 150),
    category: req.body.category, taxYear: +req.body.taxYear || undefined,
    publicId: r.public_id, resourceType: r.resource_type, format: r.format, bytes: r.bytes,
  });
  res.status(201).json(doc);
});

router.get('/:id/url', async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc || !owns(req, doc)) return res.status(404).json({ message: 'Document not found.' });
  res.json({ url: cloud.signedUrl(doc) });
});

router.patch('/:id/type', async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ message: 'Admins only.' });
  const { category, taxYear } = req.body;
  if (!Document.schema.path('category').enumValues.includes(category)) return res.status(400).json({ message: 'Unknown document type.' });
  const year = taxYear === '' || taxYear == null ? undefined : +taxYear;
  if (year !== undefined && !(year >= 1990 && year <= 2100)) return res.status(400).json({ message: 'Enter a valid tax year.' });
  const doc = await Document.findByIdAndUpdate(req.params.id, { category, taxYear: year }, { new: true });
  doc ? res.json(doc) : res.status(404).json({ message: 'Document not found.' });
});

router.patch('/:id/review', async (req, res) => {
  if (!isAdmin(req)) return res.status(403).json({ message: 'Admins only.' });
  const { status, adminNote } = req.body;
  if (!['reviewed', 'needs-attention', 'uploaded'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
  res.json(await Document.findByIdAndUpdate(req.params.id, { status, adminNote }, { new: true }));
});

router.delete('/:id', async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc || !owns(req, doc)) return res.status(404).json({ message: 'Document not found.' });
  if (!isAdmin(req) && doc.status !== 'uploaded') return res.status(403).json({ message: 'Reviewed documents can only be removed by your preparer.' });
  await cloud.remove(doc); await doc.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
