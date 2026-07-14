import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import * as auth from '../controllers/authController.js';
import { loginBody, registerBody, refreshBody } from '../validators/schemas.js';

export const authRouter = Router();

authRouter.post('/login', validate({ body: loginBody }), auth.login);
authRouter.post('/refresh', validate({ body: refreshBody }), auth.refresh);
authRouter.post(
  '/register',
  requireAuth,
  requireRole('super_admin'),
  validate({ body: registerBody }),
  auth.register
);
authRouter.get('/profile', requireAuth, auth.profile);
