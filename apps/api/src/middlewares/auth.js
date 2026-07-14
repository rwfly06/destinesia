import { ApiError } from './errorHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { User } from '../models/user.js';

function extractToken(req) {
  const header = req.headers.authorization ?? '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

/** Wajib login — memuat req.user dari token Bearer. */
export async function requireAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, 'Token tidak ditemukan — silakan login');
  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Token tidak valid atau kedaluwarsa');
  }
  const user = await User.findById(payload.sub).lean();
  if (!user || !user.isActive) throw new ApiError(401, 'Akun tidak aktif atau tidak ditemukan');
  req.user = user;
  next();
}

/** Opsional — memuat req.user bila token valid, tanpa menolak permintaan anonim. */
export async function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub).lean();
      if (user?.isActive) req.user = user;
    } catch {
      /* diabaikan — dianggap anonim */
    }
  }
  next();
}

/** Batasi akses berdasarkan role. */
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) throw new ApiError(401, 'Belum terautentikasi');
    if (!roles.includes(req.user.role)) throw new ApiError(403, 'Akses ditolak untuk role ini');
    next();
  };

/** Shortcut: semua role admin. */
export const requireAdmin = requireRole('super_admin', 'admin');
