import 'dotenv/config';
import crypto from 'node:crypto';

const isProduction =
  process.env.NODE_ENV === 'production' || process.argv.includes('--production');

let jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  if (isProduction) {
    throw new Error('JWT_SECRET wajib diisi saat NODE_ENV=production');
  }

  // Hanya untuk pengembangan: sesi login hilang setiap server dimulai ulang.
  jwtSecret = crypto.randomBytes(32).toString('hex');
  console.warn('[config] JWT_SECRET belum diisi, memakai kunci acak sementara.');
}

export const config = {
  isProduction,
  port: Number(process.env.PORT || 3001),
  databaseUrl:
    process.env.DATABASE_URL || 'postgres://s3kita:s3kita@localhost:5432/s3kita',
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  // RT/RW tempat aplikasi dipakai (dipakai untuk membuat PIN warga).
  defaultRt: process.env.DEFAULT_RT || '05',
  defaultRw: process.env.DEFAULT_RW || '03',
};
