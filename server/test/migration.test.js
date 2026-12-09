import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const migrationUrl = new URL('../migrations/001_initial_schema.sql', import.meta.url);
const migration = await readFile(fileURLToPath(migrationUrl), 'utf8');

test('initial schema is repeatable and relational', () => {
  const statements = migration
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);
  const tableStatements = statements.filter((statement) =>
    statement.startsWith('CREATE TABLE IF NOT EXISTS ')
  );
  const tableNames = tableStatements.map((statement) =>
    statement.match(/^CREATE TABLE IF NOT EXISTS ([a-z_]+)/)?.[1]
  );
  const levelSeed = migration.match(/INSERT IGNORE INTO game_levels[\s\S]*?;/)?.[0] ?? '';

  assert.equal(tableStatements.length, 17);
  assert.equal(new Set(tableNames).size, tableNames.length);
  assert.equal(tableStatements.every((statement) => /PRIMARY KEY/i.test(statement)), true);
  assert.equal(tableStatements.every((statement) => /ENGINE=InnoDB/i.test(statement)), true);
  assert.equal([...levelSeed.matchAll(/\(\d+, '/g)].length, 20);
  assert.match(migration, /FOREIGN KEY \(user_id\) REFERENCES users/);
  assert.match(migration, /FOREIGN KEY \(level_index\) REFERENCES game_levels/);
  assert.match(migration, /INSERT IGNORE INTO roles/);
  assert.doesNotMatch(migration, /DROP TABLE/i);
});
