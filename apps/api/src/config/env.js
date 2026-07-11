import 'dotenv/config';
import { z } from 'zod';

/**
 * Seluruh environment variable divalidasi di satu tempat (fail-fast).
 * Nilai default aman untuk development lokal — WAJIB diganti di produksi.
 */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGO_URI: z
    .string()
    .default('mongodb://destinesia:destinesia_dev@localhost:27017/destinesia?authSource=admin'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  JWT_ACCESS_SECRET: z.string().default('dev_access_secret_change_me'),
  JWT_REFRESH_SECRET: z.string().default('dev_refresh_secret_change_me'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('7d'),
  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PORT: z.coerce.number().default(9000),
  MINIO_USE_SSL: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  MINIO_ACCESS_KEY: z.string().default('destinesia'),
  MINIO_SECRET_KEY: z.string().default('destinesia_dev'),
  MINIO_BUCKET: z.string().default('destinesia'),
  MEDIA_BASE_URL: z.string().default('http://localhost:9000/destinesia'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('[env] Konfigurasi environment tidak valid:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  isProd: parsed.data.NODE_ENV === 'production',
  isTest: parsed.data.NODE_ENV === 'test',
};
