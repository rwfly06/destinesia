import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { ensureBucket } from './config/minio.js';
import { env } from './config/env.js';

const app = createApp();
await connectDB();
await ensureBucket();

const server = app.listen(env.PORT, () => {
  console.log(`[api] Destinesia API berjalan di http://localhost:${env.PORT}`);
  console.log(`[api] Dokumentasi Swagger: http://localhost:${env.PORT}/docs`);
});

// Graceful shutdown — penting untuk container orchestration
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    console.log(`[api] ${signal} diterima, mematikan server dengan aman...`);
    server.close(async () => {
      const { default: mongoose } = await import('mongoose');
      await mongoose.connection.close().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
