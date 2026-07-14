import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import { imageUpload } from '../middlewares/upload.js';
import * as reviews from '../controllers/reviewController.js';
import * as galleries from '../controllers/galleryController.js';
import { uploadSingle } from '../controllers/uploadController.js';
import { reviewBody, reviewListQuery } from '../validators/schemas.js';

export const reviewsRouter = Router();
reviewsRouter.get('/', validate({ query: reviewListQuery }), reviews.list);
reviewsRouter.post('/', validate({ body: reviewBody }), reviews.create);
reviewsRouter.delete('/:id', requireAuth, requireAdmin, reviews.remove);

export const galleriesRouter = Router();
galleriesRouter.get('/', galleries.list);
galleriesRouter.post('/', requireAuth, requireAdmin, imageUpload.array('images', 10), galleries.upload);
galleriesRouter.delete('/:id', requireAuth, requireAdmin, galleries.remove);

export const uploadsRouter = Router();
uploadsRouter.post('/', requireAuth, requireAdmin, imageUpload.single('image'), uploadSingle);
