import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { NotFoundError } from '../exceptions/index.js';

// Kolom ringkas untuk daftar job (13 kolom). Gaji disembunyikan
// bila is_salary_visible bernilai false.
const JOB_LIST_COLUMNS = `
  j.id, j.company_id, c.name AS company_name, j.category_id, cat.name AS category_name,
  j.title, j.job_type, j.experience_level, j.location_type, j.location_city,
  CASE WHEN j.is_salary_visible THEN j.salary_min END AS salary_min,
  CASE WHEN j.is_salary_visible THEN j.salary_max END AS salary_max,
  j.status`;

// Kolom lengkap untuk detail job.
const JOB_DETAIL_COLUMNS = `
  j.id, j.company_id, c.name AS company_name, j.category_id, cat.name AS category_name,
  j.title, j.description, j.job_type, j.experience_level, j.location_type, j.location_city,
  j.salary_min, j.salary_max, j.is_salary_visible, j.status, j.created_at, j.updated_at`;

const JOB_FROM = `
  FROM jobs j
  JOIN companies c ON c.id = j.company_id
  JOIN categories cat ON cat.id = j.category_id`;

const EDITABLE_FIELDS = [
  'company_id', 'category_id', 'title', 'description', 'job_type', 'experience_level',
  'location_type', 'location_city', 'salary_min', 'salary_max', 'is_salary_visible', 'status',
];

// Nama tabel hanya berasal dari kode internal, bukan dari input user.
const ensureExists = async (table, id, label) => {
  const result = await pool.query(`SELECT id FROM ${table} WHERE id = $1`, [id]);
  if (!result.rowCount) {
    throw new NotFoundError(`${label} tidak ditemukan`);
  }
};

export const verifyJobExists = (id) => ensureExists('jobs', id, 'Job');

export const addJob = async (payload, owner) => {
  await ensureExists('companies', payload.company_id, 'Company');
  await ensureExists('categories', payload.category_id, 'Category');

  const id = generateId('job');
  const result = await pool.query(
    `INSERT INTO jobs (id, company_id, category_id, title, description, job_type, experience_level,
       location_type, location_city, salary_min, salary_max, is_salary_visible, status, owner)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING id`,
    [
      id, payload.company_id, payload.category_id, payload.title, payload.description,
      payload.job_type, payload.experience_level, payload.location_type,
      payload.location_city ?? null, payload.salary_min ?? null, payload.salary_max ?? null,
      payload.is_salary_visible, payload.status, owner,
    ],
  );
  return result.rows[0].id;
};

export const getJobs = async ({ title, companyName } = {}) => {
  const conditions = [];
  const values = [];

  if (title) {
    values.push(`%${title}%`);
    conditions.push(`j.title ILIKE $${values.length}`);
  }
  if (companyName) {
    values.push(`%${companyName}%`);
    conditions.push(`c.name ILIKE $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT ${JOB_LIST_COLUMNS} ${JOB_FROM} ${where} ORDER BY j.created_at DESC`,
    values,
  );
  return result.rows;
};

export const getJobsByCompanyId = async (companyId) => {
  const result = await pool.query(
    `SELECT ${JOB_LIST_COLUMNS} ${JOB_FROM} WHERE j.company_id = $1 ORDER BY j.created_at DESC`,
    [companyId],
  );
  return result.rows;
};

export const getJobsByCategoryId = async (categoryId) => {
  const result = await pool.query(
    `SELECT ${JOB_LIST_COLUMNS} ${JOB_FROM} WHERE j.category_id = $1 ORDER BY j.created_at DESC`,
    [categoryId],
  );
  return result.rows;
};

export const getJobById = async (id) => {
  const result = await pool.query(`SELECT ${JOB_DETAIL_COLUMNS} ${JOB_FROM} WHERE j.id = $1`, [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Job tidak ditemukan');
  }
  return result.rows[0];
};

export const editJobById = async (id, payload) => {
  await verifyJobExists(id);
  if (payload.company_id) await ensureExists('companies', payload.company_id, 'Company');
  if (payload.category_id) await ensureExists('categories', payload.category_id, 'Category');

  const sets = [];
  const values = [id];
  EDITABLE_FIELDS.forEach((field) => {
    if (payload[field] !== undefined) {
      values.push(payload[field]);
      sets.push(`${field} = $${values.length}`);
    }
  });
  sets.push('updated_at = current_timestamp');

  await pool.query(`UPDATE jobs SET ${sets.join(', ')} WHERE id = $1`, values);
};

export const deleteJobById = async (id) => {
  const result = await pool.query('DELETE FROM jobs WHERE id = $1 RETURNING id', [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Gagal menghapus job. Id tidak ditemukan');
  }
};
