import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireAdmin, optionalAuth } from '../middlewares/auth.js';
import * as destinations from '../controllers/destinationController.js';
import { destinationBody, destinationListQuery } from '../validators/schemas.js';

export const destinationsRouter = Router();

destinationsRouter.get(
  '/',
  optionalAuth,
  validate({ query: destinationListQuery }),
  destinations.list
);
destinationsRouter.get('/:idOrSlug', optionalAuth, destinations.getOne);
destinationsRouter.post(
  '/',
  requireAuth,
  requireAdmin,
  validate({ body: destinationBody }),
  destinations.create
);
destinationsRouter.put(
  '/:idOrSlug',
  requireAuth,
  requireAdmin,
  validate({ body: destinationBody }),
  destinations.update
);
destinationsRouter.delete('/:idOrSlug', requireAuth, requireAdmin, destinations.remove);
