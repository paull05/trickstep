import { Trophy } from "lucide-react";
import { formatTime } from "@/game/format";
import Panel from "./Panel";

const medals = ["#c98a1e", "#cdd7e3", "#c98a58"];

export default function Leaderboard({ runs }) {
  return (
    <Panel title="Fastest runs" icon={Trophy} className="h-full">
      {runs.length === 0 ? (
        <div className="flex h-full min-h-[200px] items-center justify-center px-5 py-10 text-center text-xs text-[#7d6656]">
          The board is empty. Claim the first slot.
        </div>
      ) : (
        <ul className="divide-y divide-[#3a2a24]/5">
          {runs.map((run, i) => (
            <li key={run.id} className="flex items-center gap-3 px-5 py-3">
              <span
                className="font-display text-sm font-semibold tabular-nums"
                style={{ color: medals[i] || "#bda890" }}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-[#3a2a24]">
                  {run.player_name || "Anonymous"}
                </div>
                <div className="truncate text-[11px] text-[#7d6656]">
                  {run.level_name || `Level ${(run.level_index ?? 0) + 1}`}
                </div>
              </div>
              <span className="font-display text-sm font-semibold tabular-nums text-[#3a2a24]">
                {formatTime(run.time_seconds)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}