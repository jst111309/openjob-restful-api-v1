import pool from '../config/db.js';
import { InvariantError } from '../exceptions/index.js';

export const addRefreshToken = async (token) => {
  await pool.query('INSERT INTO authentications (token) VALUES ($1)', [token]);
};

export const verifyRefreshTokenExists = async (token) => {
  const result = await pool.query('SELECT token FROM authentications WHERE token = $1', [token]);
  if (!result.rowCount) {
    throw new InvariantError('Refresh token tidak valid');
  }
};

export const deleteRefreshToken = async (token) => {
  await pool.query('DELETE FROM authentications WHERE token = $1', [token]);
};
