import { formatAgo, formatTime } from "@/game/format";

export default function RecentActivity({ runs }) {
  if (!runs.length) {
    return (
      <div className="flex min-h-[140px] items-center justify-center px-5 py-8 text-center text-xs text-[#7d6656]">
        No runs logged yet.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[#3a2a24]/5">
      {runs.map((run) => (
        <li key={run.id} className="flex items-center gap-3 px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-[#3a2a24]">
              {run.player_name || "Player"}
            </div>
            <div className="truncate text-[11px] text-[#7d6656]">
              {run.level_name || `Level ${(run.level_index || 0) + 1}`}
              {run.is_best ? " · personal best" : ""}
            </div>
          </div>
          <span className="shrink-0 text-xs tabular-nums text-[#7d6656]">
            {(run.deaths || 0) === 0 ? "clean" : `${run.deaths} deaths`}
          </span>
          <span className="w-20 shrink-0 text-right font-display text-sm font-semibold tabular-nums text-[#7d6656]">
            {formatTime(run.time_seconds)}
          </span>
          <span className="hidden w-16 shrink-0 text-right text-[11px] text-[#9a8271] sm:block">
            {formatAgo(run.created_date)}
          </span>
        </li>
      ))}
    </ul>
  );
}