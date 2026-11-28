import multer from 'multer';
import { ClientError } from '../exceptions/index.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({ status: 'failed', message: 'Resource tidak ditemukan' });
};

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: 'Ukuran file terlalu besar. Maksimal 5 MB',
  LIMIT_FILE_COUNT: 'Hanya boleh mengunggah satu file',
  LIMIT_UNEXPECTED_FILE: 'File is required pada field "document"',
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ClientError) {
    return res.status(err.statusCode).json({ status: 'failed', message: err.message });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      status: 'failed',
      message: MULTER_MESSAGES[err.code] || err.message,
    });
  }

  // JSON body atau multipart tidak valid
  if (err.type === 'entity.parse.failed' || err.message === 'Multipart: Boundary not found') {
    return res.status(400).json({ status: 'failed', message: 'Body request tidak valid' });
  }

  console.error(err);
  return res.status(500).json({ status: 'error', message: 'Terjadi kegagalan pada server kami' });
};
