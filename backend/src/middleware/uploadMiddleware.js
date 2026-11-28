import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { PRIVATE_IDENTITY_DIR, PUBLIC_UPLOADS_DIR } from '../services/storageService.js';

// Allowed MIME types and extensions mapping
const IDENTITY_ALLOWED_MIMES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf']
};

const EVIDENCE_ALLOWED_MIMES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4']
};

// Storage for sensitive identity documents (outside public web root)
const privateIdentityStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PRIVATE_IDENTITY_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueId = crypto.randomUUID();
    cb(null, `identity-${uniqueId}${ext}`);
  }
});

// Storage for public craft photos & process videos
const publicEvidenceStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PUBLIC_UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueId = crypto.randomUUID();
    cb(null, `evidence-${uniqueId}${ext}`);
  }
});

// File filter enforcing both extension and MIME type validation
const createFilter = (allowedMap) => (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  const validExtensions = allowedMap[mime];
  if (validExtensions && validExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type rejected: extension "${ext}" with MIME "${mime}" is not permitted.`));
  }
};

export const uploadPrivateIdentity = multer({
  storage: privateIdentityStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit for identity documents
  fileFilter: createFilter(IDENTITY_ALLOWED_MIMES)
});

export const uploadPublicEvidence = multer({
  storage: publicEvidenceStorage,
  limits: { fileSize: 30 * 1024 * 1024 }, // 30 MB limit for craft photos and process videos
  fileFilter: createFilter(EVIDENCE_ALLOWED_MIMES)
});
