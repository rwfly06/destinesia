import mongoose from 'mongoose';
import { i18nSchema, baseOptions } from './common.js';

const articleSchema = new mongoose.Schema(
  {
    title: { type: i18nSchema, required: true },
    slug: { type: String, required: true },
    excerpt: { type: i18nSchema, default: () => ({}) },
    content: { type: i18nSchema, required: true }, // markdown/paragraf dipisah \n\n
    thumbnail: { type: String, default: null },
    authorName: { type: String, default: 'Redaksi Destinesia' },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    tags: { type: [String], default: [] },
    relatedPlaceSlugs: { type: [String], default: [] },
    isPublished: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
    viewCount: { type: Number, default: 0 },
    readingTimeMinutes: { type: Number, default: 4 },
  },
  baseOptions('articles')
);

export const Article = mongoose.model('Article', articleSchema);
