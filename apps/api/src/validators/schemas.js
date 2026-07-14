import { z } from 'zod';

/** Teks bilingual — en boleh dikosongkan (fallback ke id). */
export const i18nText = (min = 1, max = 20000) =>
  z
    .object({
      id: z.string().min(min).max(max),
      en: z.string().max(max).optional().default(''),
    })
    .transform((v) => ({ id: v.id, en: v.en || v.id }));

export const i18nOptional = z
  .object({ id: z.string().max(20000).optional().default(''), en: z.string().max(20000).optional().default('') })
  .optional();

export const objectIdString = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ObjectId tidak valid');
export const idOrSlug = z.string().min(1).max(200);

export const paginationQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

// ---------- Auth ----------
export const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(200),
});

export const registerBody = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z
    .string()
    .min(8, 'Minimal 8 karakter')
    .regex(/[A-Z]/, 'Harus mengandung huruf besar')
    .regex(/[0-9]/, 'Harus mengandung angka'),
  role: z.enum(['admin']).default('admin'),
});

export const refreshBody = z.object({ refreshToken: z.string().min(10) });

// ---------- Master data ----------
export const categoryBody = z.object({
  name: i18nText(2, 100),
  icon: z.string().max(50).optional(),
  order: z.coerce.number().int().optional(),
  description: i18nOptional,
  image: z.string().url().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const provinceBody = z.object({
  name: i18nText(2, 100),
  code: z.string().min(2).max(4),
  island: z.enum(['sumatera', 'jawa', 'bali-nusa-tenggara', 'kalimantan', 'sulawesi', 'maluku', 'papua']),
  capital: z.string().min(2).max(100),
  centroid: z.tuple([z.coerce.number().min(94).max(142), z.coerce.number().min(-12).max(7)]),
  description: i18nOptional,
  image: z.string().url().nullable().optional(),
});

// ---------- Destinasi ----------
const ticketPrice = z.object({
  label: i18nText(1, 100).optional().default({ id: 'Umum', en: 'General' }),
  price: z.coerce.number().min(0),
  currency: z.string().default('IDR'),
  note: i18nOptional.nullable(),
});

const openingHour = z.object({
  day: z.coerce.number().int().min(0).max(6),
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
  isClosed: z.boolean().optional().default(false),
});

export const destinationBody = z.object({
  name: i18nText(2, 200),
  slug: z.string().max(200).optional(),
  category: idOrSlug, // slug atau ObjectId
  province: idOrSlug,
  regency: z.string().min(2).max(120),
  district: z.string().max(120).nullable().optional(),
  address: z.string().min(5).max(400),
  postalCode: z.string().max(10).nullable().optional(),
  lat: z.coerce.number().min(-12).max(7),
  lng: z.coerce.number().min(94).max(142),
  googleMapsUrl: z.string().url().nullable().optional(),
  shortDescription: i18nText(10, 300),
  description: i18nText(30, 20000),
  history: i18nOptional,
  thumbnailUrl: z.string().url().nullable().optional(),
  ticketPrices: z.array(ticketPrice).optional(),
  openingHours: z.array(openingHour).optional(),
  contact: z.record(z.string(), z.string().nullable()).optional(),
  website: z.string().url().nullable().optional(),
  socialMedia: z.record(z.string(), z.string()).optional(),
  facilities: z.array(idOrSlug).optional(), // slug atau ObjectId
  activities: z.array(i18nText(2, 300)).optional(),
  tips: z.array(i18nText(2, 500)).optional(),
  bestTimeToVisit: i18nOptional,
  tags: z.array(z.string().max(50)).optional(),
  operationalStatus: z.enum(['open', 'temporarily_closed', 'permanently_closed']).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  isFeatured: z.boolean().optional(),
  isHiddenGem: z.boolean().optional(),
  estimatedVisitorsPerYear: z.coerce.number().int().positive().nullable().optional(),
});

export const destinationListQuery = paginationQuery.extend({
  q: z.string().max(200).optional(),
  province: z.string().max(100).optional(),
  category: z.string().max(100).optional(),
  sort: z.enum(['newest', 'oldest', 'rating', 'popular', 'name']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  hiddenGem: z.enum(['true', 'false']).optional(),
  status: z.enum(['draft', 'published', 'archived', 'all']).optional(), // hanya dihormati utk admin
});

// ---------- Artikel ----------
export const articleBody = z.object({
  title: i18nText(5, 300),
  slug: z.string().max(300).optional(),
  excerpt: i18nOptional,
  content: i18nText(50, 100000),
  thumbnail: z.string().url().nullable().optional(),
  authorName: z.string().max(100).optional(),
  tags: z.array(z.string().max(50)).optional(),
  relatedPlaceSlugs: z.array(z.string().max(200)).optional(),
  isPublished: z.boolean().optional(),
  publishedAt: z.coerce.date().optional(),
});

export const articleListQuery = paginationQuery.extend({
  q: z.string().max(200).optional(),
  tag: z.string().max(50).optional(),
  sort: z.enum(['newest', 'oldest', 'popular']).optional(),
});

// ---------- Review ----------
export const reviewBody = z.object({
  destination: idOrSlug, // slug atau ObjectId destinasi
  username: z.string().min(2).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(5).max(2000),
});

export const reviewListQuery = paginationQuery.extend({
  destination: idOrSlug.optional(),
  sort: z.enum(['newest', 'oldest', 'highest', 'lowest']).optional(),
});
