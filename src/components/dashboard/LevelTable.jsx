import { Lock } from "lucide-react";
import { LEVELS } from "@/game/levels";
import { formatTime } from "@/game/format";
import Panel from "./Panel";

export default function LevelTable({ best, unlocked, action }) {
  return (
    <Panel title="Level breakdown" hint="Best run" action={action}>
      <ul className="divide-y divide-[#3a2a24]/5">
        {LEVELS.map((lvl, i) => {
          const b = best?.[String(i)];
          const locked = i >= (unlocked || 1);
          return (
            <li
              key={lvl.name}
              className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[#3a2a24]/[0.02]"
            >
              <span className="w-5 text-xs tabular-nums text-[#9a8271]">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-[#3a2a24]">{lvl.name}</div>
                <div className="truncate text-[11px] text-[#7d6656]">{lvl.mechanic}</div>
              </div>
              {b ? (
                <div className="text-right">
                  <div className="text-sm font-semibold tabular-nums text-[#3a2a24]">
                    {formatTime(b.time)}
                  </div>
                  <div className="text-[11px] tabular-nums text-[#8a7264]">{b.deaths} deaths</div>
                </div>
              ) : locked ? (
                <span className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#9a8271]">
                  <Lock className="size-3" />
                  Locked
                </span>
              ) : (
                <span className="text-[11px] uppercase tracking-wider text-[#9a8271]">
                  Uncleared
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}