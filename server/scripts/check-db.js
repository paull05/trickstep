import { pool } from '../db/pool.js';

try {
  const [rows] = await pool.query('SELECT VERSION() AS version, DATABASE() AS databaseName');
  console.info(`Connected to MySQL ${rows[0].version}, database ${rows[0].databaseName}`);
} catch (error) {
  console.error('MySQL connection failed:', error.code || 'unknown error');
  process.exitCode = 1;
} finally {
  await pool.end();
}
