import { ApiError } from '../middlewares/errorHandler.js';
import { putImage } from './galleryController.js';

const ALLOWED_FOLDERS = new Set(['places', 'articles', 'provinces', 'categories', 'misc']);

/** POST /uploads — satu gambar (field 'image'), kembalikan URL publik MinIO. */
export async function uploadSingle(req, res) {
  if (!req.file) throw new ApiError(422, "File pada field 'image' wajib diisi");
  const folder = ALLOWED_FOLDERS.has(req.query.folder) ? req.query.folder : 'misc';

  let stored;
  try {
    stored = await putImage(req.file, folder);
  } catch (err) {
    throw new ApiError(502, `Gagal menyimpan ke MinIO: ${err.message}`);
  }
  res.status(201).json({ success: true, message: 'Gambar diunggah', data: stored });
}
