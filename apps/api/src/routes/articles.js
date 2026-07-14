import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireAdmin, optionalAuth } from '../middlewares/auth.js';
import * as articles from '../controllers/articleController.js';
import { articleBody, articleListQuery } from '../validators/schemas.js';

export const articlesRouter = Router();

articlesRouter.get('/', optionalAuth, validate({ query: articleListQuery }), articles.list);
articlesRouter.get('/:idOrSlug', optionalAuth, articles.getOne);
articlesRouter.post('/', requireAuth, requireAdmin, validate({ body: articleBody }), articles.create);
articlesRouter.put('/:idOrSlug', requireAuth, requireAdmin, validate({ body: articleBody }), articles.update);
articlesRouter.delete('/:idOrSlug', requireAuth, requireAdmin, articles.remove);
