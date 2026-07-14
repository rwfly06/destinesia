import mongoose from 'mongoose';
import { i18nSchema, baseOptions } from './common.js';

const facilitySchema = new mongoose.Schema(
  {
    name: { type: i18nSchema, required: true },
    slug: { type: String, required: true },
    icon: { type: String, default: 'check' },
    isActive: { type: Boolean, default: true },
  },
  baseOptions('facilities')
);

export const Facility = mongoose.model('Facility', facilitySchema);
