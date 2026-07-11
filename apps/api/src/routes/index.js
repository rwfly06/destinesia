import { Router } from 'express';

/**
 * Router utama /api/v1.
 * Modul-modul (auth, provinces, categories, places, dst.) akan
 * di-mount di sini pada milestone M1–M2 sesuai docs/04-perencanaan-api.md.
 */
export const apiRouter = Router();

apiRouter.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Destinesia API v1 — Discover Every Destination Across Indonesia.',
    data: {
      docs: '/docs',
      health: '/health',
      modules: {
        auth: 'planned (M1)',
        provinces: 'planned (M1)',
        categories: 'planned (M1)',
        facilities: 'planned (M1)',
        settings: 'planned (M1)',
        faqs: 'planned (M1)',
        places: 'planned (M2)',
        map: 'planned (M2)',
        galleries: 'planned (M2)',
        tips: 'planned (M2)',
        pages: 'planned (M2)',
        contact: 'planned (M2)',
        reviews: 'planned (M3)',
        stats: 'planned (M5)',
      },
    },
  });
});
