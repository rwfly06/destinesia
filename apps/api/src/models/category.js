import mongoose from 'mongoose';
import { i18nSchema, baseOptions } from './common.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: i18nSchema, required: true },
    slug: { type: String, required: true },
    icon: { type: String, default: 'map-pin' }, // nama ikon lucide
    order: { type: Number, default: 99 },
    description: { type: i18nSchema, default: () => ({}) },
    image: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    placeCount: { type: Number, default: 0 },
  },
  baseOptions('categories')
);

export const Category = mongoose.model('Category', categorySchema);
