// Mengosongkan semua tabel dan cache agar pengujian Postman bisa diulang dari awal.
import 'dotenv/config';
import { createClient } from 'redis';
import pool from '../src/config/db.js';
import { KEY_PREFIX } from '../src/services/cacheService.js';

try {
  await pool.query(
    `TRUNCATE TABLE documents, bookmarks, applications, jobs, categories, companies,
       authentications, users CASCADE`,
  );
  console.log('Semua tabel berhasil dikosongkan.');
} catch (error) {
  console.error('Gagal mengosongkan tabel:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

const redis = createClient({
  RESP: 2,
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    reconnectStrategy: false,
  },
});
redis.on('error', () => {});

try {
  await redis.connect();
  const keys = await redis.keys(`${KEY_PREFIX}*`);
  if (keys.length) await redis.del(keys);
  console.log(`Cache dibersihkan (${keys.length} key).`);
} catch (error) {
  console.warn('Cache tidak dibersihkan (Redis tidak tersedia):', error.message);
} finally {
  if (redis.isOpen) await redis.quit();
}
