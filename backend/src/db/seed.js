import { initializeDatabase, pool } from '../config/db.js';

try {
  await initializeDatabase();
  console.log('Database schema is ready. No demo accounts were created.');
} catch (error) {
  console.error('Database initialization failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
