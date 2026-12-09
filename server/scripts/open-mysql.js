import { spawnSync } from 'node:child_process';
import { config } from '../config.js';

const { user, password, database } = config.database;

console.info(`Opening MySQL shell for database "${database}" (container: trickstep-mysql)...`);
console.info('Tip: type "SHOW TABLES;" or "SELECT * FROM vw_global_leaderboard;" then press Enter.\n');

const args = [
  'exec',
  '-it',
  'trickstep-mysql',
  'mysql',
  '-h',
  '127.0.0.1',
  '-u',
  user,
  `-p${password}`,
  database,
];

const result = spawnSync('docker', args, { stdio: 'inherit' });
if (result.error) {
  console.error('Could not launch Docker MySQL shell:', result.error.message);
  process.exitCode = 1;
} else {
  process.exitCode = result.status ?? 0;
}
