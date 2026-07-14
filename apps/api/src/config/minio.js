import { Client } from 'minio';
import { env } from './env.js';

/** Klien MinIO tunggal untuk seluruh aplikasi. */
export const minioClient = new Client({
  endPoint: env.MINIO_ENDPOINT,
  port: env.MINIO_PORT,
  useSSL: env.MINIO_USE_SSL,
  accessKey: env.MINIO_ACCESS_KEY,
  secretKey: env.MINIO_SECRET_KEY,
});

/** Pastikan bucket ada + kebijakan baca publik. Non-fatal bila MinIO belum siap. */
export async function ensureBucket() {
  try {
    const exists = await minioClient.bucketExists(env.MINIO_BUCKET);
    if (!exists) {
      await minioClient.makeBucket(env.MINIO_BUCKET);
      await minioClient.setBucketPolicy(
        env.MINIO_BUCKET,
        JSON.stringify({
          Version: '2012-10-17',
          Statement: [
            {
              Effect: 'Allow',
              Principal: { AWS: ['*'] },
              Action: ['s3:GetObject'],
              Resource: [`arn:aws:s3:::${env.MINIO_BUCKET}/*`],
            },
          ],
        })
      );
    }
    console.log(`[minio] Bucket siap: ${env.MINIO_BUCKET}`);
  } catch (err) {
    console.warn('[minio] Tidak tersedia (upload dinonaktifkan sementara):', err.message);
  }
}

/** URL publik untuk sebuah object key. */
export const publicUrl = (objectKey) => `${env.MEDIA_BASE_URL}/${objectKey}`;
