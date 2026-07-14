import mongoose from 'mongoose';
import { baseOptions } from './common.js';

const reviewSchema = new mongoose.Schema(
  {
    placeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Place', required: true },
    username: { type: String, required: true, trim: true, maxlength: 80 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    isApproved: { type: Boolean, default: true },
  },
  baseOptions('reviews')
);

export const Review = mongoose.model('Review', reviewSchema);
