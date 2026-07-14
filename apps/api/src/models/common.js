import mongoose from 'mongoose';

/** Sub-skema teks bilingual { id, en } — konsisten dengan desain data. */
export const i18nSchema = new mongoose.Schema(
  {
    id: { type: String, default: '' },
    en: { type: String, default: '' },
  },
  { _id: false }
);

/** Sub-skema GeoJSON Point. */
export const pointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  { _id: false }
);

/** Opsi skema standar: nama koleksi eksplisit, index dikelola seeder. */
export const baseOptions = (collection) => ({
  collection,
  timestamps: true,
  autoIndex: false,
  minimize: false,
});
