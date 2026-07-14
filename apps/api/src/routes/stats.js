import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import * as stats from '../controllers/statsController.js';

export const statsRouter = Router();
statsRouter.get('/overview', stats.overview);
statsRouter.get('/dashboard', requireAuth, requireAdmin, stats.dashboard);
