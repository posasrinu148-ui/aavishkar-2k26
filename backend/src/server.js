import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';
import { ensureStorageDirectories, PUBLIC_UPLOADS_DIR } from './services/storageService.js';
import { errorHandler } from './middleware/errorHandler.js';
import { securityHeaders } from './middleware/securityHeaders.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import verifyRoutes from './routes/verifyRoutes.js';
import artisanRoutes from './routes/artisanRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security: Disable Express fingerprint header
app.disable('x-powered-by');

// Trust reverse proxy for correct client IP detection behind cloud proxies
app.set('trust proxy', 1);

// Ensure private and upload directories exist
ensureStorageDirectories();

// Apply defensive HTTP security headers
app.use(securityHeaders());

// Hardened CORS configuration
const isAllowedOrigin = (origin) => {
  if (!origin) return true; // non-browser or same-origin requests
  if (process.env.NODE_ENV !== 'production') return true;

  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname;
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.endsWith('.railway.app') ||
      hostname.endsWith('.up.railway.app')
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
};

app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  credentials: true
}));

// Body parser with size bounds preventing DoS memory exhaustion
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Serve public evidence uploads only (photos & videos)
// NOTE: Private identity documents in storage/private-identity/ are NEVER served statically!
app.use('/uploads/evidence', express.static(PUBLIC_UPLOADS_DIR));

// Healthcheck
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Artisan Product Authentication Registry API'
  });
});

// Mount domain routes
app.use('/api/auth', authRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/artisan', artisanRoutes);
app.use('/api/admin', adminRoutes);

// Serve frontend in production if dist exists
const frontendDist = path.resolve(__dirname, '../../dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Centralized error handler
app.use(errorHandler);

// Start server if executed directly as main script
const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMainModule && process.env.NODE_ENV !== 'test') {
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`Artisan Authentication Registry API Server running`);
    console.log(`Port: ${config.port}`);
    console.log(`Health: http://localhost:${config.port}/api/health`);
    console.log(`Public Verification: http://localhost:${config.port}/api/verify/:code`);
    console.log(`====================================================`);
  });
}

export default app;
