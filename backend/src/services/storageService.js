import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Root storage directory outside public web root
export const STORAGE_ROOT = path.resolve(__dirname, '../../storage');
export const PRIVATE_IDENTITY_DIR = path.join(STORAGE_ROOT, 'private-identity');
export const PUBLIC_UPLOADS_DIR = path.join(STORAGE_ROOT, 'uploads');

// Ensure directories exist on startup
export function ensureStorageDirectories() {
  if (!fs.existsSync(PRIVATE_IDENTITY_DIR)) {
    fs.mkdirSync(PRIVATE_IDENTITY_DIR, { recursive: true });
  }
  if (!fs.existsSync(PUBLIC_UPLOADS_DIR)) {
    fs.mkdirSync(PUBLIC_UPLOADS_DIR, { recursive: true });
  }
}

export function getPrivateFilePath(filename) {
  const safeFilename = path.basename(filename);
  return path.join(PRIVATE_IDENTITY_DIR, safeFilename);
}
