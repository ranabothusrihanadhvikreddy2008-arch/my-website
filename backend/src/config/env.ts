import dotenv from 'dotenv';

dotenv.config();

const parseCorsOrigins = (raw?: string): string[] => {
  if (!raw || !raw.trim()) {
    return ['http://localhost:5173', 'http://localhost:3000'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'dev_only_sgbw_jwt_secret_change_me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN)
};

export const assertRequiredEnv = () => {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required.');
  }
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is required in production.');
  }
};
