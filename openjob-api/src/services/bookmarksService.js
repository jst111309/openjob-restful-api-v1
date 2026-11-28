import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { InvariantError, NotFoundError } from '../exceptions/index.js';
import { verifyJobExists } from './jobsService.js';

// 18 kolom: data bookmark beserta ringkasan job yang disimpan.
const BOOKMARK_SELECT = `
  SELECT b.id, b.user_id, b.job_id, b.created_at,
         j.title, j.description, j.job_type, j.experience_level, j.location_type, j.location_city,
         j.salary_min, j.salary_max, j.is_salary_visible, j.status AS job_status,
         j.company_id, c.name AS company_name, j.category_id, cat.name AS category_name
  FROM bookmarks b
  JOIN jobs j ON j.id = b.job_id
  JOIN companies c ON c.id = j.company_id
  JOIN categories cat ON cat.id = j.category_id`;

export const addBookmark = async (userId, jobId) => {
  await verifyJobExists(jobId);

  const existing = await pool.query(
    'SELECT id FROM bookmarks WHERE user_id = $1 AND job_id = $2',
    [userId, jobId],
  );
  if (existing.rowCount) {
    throw new InvariantError('Job sudah ada di bookmark');
  }

  const id = generateId('bookmark');
  const result = await pool.query(
    'INSERT INTO bookmarks (id, user_id, job_id) VALUES ($1, $2, $3) RETURNING id',
    [id, userId, jobId],
  );
  return result.rows[0].id;
};

export const getBookmarkById = async (id, jobId) => {
  const result = await pool.query(
    `${BOOKMARK_SELECT} WHERE b.id = $1 AND b.job_id = $2`,
    [id, jobId],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Bookmark tidak ditemukan');
  }
  return result.rows[0];
};

export const getBookmarksByUserId = async (userId) => {
  const result = await pool.query(
    `${BOOKMARK_SELECT} WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
    [userId],
  );
  return result.rows;
};

export const deleteBookmark = async (userId, jobId) => {
  const result = await pool.query(
    'DELETE FROM bookmarks WHERE user_id = $1 AND job_id = $2 RETURNING id',
    [userId, jobId],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Bookmark tidak ditemukan');
  }
};
