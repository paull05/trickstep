import { useState } from "react";
import { Database, Download, Loader2 } from "lucide-react";
import { downloadTableCsv, fetchTableRows } from "@/lib/backupFiles";
import { downloadMysqlDump } from "@/lib/downloadDump";

const TABLES = ["PlayerProgress", "GameRun", "PlaySession", "PlayerMessage"];

export default function LiveExport() {
  const [busy, setBusy] = useState("");

  const exportTable = async (table) => {
    setBusy(table);
    try {
      const rows = await fetchTableRows(table);
      downloadTableCsv(table, rows);
    } finally {
      setBusy("");
    }
  };

  // One .sql file holding every table: the schema first, then the rows as INSERTs.
  const exportDump = async () => {
    setBusy("mysql");
    try {
      await downloadMysqlDump();
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-5">
      {TABLES.map((table) => (
        <button
          key={table}
          type="button"
          onClick={() => exportTable(table)}
          disabled={Boolean(busy)}
          className="flex h-10 items-center gap-2 rounded-xl border border-[#3a2a24]/12 bg-[#f7ecdb] px-3.5 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c] disabled:opacity-60"
        >
          {busy === table ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Download className="size-3.5" />
          )}
          {table} CSV
        </button>
      ))}
      <button
        type="button"
        onClick={exportDump}
        disabled={Boolean(busy)}
        className="flex h-10 items-center gap-2 rounded-xl border border-[#e85d4c] bg-[#e85d4c] px-3.5 text-xs font-semibold text-[#fffaf0] transition-colors hover:bg-[#d9483a] disabled:opacity-60"
      >
        {busy === "mysql" ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Database className="size-3.5" />
        )}
        MySQL dump (.sql)
      </button>
      <span className="text-[11px] text-[#9a8271]">
        Kasalukuyang laman ng table — walang binabago.
      </span>
    </div>
  );
}