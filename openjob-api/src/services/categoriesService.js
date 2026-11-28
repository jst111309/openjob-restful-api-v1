import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { NotFoundError } from '../exceptions/index.js';

export const addCategory = async ({ name }) => {
  const id = generateId('category');
  const result = await pool.query(
    'INSERT INTO categories (id, name) VALUES ($1, $2) RETURNING id',
    [id, name],
  );
  return result.rows[0].id;
};

export const getCategories = async () => {
  const result = await pool.query(
    'SELECT id, name, created_at, updated_at FROM categories ORDER BY created_at',
  );
  return result.rows;
};

export const getCategoryById = async (id) => {
  const result = await pool.query(
    'SELECT id, name, created_at, updated_at FROM categories WHERE id = $1',
    [id],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Category tidak ditemukan');
  }
  return result.rows[0];
};

export const editCategoryById = async (id, { name }) => {
  const result = await pool.query(
    `UPDATE categories SET name = COALESCE($2, name), updated_at = current_timestamp
     WHERE id = $1 RETURNING id`,
    [id, name ?? null],
  );
  if (!result.rowCount) {
    throw new NotFoundError('Gagal memperbarui category. Id tidak ditemukan');
  }
};

export const deleteCategoryById = async (id) => {
  const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Gagal menghapus category. Id tidak ditemukan');
  }
};
