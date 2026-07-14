import multer from 'multer';
import { ApiError } from './errorHandler.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

/** Upload gambar ke memori (diteruskan ke MinIO) — maks 5 MB per file. */
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new ApiError(415, `Tipe file tidak didukung: ${file.mimetype} (hanya gambar)`));
    }
    cb(null, true);
  },
});
