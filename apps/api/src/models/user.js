import mongoose from 'mongoose';
import { baseOptions } from './common.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['super_admin', 'admin'], default: 'admin' },
    isActive: { type: Boolean, default: true },
    avatar: { type: String, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  baseOptions('users')
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const { _id, name, email, role, isActive, avatar, lastLoginAt, createdAt } = this;
  return { _id, name, email, role, isActive, avatar, lastLoginAt, createdAt };
};

export const User = mongoose.model('User', userSchema);
