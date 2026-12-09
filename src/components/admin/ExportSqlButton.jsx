import { useState } from "react";
import { Database, Loader2 } from "lucide-react";
import { usePlayer } from "@/lib/PlayerContext";
import { downloadMysqlDump } from "@/lib/downloadDump";
import { cn } from "@/lib/utils";

// Compact admin-only button: one .sql file with the schema and every record.
export default function ExportSqlButton({ className }) {
  const { user } = usePlayer();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user?.role !== "admin") return null;

  const exportSql = async () => {
    setBusy(true);
    setError("");
    try {
      await downloadMysqlDump();
    } catch {
      setError("Hindi natuloy ang export.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={exportSql}
        disabled={busy}
        className={cn(
          "flex h-9 items-center gap-2 rounded-xl bg-[#e85d4c] px-3.5 text-xs font-semibold text-[#fffaf0] transition-colors hover:bg-[#d9483a] disabled:opacity-60",
          className
        )}
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Database className="size-3.5" />}
        Export .sql
      </button>
      {error ? <span className="text-[11px] font-semibold text-[#d9483a]">{error}</span> : null}
    </div>
  );
}