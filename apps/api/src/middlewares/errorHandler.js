import { env } from '../config/env.js';

/** Error operasional dengan HTTP status — dilempar dari service/controller. */
export class ApiError extends Error {
  constructor(status, message, errors = undefined) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/** 404 untuk route yang tidak terdaftar. */
export function notFound(req, _res, next) {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} tidak ditemukan`));
}

/** Error handler terpusat — envelope response seragam. */
export function errorHandler(err, _req, res, _next) {
  // Multer (upload) errors → status HTTP yang tepat
  if (err.name === 'MulterError') {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ success: false, message: `Upload gagal: ${err.message}` });
  }

  const status = err.status ?? 500;
  const body = {
    success: false,
    message: status === 500 && env.isProd ? 'Internal server error' : err.message,
  };
  if (err.errors) body.errors = err.errors;
  if (status >= 500) console.error(err);
  res.status(status).json(body);
}
