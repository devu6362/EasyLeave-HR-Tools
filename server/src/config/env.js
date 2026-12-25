import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized environment configuration for the EasyLeave HR Tools backend.
 * Reads values from process.env with safe local development defaults.
 */
export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'easyleave_hr',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-in-env',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    isUsingDefaultSecret: !process.env.JWT_SECRET,
  },
};
