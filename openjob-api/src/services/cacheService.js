import { createClient } from 'redis';

const KEY_PREFIX = 'openjob:';
const DEFAULT_TTL = 60 * 60; // 1 jam

let client = null;
let connecting = null;

const getClient = () => {
  if (!client) {
    client = createClient({
      // RESP2 agar kompatibel dengan semua versi Redis (termasuk versi lama).
      RESP: 2,
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT) || 6379,
        reconnectStrategy: (retries) => Math.min(retries * 500, 5000),
      },
    });
    client.on('error', (error) => console.error('[redis]', error.message));
    connecting = client.connect().catch((error) => console.error('[redis] gagal terhubung:', error.message));
  }
  return client;
};

/** Menghubungkan ke Redis saat server dijalankan. */
export const initCache = () => getClient();

// Mengembalikan client yang siap dipakai, atau null bila Redis tidak tersedia.
// Menunggu sebentar bila koneksi masih dalam proses agar request awal tetap ter-cache.
const readyClient = async () => {
  const redis = getClient();
  if (!redis.isReady && connecting) {
    await Promise.race([connecting, new Promise((resolve) => { setTimeout(resolve, 1000); })]);
  }
  return redis.isReady ? redis : null;
};

/**
 * Mengambil data dari cache. Mengembalikan null bila tidak ada
 * atau Redis sedang tidak tersedia, sehingga API tetap berjalan.
 */
export const get = async (key) => {
  const redis = await readyClient();
  if (!redis) return null;
  try {
    const value = await redis.get(KEY_PREFIX + key);
    return value === null ? null : JSON.parse(value);
  } catch (error) {
    console.error('[redis] get:', error.message);
    return null;
  }
};

export const set = async (key, value, ttl = DEFAULT_TTL) => {
  const redis = await readyClient();
  if (!redis) return;
  try {
    // SETEX didukung oleh semua versi Redis.
    await redis.setEx(KEY_PREFIX + key, ttl, JSON.stringify(value));
  } catch (error) {
    console.error('[redis] set:', error.message);
  }
};

export const del = async (...keys) => {
  const redis = await readyClient();
  if (!redis || keys.length === 0) return;
  try {
    await redis.del(keys.map((key) => KEY_PREFIX + key));
  } catch (error) {
    console.error('[redis] del:', error.message);
  }
};

/**
 * Pola cache-aside: kembalikan data dari cache bila ada, jika tidak
 * ambil dari database lalu simpan ke cache selama 1 jam.
 * Header X-Data-Source menandakan asal data (cache / database).
 */
export const remember = async (res, key, loader) => {
  const cached = await get(key);
  if (cached !== null) {
    res.set('X-Data-Source', 'cache');
    return cached;
  }

  const data = await loader();
  await set(key, data);
  res.set('X-Data-Source', 'database');
  return data;
};

export const cacheKeys = {
  company: (id) => `companies:${id}`,
  user: (id) => `users:${id}`,
  application: (id) => `applications:${id}`,
  applicationsByUser: (userId) => `applications:user:${userId}`,
  applicationsByJob: (jobId) => `applications:job:${jobId}`,
  bookmarksByUser: (userId) => `bookmarks:user:${userId}`,
};

export const closeCache = async () => {
  if (client?.isOpen) await client.quit();
};

export { KEY_PREFIX };
