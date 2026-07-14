import { ApiError } from './errorHandler.js';

/**
 * Validasi request dengan Zod. Hasil parse disimpan di req.valid
 * (req.query Express 5 bersifat read-only, jadi tidak ditimpa).
 *
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
export const validate =
  (schemas = {}) =>
  (req, _res, next) => {
    req.valid = {};
    for (const key of ['body', 'query', 'params']) {
      const schema = schemas[key];
      if (!schema) continue;
      const result = schema.safeParse(req[key]);
      if (!result.success) {
        const errors = result.error.issues.map((i) => ({
          path: `${key}.${i.path.join('.')}`,
          message: i.message,
        }));
        throw new ApiError(422, 'Validasi gagal', errors);
      }
      req.valid[key] = result.data;
    }
    next();
  };
