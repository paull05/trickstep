import { Database, Download, Loader2, RotateCcw, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { downloadFile, downloadTableCsv, stamp } from "@/lib/backupFiles";

function when(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function BackupRow({ backup, busy, onRestore, onDelete }) {
  const total = backup.tables.reduce((sum, table) => sum + (table.row_count ?? 0), 0);

  const downloadJson = () => {
    downloadFile(
      `backup-${stamp()}.json`,
      JSON.stringify({ label: backup.label, created_date: backup.created_date, tables: backup.tables }, null, 2),
      "application/json"
    );
  };

  return (
    <div className="border-b border-[#3a2a24]/8 p-4 last:border-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Database className="size-3.5 text-[#9a8271]" />
            <p className="truncate font-display text-sm font-bold tracking-tight text-[#3a2a24]">
              {backup.label}
            </p>
            {backup.restored_at ? (
              <span className="rounded-lg border border-[#3f9e6c]/40 bg-[#3f9e6c]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3f9e6c]">
                Na-restore
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-[11px] text-[#9a8271]">
            {when(backup.created_date)} · {total} records sa {backup.tables.length} tables
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadJson}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-[#3a2a24]/12 bg-[#f7ecdb] px-3 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c]"
          >
            <Download className="size-3.5" />
            JSON
          </button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                disabled={Boolean(busy)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-[#3a2a24]/12 bg-[#f7ecdb] px-3 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c] disabled:opacity-60"
              >
                {busy === "restore" ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="size-3.5" />
                )}
                Restore
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Ibalik sa backup na ito?</AlertDialogTitle>
                <AlertDialogDescription>
                  Mapapalitan ang kasalukuyang laman ng GameRun, PlayerProgress at PlayerMessage
                  ng laman noong {when(backup.created_date)}. Gumawa muna ng bagong backup kung
                  hindi ka sigurado.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Kanselahin</AlertDialogCancel>
                <AlertDialogAction onClick={() => onRestore(backup.batch_id)}>
                  Oo, i-restore
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                disabled={Boolean(busy)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-[#d9483a]/25 bg-[#fdece5] px-3 text-xs font-semibold text-[#c24436] transition-colors hover:border-[#d9483a] disabled:opacity-60"
              >
                <Trash2 className="size-3.5" />
                Burahin
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Burahin ang backup?</AlertDialogTitle>
                <AlertDialogDescription>
                  Mawawala ang snapshot na ito. Hindi nito gagalawin ang totoong game data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Kanselahin</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(backup.batch_id)}>
                  Burahin
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {backup.tables.map((table) => (
          <button
            key={table.id}
            type="button"
            onClick={() => downloadTableCsv(table.table_name, table.payload ?? [])}
            title={`I-download ang ${table.table_name} bilang CSV`}
            className="rounded-lg border border-[#e6d4ba] bg-[#fdf3e3] px-2.5 py-1 text-[11px] font-semibold text-[#7d6656] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c]"
          >
            {table.table_name} · {table.row_count ?? 0} CSV
          </button>
        ))}
      </div>
    </div>
  );
}

export default function BackupList({ backups, loading, busy, onRestore, onDelete }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-xs text-[#9a8271]">
        <Loader2 className="size-4 animate-spin" />
        Naglo-load ng backups
      </div>
    );
  }

  if (!backups.length) {
    return (
      <div className="p-10 text-center">
        <p className="font-display text-sm font-bold text-[#3a2a24]">Wala pang backup</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#9a8271]">
          Gumawa ng backup bago mag-demo o bago mag-edit ng game, para may babalikan kung may
          masira.
        </p>
      </div>
    );
  }

  return (
    <div>
      {backups.map((backup) => (
        <BackupRow
          key={backup.batch_id}
          backup={backup}
          busy={busy}
          onRestore={onRestore}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}