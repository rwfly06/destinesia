import { randomUUID } from 'node:crypto';
import { Gallery } from '../models/gallery.js';
import { Place } from '../models/place.js';
import { ApiError } from '../middlewares/errorHandler.js';
import { minioClient, publicUrl } from '../config/minio.js';
import { env } from '../config/env.js';
import { idOrSlugFilter } from '../utils/resolve.js';

const EXT_BY_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

/** Simpan satu buffer ke MinIO, kembalikan { url, objectKey }. */
export async function putImage(file, folder = 'misc') {
  const ext = EXT_BY_MIME[file.mimetype] ?? 'bin';
  const objectKey = `${folder}/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
  await minioClient.putObject(env.MINIO_BUCKET, objectKey, file.buffer, file.size, {
    'Content-Type': file.mimetype,
  });
  return { url: publicUrl(objectKey), objectKey };
}

/** GET /galleries?destination=... */
export async function list(req, res) {
  const { destination } = req.query;
  const filter = {};
  if (destination) {
    const place = await Place.findOne(idOrSlugFilter(destination)).select('_id').lean();
    if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');
    filter.placeId = place._id;
  }
  const items = await Gallery.find(filter)
    .populate('placeId', 'name slug')
    .sort({ placeId: 1, order: 1 })
    .limit(500)
    .lean();
  res.json({ success: true, data: items, meta: { total: items.length } });
}

/** POST /galleries — multipart (field: images[], destination) → upload ke MinIO. */
export async function upload(req, res) {
  const destination = req.body.destination;
  if (!destination) throw new ApiError(422, "Field 'destination' (slug/id) wajib diisi");
  if (!req.files?.length) throw new ApiError(422, "Minimal satu file pada field 'images'");

  const place = await Place.findOne(idOrSlugFilter(destination)).select('_id name').lean();
  if (!place) throw new ApiError(404, 'Destinasi tidak ditemukan');

  const startOrder = await Gallery.countDocuments({ placeId: place._id });
  const created = [];
  for (const [i, file] of req.files.entries()) {
    let stored;
    try {
      stored = await putImage(file, `places/${place._id}`);
    } catch (err) {
      throw new ApiError(502, `Gagal menyimpan ke MinIO: ${err.message}`);
    }
    created.push(
      await Gallery.create({
        placeId: place._id,
        url: stored.url,
        objectKey: stored.objectKey,
        caption: { id: '', en: '' },
        order: startOrder + i,
      })
    );
  }

  res.status(201).json({
    success: true,
    message: `${created.length} gambar diunggah ke MinIO`,
    data: created,
  });
}

/** DELETE /galleries/:id — hapus dokumen + object MinIO (bila ada). */
export async function remove(req, res) {
  const item = await Gallery.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Gambar galeri tidak ditemukan');

  if (item.objectKey) {
    await minioClient.removeObject(env.MINIO_BUCKET, item.objectKey).catch((err) => {
      console.warn('[minio] gagal menghapus object:', err.message);
    });
  }
  await item.deleteOne();
  res.json({ success: true, message: 'Gambar galeri dihapus' });
}
