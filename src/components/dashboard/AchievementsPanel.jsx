import { Check, Coins, Lock, Trophy } from "lucide-react";
import { ACHIEVEMENTS } from "@/game/achievements";
import { cn } from "@/lib/utils";
import Panel from "./Panel";

export default function AchievementsPanel({ owned = [] }) {
  const have = new Set(owned || []);
  const earned = ACHIEVEMENTS.filter((item) => have.has(item.id)).length;

  return (
    <Panel
      title="Achievements"
      icon={Trophy}
      hint={`${earned}/${ACHIEVEMENTS.length}`}
      bodyClassName="p-4"
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {ACHIEVEMENTS.map((item) => {
          const done = have.has(item.id);
          return (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-2.5 rounded-xl border px-3 py-2.5",
                done
                  ? "border-[#3f9e6c]/35 bg-[#3f9e6c]/8"
                  : "border-[#3a2a24]/10 bg-[#3a2a24]/[0.02]"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg",
                  done ? "bg-[#3f9e6c] text-[#fffaf0]" : "bg-[#3a2a24]/10 text-[#9a8271]"
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : <Lock className="size-3" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold tracking-tight text-[#3a2a24]">
                  {item.label}
                </p>
                <p className="text-[11px] leading-snug text-[#9a8271]">{item.detail}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold tabular-nums text-[#c98a1e]">
                <Coins className="size-3" />
                {item.coins}
              </span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}