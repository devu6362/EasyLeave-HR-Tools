import { env } from './config/env.js';
import { createPool, checkDatabaseConnection } from './config/db.js';
import { createApp } from './app.js';

const pool = createPool();
const app = createApp(pool);

const server = app.listen(env.port, async () => {
  console.log(`EasyLeave HR Tools API listening on http://localhost:${env.port}`);
  if (env.jwt.isUsingDefaultSecret) {
    console.warn('[SECURITY] Using default JWT_SECRET. Set JWT_SECRET in server/.env before deployment.');
  }
  const dbStatus = await checkDatabaseConnection(pool);
  if (dbStatus.connected) {
    console.log(`[DB] Connected to MySQL database "${dbStatus.database}" at ${dbStatus.host}:${dbStatus.port}`);
  } else {
    console.warn(
      `[DB] MySQL not connected (${dbStatus.error}). Start MySQL and configure server/.env for live database endpoints.`
    );
  }
});

// Graceful shutdown
function shutdown() {
  console.log('Shutting down EasyLeave HR Tools API...');
  server.close(async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
