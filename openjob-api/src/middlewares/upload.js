import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { nanoid } from 'nanoid';

export const UPLOAD_DIR = path.resolve('uploads');
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${nanoid(10)}.pdf`),
});

// Hanya menerima MIME type application/pdf. File lain diabaikan
// sehingga controller akan merespons "File is required".
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
    return;
  }
  req.fileValidationError = 'File is required and must be a PDF document (application/pdf)';
  cb(null, false);
};

const uploadDocument = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
}).single('document');

export default uploadDocument;
