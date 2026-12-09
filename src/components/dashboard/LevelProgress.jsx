import { Sparkles, Star } from "lucide-react";
import { levelFromXp } from "@/lib/leveling";
import { tierFor } from "@/lib/rank";

// Player level comes from XP; the tier still follows how much of the campaign
// the player has actually cleared.
export default function LevelProgress({ xp = 0, cleared = 0, stars = 0 }) {
  const { level, into, need, pct } = levelFromXp(xp);
  const tier = tierFor(cleared);

  return (
    <section className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] font-display text-lg font-bold text-[#fff8f2] shadow-[0_10px_22px_-14px_rgba(217,72,58,0.9)]">
            {level}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7264]">
              Player level
            </p>
            <p className="font-display text-lg font-bold leading-tight tracking-tight">
              Level {level}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="rounded-lg border px-2 py-1 text-[10px] font-bold uppercase tracking-wider"
            style={{ color: tier.tone, borderColor: `${tier.tone}55`, background: `${tier.tone}14` }}
          >
            {tier.label}
          </span>
          <span className="flex items-center gap-1 rounded-lg border border-[#e8c56b] bg-[#fdf1d6] px-2 py-1 text-[10px] font-bold tabular-nums text-[#c98a1e]">
            <Star className="size-3 fill-[#c98a1e]" />
            {stars}
          </span>
        </div>
      </div>

      <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-[#3a2a24]/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#f2c96d] to-[#e85d4c] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#8a7264]">
        <Sparkles className="size-3 text-[#e85d4c]" />
        {need > 0 ? (
          <>
            <span className="tabular-nums">
              {into} / {need} XP
            </span>
            <span className="text-[#c9b39a]">·</span>
            {need - into} XP to level {level + 1}
          </>
        ) : (
          <span>Max level reached</span>
        )}
      </p>
    </section>
  );
}