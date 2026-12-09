import { downloadFile, stamp } from "@/lib/backupFiles";

export const DUMP_TABLES = [
  "PlayerProgress",
  "GameRun",
  "PlaySession",
  "PlayerMessage",
  "AccessLog",
  "DataBackup",
];

// Reads every MySQL table and saves an importable .sql dump file.
export async function downloadMysqlDump() {
  const response = await fetch('/api/admin/export/sql');
  if (!response.ok) throw new Error('Database export is unavailable');
  const dump = await response.text();
  downloadFile(`trickstep-dump-${stamp()}.sql`, dump, 'application/sql;charset=utf-8');
  return dump;
}
