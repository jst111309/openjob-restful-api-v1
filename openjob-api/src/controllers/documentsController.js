import fs from 'node:fs/promises';
import * as documentsService from '../services/documentsService.js';
import { InvariantError, NotFoundError } from '../exceptions/index.js';

// Memastikan isi file benar-benar PDF (diawali signature "%PDF").
const isRealPdf = async (filePath) => {
  const handle = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(4);
    await handle.read(buffer, 0, 4, 0);
    return buffer.toString() === '%PDF';
  } finally {
    await handle.close();
  }
};

export const postDocument = async (req, res) => {
  if (!req.file) {
    throw new InvariantError(req.fileValidationError || 'File is required. Please upload a PDF document');
  }

  if (!(await isRealPdf(req.file.path))) {
    await fs.rm(req.file.path, { force: true });
    throw new InvariantError('File is required to be a valid PDF document');
  }

  const document = await documentsService.addDocument(req.user.id, req.file);
  res.status(201).json({
    status: 'success',
    message: 'Dokumen berhasil diunggah',
    data: {
      documentId: document.id,
      filename: document.filename,
      originalName: document.original_name,
      size: document.size,
    },
  });
};

export const getDocuments = async (req, res) => {
  const documents = await documentsService.getDocuments();
  res.json({ status: 'success', data: { documents } });
};

export const getDocumentById = async (req, res) => {
  const document = await documentsService.getDocumentById(req.params.id);
  const filePath = documentsService.getDocumentFilePath(document.filename);

  try {
    await fs.access(filePath);
  } catch {
    throw new NotFoundError('Berkas dokumen tidak ditemukan');
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `inline; filename*=UTF-8''${encodeURIComponent(document.original_name)}`,
  );
  res.sendFile(filePath);
};

export const deleteDocumentById = async (req, res) => {
  await documentsService.deleteDocumentById(req.params.id, req.user.id);
  res.json({ status: 'success', message: 'Dokumen berhasil dihapus' });
};
