import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
};

export async function uploadImage(buffer, mimetype, _originalname = '') {
  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'smart-inventory/products' },
        (err, result) => {
          if (err) {
            const wrapped = new Error(
              err.http_code === 403
                ? 'Cloudinary rejected upload (403: missing create permission). Check your Cloudinary API key permissions or account verification.'
                : err.message || 'Cloudinary upload failed'
            );
            wrapped.status = err.http_code || 502;
            return reject(wrapped);
          }
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      );
      stream.end(buffer);
    });
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const ext = MIME_EXT[mimetype] || '.png';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: `local:${filename}`,
  };
}

export async function deleteImage(publicId) {
  if (!publicId || publicId.startsWith('seed:')) return;

  if (publicId.startsWith('local:')) {
    const filename = publicId.slice('local:'.length);
    const target = path.join(UPLOADS_DIR, path.basename(filename));
    await fs.unlink(target).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId).catch(() => {});
  }
}
