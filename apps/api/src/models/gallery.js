import mongoose from 'mongoose';
import { i18nSchema, baseOptions } from './common.js';

const gallerySchema = new mongoose.Schema(
  {
    placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
    url: { type: String, required: true },
    objectKey: { type: String, default: null }, // terisi bila file disimpan di MinIO
    caption: { type: i18nSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
  },
  baseOptions('galleries')
);

export const Gallery = mongoose.model('Gallery', gallerySchema);
