import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw, ShieldCheck, Table2 } from "lucide-react";
import { fetchAdminTableRows, fetchAdminTables } from "@/api/adminApi";
import { cn } from "@/lib/utils";
import AdminGate from "@/components/admin/AdminGate";
import Panel from "@/components/dashboard/Panel";
import ExportSqlButton from "@/components/admin/ExportSqlButton";

export default function AdminDatabase() {
  const [tables, setTables] = useState([]);
  const [selected, setSelected] = useState("users");
  const [result, setResult] = useState({ columns: [], rows: [] });
  const [loadingList, setLoadingList] = useState(true);
  const [loadingRows, setLoadingRows] = useState(false);

  const loadTables = useCallback(async () => {
    setLoadingList(true);
    try {
      const list = await fetchAdminTables();
      setTables(list || []);
    } finally {
      setLoadingList(false);
    }
  }, []);

  const loadRows = useCallback(async (name) => {
    setLoadingRows(true);
    try {
      const data = await fetchAdminTableRows(name);
      setResult({ columns: data?.columns || [], rows: data?.rows || [] });
    } catch {
      setResult({ columns: [], rows: [] });
    } finally {
      setLoadingRows(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  useEffect(() => {
    if (selected) loadRows(selected);
  }, [selected, loadRows]);

  return (
    <AdminGate>
      <div className="space-y-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
              <ShieldCheck className="size-3.5 text-[#e85d4c]" />
              Admin · MySQL explorer
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Live database tables
            </h1>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#8a7264]">
              Direct live query of the MySQL database (<span className="font-mono">trickstep</span>{" "}
              at <span className="font-mono">127.0.0.1:3307</span>). Sensitive password and session
              hashes are redacted in this view.
            </p>
          </div>
          <ExportSqlButton />
        </header>

        <Panel
          title="Tables & SQL views"
          icon={Database}
          hint={loadingList ? "Loading…" : `${tables.length} objects`}
          action={
            <button
              type="button"
              onClick={() => { loadTables(); loadRows(selected); }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#3a2a24]/15 bg-[#fffaf0] px-2.5 text-xs font-semibold text-[#3a2a24] hover:border-[#e85d4c] hover:text-[#e85d4c]"
            >
              <RefreshCw className={cn("size-3", (loadingList || loadingRows) && "animate-spin")} />
              Refresh
            </button>
          }
          bodyClassName="p-4"
        >
          <div className="flex flex-wrap gap-1.5">
            {tables.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setSelected(t.name)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] transition-colors",
                  selected === t.name
                    ? "border-[#e85d4c] bg-[#e85d4c]/12 font-bold text-[#c24436]"
                    : "border-[#e6d4ba] bg-[#fdf3e3] text-[#4a372f] hover:border-[#e85d4c]/50"
                )}
              >
                <span>{t.name}</span>
                <span className="rounded bg-[#3a2a24]/10 px-1.5 py-0.5 text-[10px] tabular-nums">
                  {t.count}
                </span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel
          title={selected}
          icon={Table2}
          hint={loadingRows ? "Querying…" : `${result.rows.length} rows shown (max 50)`}
        >
          {loadingRows ? (
            <div className="flex min-h-[160px] items-center justify-center">
              <div className="size-6 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
            </div>
          ) : !result.rows.length ? (
            <p className="px-4 py-10 text-center text-xs text-[#7d6656]">
              This table currently has 0 rows.
            </p>
          ) : (
            <div className="game-scroll max-h-[max(16rem,calc(100dvh-24rem))] overflow-auto overscroll-contain">
              <table className="w-full border-collapse text-left font-mono text-[11px]">
                <thead className="sticky top-0 z-10 bg-[#fdf3e3] shadow-[0_1px_0_0_#e6d4ba]">
                  <tr className="text-[10px] uppercase tracking-wider text-[#7d6656]">
                    {result.columns.map((col) => (
                      <th key={col} className="whitespace-nowrap px-3 py-2 font-bold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#3a2a24]/5">
                  {result.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#fdf3e3]/60">
                      {result.columns.map((col) => {
                        const val = row[col];
                        const text =
                          val === null || val === undefined
                            ? "NULL"
                            : typeof val === "object"
                              ? JSON.stringify(val)
                              : String(val);
                        return (
                          <td
                            key={col}
                            className="max-w-[260px] truncate whitespace-nowrap px-3 py-2 text-[#3a2a24]"
                            title={text}
                          >
                            {text}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </AdminGate>
  );
}
