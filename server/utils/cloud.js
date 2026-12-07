const cloudinary = require('cloudinary').v2;
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.upload = (buffer, folder) => new Promise((resolve, reject) =>
  cloudinary.uploader.upload_stream({ folder, resource_type: 'auto', type: 'authenticated' },
    (err, r) => (err ? reject(err) : resolve(r))).end(buffer));
exports.signedUrl = (d) => cloudinary.url(d.publicId, {
  resource_type: d.resourceType, type: 'authenticated', sign_url: true, secure: true,
  format: d.resourceType === 'raw' ? undefined : d.format,
});
exports.remove = (d) => cloudinary.uploader.destroy(d.publicId, { resource_type: d.resourceType, type: 'authenticated' });
