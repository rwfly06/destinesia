import mongoose from 'mongoose';
import { i18nSchema, pointSchema, baseOptions } from './common.js';

const provinceSchema = new mongoose.Schema(
  {
    name: { type: i18nSchema, required: true },
    slug: { type: String, required: true },
    code: { type: String, required: true },
    island: { type: String, required: true }, // sumatera | jawa | bali-nusa-tenggara | kalimantan | sulawesi | maluku | papua
    capital: { type: String, required: true },
    centroid: { type: pointSchema, required: true },
    description: { type: i18nSchema, default: () => ({}) },
    image: { type: String, default: null },
    placeCount: { type: Number, default: 0 },
  },
  baseOptions('provinces')
);

export const Province = mongoose.model('Province', provinceSchema);
