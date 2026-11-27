import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { NotFoundError } from '../exceptions/index.js';

const COMPANY_COLUMNS = 'id, name, location, description, created_at, updated_at';

export const addCompany = async ({ name, location, description = null }, owner) => {
  const id = generateId('company');
  const result = await pool.query(
    'INSERT INTO companies (id, name, location, description, owner) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [id, name, location, description, owner],
  );
  return result.rows[0].id;
};

export const getCompanies = async () => {
  const result = await pool.query(`SELECT ${COMPANY_COLUMNS} FROM companies ORDER BY created_at`);
  return result.rows;
};

export const getCompanyById = async (id) => {
  const result = await pool.query(`SELECT ${COMPANY_COLUMNS} FROM companies WHERE id = $1`, [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Company tidak ditemukan');
  }
  return result.rows[0];
};

export const editCompanyById = async (id, { name, location, description }) => {
  const result = await pool.query(
    `UPDATE companies SET
       name = COALESCE($2, name),
       location = COALESCE($3, location),
       description = COALESCE($4, description),
       updated_at = current_timestamp
     WHERE id = $1 RETURNING id`,
    [id, name ?? null, location ?? null, description ?? null],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Gagal memperbarui company. Id tidak ditemukan');
  }
};

export const deleteCompanyById = async (id) => {
  const result = await pool.query('DELETE FROM companies WHERE id = $1 RETURNING id', [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Gagal menghapus company. Id tidak ditemukan');
  }
};
