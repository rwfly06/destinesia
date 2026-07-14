import { Router } from 'express';
import { authRouter } from './auth.js';
import { provincesRouter, categoriesRouter, facilitiesRouter } from './masterData.js';
import { destinationsRouter } from './destinations.js';
import { articlesRouter } from './articles.js';
import { reviewsRouter, galleriesRouter, uploadsRouter } from './media.js';
import { statsRouter } from './stats.js';

/** Router utama /api/v1. */
export const apiRouter = Router();

apiRouter.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Destinesia API v1 — Discover Every Destination Across Indonesia.',
    data: {
      docs: '/docs',
      health: '/health',
      endpoints: [
        '/auth',
        '/provinces',
        '/categories',
        '/facilities',
        '/destinations',
        '/articles',
        '/reviews',
        '/galleries',
        '/uploads',
        '/stats',
      ],
    },
  });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/provinces', provincesRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/facilities', facilitiesRouter);
apiRouter.use('/destinations', destinationsRouter);
apiRouter.use('/articles', articlesRouter);
apiRouter.use('/reviews', reviewsRouter);
apiRouter.use('/galleries', galleriesRouter);
apiRouter.use('/uploads', uploadsRouter);
apiRouter.use('/stats', statsRouter);
