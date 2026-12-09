import { Ghost } from "lucide-react";
import { formatTime, formatAgo } from "@/game/format";
import Panel from "./Panel";

export default function RecentRuns({ runs }) {
  return (
    <Panel title="Recent runs" hint={`Last ${runs.length}`}>
      {runs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-12 text-center">
          <Ghost className="size-5 text-[#6e7a8c]" />
          <p className="text-xs text-[#7d6656]">No clears recorded yet.</p>
        </div>
      ) : (
        <ul className="divide-y divide-[#3a2a24]/5">
          {runs.map((run) => (
            <li key={run.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-[#3a2a24]">
                    {run.level_name || `Level ${(run.level_index ?? 0) + 1}`}
                  </span>
                  {run.is_best && (
                    <span className="rounded-md border border-[#3f9e6c]/40 bg-[#3f9e6c]/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#3f9e6c]">
                      PB
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[#7d6656]">
                  {run.deaths} deaths · {formatAgo(run.created_date)}
                </div>
              </div>
              <div className="font-display text-sm font-semibold tabular-nums text-[#3a2a24]">
                {formatTime(run.time_seconds)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}