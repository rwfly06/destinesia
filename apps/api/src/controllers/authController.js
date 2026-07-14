import bcrypt from 'bcryptjs';
import { User } from '../models/user.js';
import { ApiError } from '../middlewares/errorHandler.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

/** POST /auth/login */
export async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !user.isActive) throw new ApiError(401, 'Email atau password salah');

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Email atau password salah');

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    success: true,
    message: 'Login berhasil',
    data: {
      user: user.toSafeJSON(),
      accessToken: signAccessToken(user),
      refreshToken: signRefreshToken(user),
    },
  });
}

/** POST /auth/register — hanya super_admin yang boleh menambah admin baru. */
export async function register(req, res) {
  const { name, email, password, role } = req.valid.body;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'Email sudah terdaftar');

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash: await bcrypt.hash(password, 10),
    role,
  });

  res.status(201).json({ success: true, message: 'Admin baru dibuat', data: user.toSafeJSON() });
}

/** GET /auth/profile */
export async function profile(req, res) {
  res.json({ success: true, data: req.user });
}

/** POST /auth/refresh */
export async function refresh(req, res) {
  const { refreshToken } = req.valid.body;
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Refresh token tidak valid atau kedaluwarsa');
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new ApiError(401, 'Akun tidak aktif');

  res.json({
    success: true,
    data: { accessToken: signAccessToken(user), refreshToken: signRefreshToken(user) },
  });
}
