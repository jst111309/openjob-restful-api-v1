// Mengosongkan semua tabel agar pengujian Postman bisa diulang dari awal.
import 'dotenv/config';
import pool from '../src/config/db.js';

try {
  await pool.query(
    'TRUNCATE TABLE bookmarks, applications, jobs, categories, companies, authentications, users CASCADE',
  );
  console.log('Semua tabel berhasil dikosongkan.');
} catch (error) {
  console.error('Gagal mengosongkan tabel:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
