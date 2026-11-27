import { ClientError } from '../exceptions/index.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({ status: 'failed', message: 'Resource tidak ditemukan' });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ClientError) {
    return res.status(err.statusCode).json({ status: 'failed', message: err.message });
  }

  // JSON body tidak valid
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 'failed', message: 'Body request tidak valid' });
  }

  console.error(err);
  return res.status(500).json({ status: 'error', message: 'Terjadi kegagalan pada server kami' });
};
