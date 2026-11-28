import dotenv from 'dotenv';
dotenv.config();

// Enforce strong secrets in production environments
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'artisan-secret-key-2026') {
    console.error('CRITICAL SECURITY ALERT: JWT_SECRET must be explicitly set to a strong secret in production.');
  }
  if (!process.env.IP_HASH_SECRET || process.env.IP_HASH_SECRET === 'artisan-ip-hash-secret-2026') {
    console.error('CRITICAL SECURITY ALERT: IP_HASH_SECRET must be explicitly set to a strong secret in production.');
  }
}

export const config = {
  port: process.env.PORT || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'artisan-secret-key-2026',
  ipHashSecret: process.env.IP_HASH_SECRET || 'artisan-ip-hash-secret-2026',
  nodeEnv: process.env.NODE_ENV || 'development',
  storageDir: process.env.STORAGE_DIR || './storage',
  demoOtp: '483921'
};
