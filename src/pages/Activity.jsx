import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ghost, Loader2 } from "lucide-react";
import { fetchMyRuns } from "@/api/runsApi";
import { formatAgo, formatTime } from "@/game/format";
import { usePlayer } from "@/lib/PlayerContext";
import Panel from "@/components/dashboard/Panel";
import ActivityToolbar from "@/components/activity/ActivityToolbar";
import ExportSqlButton from "@/components/admin/ExportSqlButton";

const PAGE = 20;

export default function Activity() {
  const { user } = usePlayer();
  const [level, setLevel] = useState("");
  const [runs, setRuns] = useState([]);
  const [total, setTotal] = useState(0);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    setLoading(true);
    fetchMyRuns({ levelIndex: level, limit: PAGE })
      .then((page) => {
        if (!alive) return;
        setRuns(page?.runs ?? []);
        setCursor(page?.offset + page?.limit < page?.total ? page?.offset + page?.limit : null);
        setHasMore(page?.offset + page?.limit < page?.total);
        setTotal(page?.total ?? 0);
        setLoading(false);
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user, level]);

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const page = await fetchMyRuns({ levelIndex: level, limit: PAGE, offset: cursor });
      setRuns((prev) => [...prev, ...(page?.runs ?? [])]);
      const next = page.offset + page.limit;
      setCursor(next < page.total ? next : null);
      setHasMore(next < page.total);
    } finally {
      setLoadingMore(false);
    }
  };

  // Reporting step of the data flow: the loaded records download as a CSV file.
  const exportCsv = () => {
    const header = ["level", "level_name", "time_seconds", "deaths", "personal_best", "recorded_at"];
    const rows = runs.map((run) => [
      (run.level_index ?? 0) + 1,
      run.level_name || "",
      run.time_seconds ?? 0,
      run.deaths ?? 0,
      run.is_best ? "yes" : "no",
      run.created_date || "",
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `trickstep-runs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9a8271]">
            Activity log
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Every run, in order
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#9a8271]">
            Each clear is stored as a record you can filter and export — a refresh never loses one.
          </p>
        </div>
        <ExportSqlButton />
      </header>

      <Panel
        title="Run history"
        hint={total ? `${total} ${total === 1 ? "record" : "records"}` : undefined}
        bodyClassName="game-scroll max-h-[max(16rem,calc(100dvh-22rem))] overflow-y-auto overscroll-contain"
        action={<ActivityToolbar level={level} onChange={setLevel} onExport={exportCsv} disabled={!runs.length} />}
      >
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="size-7 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
          </div>
        ) : runs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-5 py-16 text-center">
            <Ghost className="size-5 text-[#414c5e]" />
            <p className="text-sm text-[#9a8271]">
              {level === "" ? "No runs recorded yet." : "No runs on this level yet."}
            </p>
            <Link
              to="/play"
              className="mt-1 text-xs font-medium text-[#f2836d] transition-colors hover:text-[#e85d4c]"
            >
              Play your first level
            </Link>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-[#3a2a24]/5">
              {runs.map((run) => (
                <li key={run.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid size-8 shrink-0 place-items-center border border-[#3a2a24]/8 bg-[#3a2a24]/[0.02] font-display text-[11px] font-semibold tabular-nums text-[#9a8271]">
                    {(run.level_index ?? 0) + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-[#3a2a24]">
                        {run.level_name || `Level ${(run.level_index ?? 0) + 1}`}
                      </span>
                      {run.is_best ? (
                        <span className="shrink-0 border border-[#3f9e6c]/40 bg-[#3f9e6c]/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#3f9e6c]">
                          PB
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate text-[11px] text-[#9a8271]">
                      {run.deaths || 0} deaths · {formatAgo(run.created_date)}
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-sm font-semibold tabular-nums text-[#3a2a24]">
                    {formatTime(run.time_seconds)}
                  </span>
                </li>
              ))}
            </ul>

            {hasMore ? (
              <div className="border-t border-[#3a2a24]/5 p-4">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="flex h-10 w-full items-center justify-center gap-2 border border-[#3a2a24]/8 bg-[#3a2a24]/[0.03] text-xs font-semibold text-[#cdbaa1] transition-colors hover:border-[#3a2a24]/15 hover:text-[#e85d4c] disabled:opacity-60"
                >
                  {loadingMore ? <Loader2 className="size-3.5 animate-spin" /> : null}
                  Load more runs
                </button>
              </div>
            ) : null}
          </>
        )}
      </Panel>

      <p className="border-t border-[#3a2a24]/8 pt-4 text-xs leading-relaxed text-[#bda890]">
        Every row above is a <span className="text-[#9a8271]">GameRun</span> record — level, clear
        time, deaths and personal-best flag — readable only by the account that created it.
      </p>
    </div>
  );
}