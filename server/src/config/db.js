import mysql from 'mysql2/promise';
import { env } from './env.js';

/**
 * MySQL connection pool using mysql2/promise.
 * Keeps parameterized query support enabled and reuses connections safely.
 */
export function createPool(overrides = {}) {
  return mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    waitForConnections: true,
    connectionLimit: env.db.connectionLimit,
    queueLimit: 0,
    dateStrings: true,
    namedPlaceholders: false,
    ...overrides,
  });
}

export async function checkDatabaseConnection(pool) {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    return {
      connected: Array.isArray(rows) && rows.length > 0,
      host: env.db.host,
      port: env.db.port,
      database: env.db.database,
    };
  } catch (err) {
    return {
      connected: false,
      host: env.db.host,
      port: env.db.port,
      database: env.db.database,
      error: err.code || err.message || 'Database connection failed',
    };
  }
}
