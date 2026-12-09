export const MAX_ROWS = 2000;

function cell(value) {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows) {
  if (!rows.length) return "";
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const lines = [columns.join(",")];
  for (const row of rows) lines.push(columns.map((key) => cell(row[key])).join(","));
  return lines.join("\n");
}

export function stamp() {
  return new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
}

export function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadTableCsv(table, rows) {
  downloadFile(`${table}-${stamp()}.csv`, toCsv(rows), "text/csv;charset=utf-8");
}

// Reads the table as it is right now, newest first, one page at a time.
export async function fetchTableRows(table) {
  const response = await fetch('/api/admin/export');
  if (!response.ok) throw new Error('Database export is unavailable');
  const dump = await response.json();
  const sqlTable = {
    PlayerProgress: 'player_progress',
    GameRun: 'game_runs',
    PlaySession: 'play_sessions',
    PlayerMessage: 'player_messages',
    AccessLog: 'login_records',
    DataBackup: 'data_backups',
  }[table];
  if (!sqlTable) throw new Error('Unknown export table');
  return (dump.tables?.[sqlTable] ?? []).slice(0, MAX_ROWS);
}