import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { NotFoundError } from '../exceptions/index.js';
import { verifyJobExists } from './jobsService.js';

const APPLICATION_SELECT = `
  SELECT a.id, a.user_id, u.name AS user_name, u.email AS user_email,
         a.job_id, j.title AS job_title, c.name AS company_name,
         a.status, a.created_at, a.updated_at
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

  const id = generateId('application');
  const result = await pool.query(
    'INSERT INTO applications (id, user_id, job_id, status) VALUES ($1, $2, $3, $4) RETURNING id',
    [id, userId, jobId, status],
  );
  return result.rows[0].id;
};

export const getApplications = async () => {
  const result = await pool.query(`${APPLICATION_SELECT} ORDER BY a.created_at DESC`);
  return result.rows;
};

export const getApplicationsByUserId = async (userId) => {
  const result = await pool.query(
    `${APPLICATION_SELECT} WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
    [userId],
  );
  return result.rows;
};

export const getApplicationsByJobId = async (jobId) => {
  const result = await pool.query(
    `${APPLICATION_SELECT} WHERE a.job_id = $1 ORDER BY a.created_at DESC`,
    [jobId],
  );
  return result.rows;
};

export const getApplicationById = async (id) => {
  const result = await pool.query(`${APPLICATION_SELECT} WHERE a.id = $1`, [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Application tidak ditemukan');
  }
  return result.rows[0];
};

export const editApplicationStatusById = async (id, status) => {
  const result = await pool.query(
    'UPDATE applications SET status = $2, updated_at = current_timestamp WHERE id = $1 RETURNING id',
    [id, status],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Gagal memperbarui application. Id tidak ditemukan');
  }
};

export const deleteApplicationById = async (id) => {
  const result = await pool.query('DELETE FROM applications WHERE id = $1 RETURNING id', [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Gagal menghapus application. Id tidak ditemukan');
  }
};
