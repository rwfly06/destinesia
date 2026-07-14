import mongoose from 'mongoose';

/** Bangun filter Mongo dari parameter yang bisa berupa ObjectId atau slug. */
export const idOrSlugFilter = (value) =>
  mongoose.isValidObjectId(value) ? { _id: value } : { slug: value };
