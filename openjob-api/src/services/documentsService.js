import fs from 'node:fs/promises';
import path from 'node:path';
import pool from '../config/db.js';
import generateId from '../utils/id.js';
import { AuthorizationError, NotFoundError } from '../exceptions/index.js';
import { UPLOAD_DIR } from '../middlewares/upload.js';

const DOCUMENT_COLUMNS = 'id, user_id, filename, original_name, mime_type, size, created_at';

export const addDocument = async (userId, { filename, originalname, mimetype, size }) => {
  const id = generateId('document');
  const result = await pool.query(
    `INSERT INTO documents (id, user_id, filename, original_name, mime_type, size)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${DOCUMENT_COLUMNS}`,
    [id, userId, filename, originalname, mimetype, size],
  );
  return result.rows[0];
};

export const getDocuments = async () => {
  const result = await pool.query(`SELECT ${DOCUMENT_COLUMNS} FROM documents ORDER BY created_at DESC`);
  return result.rows;
};

export const getDocumentById = async (id) => {
  const result = await pool.query(`SELECT ${DOCUMENT_COLUMNS} FROM documents WHERE id = $1`, [id]);
  if (!result.rowCount) {
    throw new NotFoundError('Dokumen tidak ditemukan');
  }
  return result.rows[0];
};

export const getDocumentFilePath = (filename) => path.join(UPLOAD_DIR, path.basename(filename));

export const deleteDocumentById = async (id, userId) => {
  const document = await getDocumentById(id);
  if (document.user_id !== userId) {
    throw new AuthorizationError('Anda tidak berhak menghapus dokumen ini');
  }

  await pool.query('DELETE FROM documents WHERE id = $1', [id]);
  await fs.rm(getDocumentFilePath(document.filename), { force: true });
};
