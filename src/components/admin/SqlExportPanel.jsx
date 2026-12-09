import { useEffect, useState } from "react";
import { Database, Download, Loader2 } from "lucide-react";
import { fetchAdminCounts } from "@/api/adminApi";
import Panel from "@/components/dashboard/Panel";
import { DUMP_TABLES, downloadMysqlDump } from "@/lib/downloadDump";

const LABELS = {
  PlayerProgress: "Players",
  GameRun: "Runs",
  PlaySession: "Sessions",
  PlayerMessage: "Messages",
  AccessLog: "Access log",
  DataBackup: "Backups",
};

export default function SqlExportPanel() {
  const [counts, setCounts] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetchAdminCounts()
      .then((values) => {
        if (!alive) return;
        const tableNames = {
          PlayerProgress: 'player_progress',
          GameRun: 'game_runs',
          PlaySession: 'play_sessions',
          PlayerMessage: 'player_messages',
          AccessLog: 'login_records',
          DataBackup: 'data_backups',
        };
        setCounts(Object.fromEntries(DUMP_TABLES.map((table) => [table, values[tableNames[table]] ?? 0])));
      })
      .catch(() => {
        if (alive) setCounts({});
      });
    return () => {
      alive = false;
    };
  }, []);

  const exportSql = async () => {
    setBusy(true);
    setError("");
    try {
      await downloadMysqlDump();
    } catch {
      setError("Hindi natuloy ang export. Subukan ulit.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Export database"
      icon={Database}
      hint="MySQL"
      bodyClassName="space-y-3 p-4"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {DUMP_TABLES.map((table) => (
          <div
            key={table}
            className="rounded-xl border border-[#3a2a24]/10 bg-[#f7ecdb] px-3 py-2"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9a8271]">
              {LABELS[table]}
            </div>
            <div className="mt-0.5 font-display text-lg font-semibold tabular-nums text-[#3a2a24]">
              {counts ? counts[table] ?? 0 : "—"}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={exportSql}
          disabled={busy}
          className="flex h-10 items-center gap-2 rounded-xl bg-[#e85d4c] px-4 text-xs font-semibold text-[#fffaf0] transition-colors hover:bg-[#d9483a] disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
          Export .sql
        </button>
        <span className="text-[11px] leading-relaxed text-[#9a8271]">
          Isang importable <span className="font-mono">.sql</span> dump ng buong MySQL database (schema + records).
        </span>
      </div>

      {error ? <p className="text-[11px] font-semibold text-[#d9483a]">{error}</p> : null}
    </Panel>
  );
}