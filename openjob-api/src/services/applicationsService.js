import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { InvariantError, NotFoundError } from '../exceptions/index.js';
import { verifyJobExists } from './jobsService.js';

// 13 kolom untuk daftar dan detail lamaran.
const APPLICATION_COLUMNS = `
  a.id, a.user_id, u.name AS user_name, u.email AS user_email,
  a.job_id, j.title AS job_title, j.company_id, c.name AS company_name,
  j.job_type, j.location_type, a.status, a.created_at, a.updated_at`;

// 15 kolom untuk daftar lamaran milik user yang sedang login.
const PROFILE_APPLICATION_COLUMNS = `${APPLICATION_COLUMNS},
  j.experience_level, j.location_city`;

const APPLICATION_FROM = `
  FROM applications a
  JOIN users u ON u.id = a.user_id
  JOIN jobs j ON j.id = a.job_id
  JOIN companies c ON c.id = j.company_id`;

export const addApplication = async ({ user_id: userId, job_id: jobId, status }) => {
  const user = await pool.query('SELECT id FROM users WHERE id = $1', [userId]);
  if (!user.rowCount) {
    throw new NotFoundError('User tidak ditemukan');
  }
  await verifyJobExists(jobId);

  const existing = await pool.query(
    'SELECT id FROM applications WHERE user_id = $1 AND job_id = $2',
    [userId, jobId],
  );
  if (existing.rowCount) {
    throw new InvariantError('Anda sudah melamar pekerjaan ini');
  }

  const id = generateId('application');
  try {
    const result = await pool.query(
      `INSERT INTO applications (id, user_id, job_id, status) VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, job_id, status, created_at`,
      [id, userId, jobId, status],
    );
    return result.rows[0];
  } catch (error) {
    if (error.code === '23505') {
      throw new InvariantError('Anda sudah melamar pekerjaan ini');
    }
    throw error;
  }
};

export const getApplications = async () => {
  const result = await pool.query(
    `SELECT ${APPLICATION_COLUMNS} ${APPLICATION_FROM} ORDER BY a.created_at DESC`,
  );
  return result.rows;
};

export const getApplicationsByUserId = async (userId) => {
  const result = await pool.query(
    `SELECT ${APPLICATION_COLUMNS} ${APPLICATION_FROM} WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
    [userId],
  );
  return result.rows;
};

export const getProfileApplications = async (userId) => {
  const result = await pool.query(
    `SELECT ${PROFILE_APPLICATION_COLUMNS} ${APPLICATION_FROM} WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
    [userId],
  );
  return result.rows;
};

export const getApplicationsByJobId = async (jobId) => {
  const result = await pool.query(
    `SELECT ${APPLICATION_COLUMNS} ${APPLICATION_FROM} WHERE a.job_id = $1 ORDER BY a.created_at DESC`,
    [jobId],
  );
  return result.rows;
};

export const getApplicationById = async (id) => {
  const result = await pool.query(`SELECT ${APPLICATION_COLUMNS} ${APPLICATION_FROM} WHERE a.id = $1`, [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Application tidak ditemukan');
  }
  return result.rows[0];
};

/** Mengembalikan user_id dan job_id untuk keperluan invalidasi cache. */
export const editApplicationStatusById = async (id, status) => {
  const result = await pool.query(
    `UPDATE applications SET status = $2, updated_at = current_timestamp
     WHERE id = $1 RETURNING user_id, job_id`,
    [id, status],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Gagal memperbarui application. Id tidak ditemukan');
  }
  return result.rows[0];
};

export const deleteApplicationById = async (id) => {
  const result = await pool.query(
    'DELETE FROM applications WHERE id = $1 RETURNING user_id, job_id',
    [id],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Gagal menghapus application. Id tidak ditemukan');
  }
  return result.rows[0];
};
