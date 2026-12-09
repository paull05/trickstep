import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from '../db/pool.js';

const migrations = [
  ['001_initial_schema', new URL('../migrations/001_initial_schema.sql', import.meta.url)],
  ['002_google_identity', new URL('../migrations/002_google_identity.sql', import.meta.url)],
  ['003_player_skins', new URL('../migrations/003_player_skins.sql', import.meta.url)],
  ['004_data_backups', new URL('../migrations/004_data_backups.sql', import.meta.url)],
  ['005_security_views_and_resets', new URL('../migrations/005_security_views_and_resets.sql', import.meta.url)],
  ['006_avatar_mediumtext', new URL('../migrations/006_avatar_mediumtext.sql', import.meta.url)],
  ['007_mfa_totp_and_sessions', new URL('../migrations/007_mfa_totp_and_sessions.sql', import.meta.url)],
];

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      migration_name VARCHAR(120) NOT NULL PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  for (const [migrationName, migrationUrl] of migrations) {
    const [existing] = await pool.execute(
      'SELECT migration_name FROM schema_migrations WHERE migration_name = ?',
      [migrationName],
    );

    if (existing.length) {
      console.info(`Migration already applied: ${migrationName}`);
      continue;
    }

    const sql = await readFile(fileURLToPath(migrationUrl), 'utf8');
    const statements = sql
      .split(/;\s*(?:\r?\n|$)/)
      .map((statement) => statement.trim())
      .filter(Boolean);

    for (const statement of statements) {
      await pool.query(statement);
    }

    await pool.execute(
      'INSERT INTO schema_migrations (migration_name) VALUES (?)',
      [migrationName],
    );
    console.info(`Applied migration: ${migrationName}`);
  }
} catch (error) {
  console.error('Database migration failed:', error.code || 'unknown error');
  process.exitCode = 1;
} finally {
  await pool.end();
}
