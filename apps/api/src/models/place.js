import mongoose from 'mongoose';
import { i18nSchema, pointSchema, baseOptions } from './common.js';

const ticketPriceSchema = new mongoose.Schema(
  {
    label: { type: i18nSchema, default: () => ({ id: 'Umum', en: 'General' }) },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'IDR' },
    note: { type: i18nSchema, default: null },
  },
  { _id: false }
);

const openingHourSchema = new mongoose.Schema(
  {
    day: { type: Number, min: 0, max: 6, required: true }, // 0 = Minggu
    open: { type: String, default: '08:00' },
    close: { type: String, default: '17:00' },
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

const thumbnailSchema = new mongoose.Schema(
  {
    url: { type: String, default: null },
    objectKey: { type: String, default: null },
    alt: { type: i18nSchema, default: () => ({}) },
  },
  { _id: false }
);

const placeSchema = new mongoose.Schema(
  {
    name: { type: i18nSchema, required: true },
    slug: { type: String, required: true },
    thumbnail: { type: thumbnailSchema, default: () => ({}) },
    shortDescription: { type: i18nSchema, required: true },
    description: { type: i18nSchema, required: true },
    history: { type: i18nSchema, default: () => ({}) },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    provinceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Province', required: true },
    regency: { type: String, required: true }, // Kabupaten/Kota
    district: { type: String, default: null }, // Kecamatan
    address: { type: String, required: true },
    postalCode: { type: String, default: null },
    location: { type: pointSchema, required: true }, // [lng, lat]
    googleMapsUrl: { type: String, default: null },
    ticketPrices: { type: [ticketPriceSchema], default: [] },
    openingHours: { type: [openingHourSchema], default: [] },
    contact: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    website: { type: String, default: null },
    socialMedia: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    facilityIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Facility' }],
    activities: { type: [i18nSchema], default: [] }, // hal yang bisa dilakukan
    tips: { type: [i18nSchema], default: [] }, // tips berkunjung
    bestTimeToVisit: { type: i18nSchema, default: () => ({}) },
    tags: { type: [String], default: [] },
    operationalStatus: {
      type: String,
      enum: ['open', 'temporarily_closed', 'permanently_closed'],
      default: 'open',
    },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    isFeatured: { type: Boolean, default: false },
    isHiddenGem: { type: Boolean, default: false },
    estimatedVisitorsPerYear: { type: Number, default: null },
    ratingAvg: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    seo: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  baseOptions('tourist_places')
);

export const Place = mongoose.model('Place', placeSchema);
