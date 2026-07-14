import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import {
  provinceController,
  categoryController,
  listFacilities,
} from '../controllers/masterDataController.js';
import { provinceBody, categoryBody } from '../validators/schemas.js';

export const provincesRouter = Router();
provincesRouter.get('/', provinceController.list);
provincesRouter.get('/:idOrSlug', provinceController.getOne);
provincesRouter.post('/', requireAuth, requireAdmin, validate({ body: provinceBody }), provinceController.create);
provincesRouter.put('/:idOrSlug', requireAuth, requireAdmin, validate({ body: provinceBody }), provinceController.update);
provincesRouter.delete('/:idOrSlug', requireAuth, requireAdmin, provinceController.remove);

export const categoriesRouter = Router();
categoriesRouter.get('/', categoryController.list);
categoriesRouter.get('/:idOrSlug', categoryController.getOne);
categoriesRouter.post('/', requireAuth, requireAdmin, validate({ body: categoryBody }), categoryController.create);
categoriesRouter.put('/:idOrSlug', requireAuth, requireAdmin, validate({ body: categoryBody }), categoryController.update);
categoriesRouter.delete('/:idOrSlug', requireAuth, requireAdmin, categoryController.remove);

export const facilitiesRouter = Router();
facilitiesRouter.get('/', listFacilities);
