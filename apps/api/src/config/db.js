import mongoose from 'mongoose';
import { env } from './env.js';

const RETRY_MS = 10_000;
let listenersReady = false;
let retryScheduled = false;

/**
 * Koneksi MongoDB dengan retry non-fatal:
 * API tetap hidup (healthcheck melaporkan status db) dan mencoba ulang di background.
 */
export async function connectDB() {
  if (!listenersReady) {
    listenersReady = true;
    mongoose.connection.on('connected', () => console.log('[db] MongoDB terhubung'));
    mongoose.connection.on('disconnected', () => console.warn('[db] MongoDB terputus'));
  }

  try {
    await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  } catch (err) {
    console.error('[db] Gagal konek MongoDB:', err.message);
    if (!retryScheduled) {
      retryScheduled = true;
      console.error(`[db] Mencoba ulang dalam ${RETRY_MS / 1000} detik...`);
      setTimeout(() => {
        retryScheduled = false;
        connectDB();
      }, RETRY_MS).unref();
    }
  }
}

export function dbState() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] ?? 'unknown';
}
