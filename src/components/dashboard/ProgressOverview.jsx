import { Link } from "react-router-dom";
import { Lock, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { LEVELS } from "@/game/levels";

export default function ProgressOverview({ best = {}, unlocked = 1 }) {
  const cleared = Object.keys(best || {}).length;
  const pct = Math.round((cleared / LEVELS.length) * 100);
  const nextIndex = Math.min(LEVELS.length - 1, Math.max(0, (unlocked || 1) - 1));
  const nextLevel = LEVELS[nextIndex];

  return (
    <section className="relative overflow-hidden rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-6 sm:p-7">
      <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-[#e85d4c]/10 blur-[80px]" />

      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
            Campaign progress
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#3a2a24] sm:text-3xl">
            {cleared} of {LEVELS.length} levels cleared
          </h2>
          <div className="mt-4 max-w-md">
            <div className="h-2 w-full overflow-hidden bg-[#3a2a24]/15">
              <div
                className="h-full bg-gradient-to-r from-[#f2836d] to-[#d9483a] transition-[width] duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#8a7264]">{pct}% of the run complete</p>
          </div>
        </div>

        <Link
          to="/play"
          className="flex h-12 items-center gap-2 bg-gradient-to-b from-[#f2836d] to-[#d9483a] px-5 font-display text-sm font-bold text-[#fff8f2] shadow-[0_14px_34px_-14px_rgba(255,114,72,0.95)] transition hover:brightness-105 active:scale-[0.99]"
        >
          <Play className="size-4" />
          {cleared === 0 ? "Start first level" : `Play level ${nextIndex + 1}`}
        </Link>
      </div>

      <div className="relative mt-6 flex flex-wrap gap-1.5">
        {LEVELS.map((lvl, i) => {
          const done = Boolean(best?.[String(i)]);
          const locked = i >= (unlocked || 1);
          return (
            <div
              key={lvl.name}
              title={`Level ${i + 1} — ${lvl.name}`}
              className={cn(
                "grid size-9 place-items-center border text-xs font-semibold tabular-nums",
                done && "border-[#3f9e6c]/35 bg-[#3f9e6c]/10 text-[#3f9e6c]",
                !done && !locked && "border-[#e85d4c]/45 bg-[#e85d4c]/12 text-[#f2836d]",
                locked && "border-[#3a2a24]/15 bg-[#3a2a24]/[0.02] text-[#9a8271]"
              )}
            >
              {locked ? <Lock className="size-3" /> : i + 1}
            </div>
          );
        })}
      </div>
    </section>
  );
}