import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Database,
  Flag,
  Home as HomeIcon,
  Lock,
  Play,
  Skull,
  Sparkles,
  Star,
  WifiOff,
} from "lucide-react";
import { LEVELS } from "@/game/levels";
import { formatTime } from "@/game/format";
import { starsForClear, totalStars } from "@/lib/leveling";
import { cn } from "@/lib/utils";
import { fetchLevelCatalog } from "@/api/gameApi";

const CHAPTERS = [
  { id: "all", label: "All 20", range: [0, 19] },
  { id: "act1", label: "Act I · Warmup", range: [0, 4] },
  { id: "act2", label: "Act II · Deception", range: [5, 9] },
  { id: "act3", label: "Act III · Gauntlet", range: [10, 14] },
  { id: "act4", label: "Act IV · Trickstep", range: [15, 19] },
];

function StageSceneBanner({ theme, open, isNext }) {
  const skyTop = theme?.skyTop || "#9fd6ea";
  const skyBot = theme?.skyBot || "#e7f4c8";
  const hill = theme?.hillMid || "#5ea36f";
  const plat = theme?.plat || "#c9844a";
  const platTop = theme?.platTop || "#e8c56b";
  const sun = theme?.sun || "#ffe08a";

  return (
    <div
      className={cn(
        "relative h-14 w-full overflow-hidden border-b border-[#3a2a24]/10",
        !open && "grayscale-[65%] opacity-75"
      )}
      style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 100%)` }}
    >
      <span
        className="absolute right-4 top-2.5 size-5 rounded-full opacity-90 shadow-sm"
        style={{ background: sun }}
      />
      <svg
        viewBox="0 0 240 44"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-2 h-8 w-full opacity-80"
        aria-hidden="true"
      >
        <path
          d="M0 44 L0 26 Q45 8 96 24 T192 20 T240 28 L240 44 Z"
          fill={hill}
        />
      </svg>
      <div
        className="absolute inset-x-0 bottom-0 h-2.5 border-t-2"
        style={{ background: plat, borderColor: platTop }}
      />
      {isNext && open ? (
        <span className="absolute inset-0 bg-gradient-to-r from-[#e85d4c]/15 via-transparent to-[#e85d4c]/10" />
      ) : null}
    </div>
  );
}

function StageCard({ level, index, open, isNext, best, compact, onPick }) {
  const stars = best ? starsForClear(best.deaths ?? 0) : 0;

  return (
    <button
      type="button"
      disabled={!open}
      onClick={() => open && onPick(index)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-150",
        compact ? "min-h-[122px]" : "min-h-[158px]",
        open
          ? "border-[#dcc6a8] bg-[#fdf7ec] shadow-[0_8px_18px_-14px_rgba(80,50,30,0.45)] hover:-translate-y-1 hover:border-[#e85d4c] hover:shadow-[0_18px_32px_-16px_rgba(217,72,58,0.55)]"
          : "cursor-not-allowed border-[#e6d4ba]/80 bg-[#f3e7d5]/80",
        open && isNext && "border-[#e85d4c] ring-2 ring-[#e85d4c]/25"
      )}
    >
      <StageSceneBanner theme={level.theme} open={open} isNext={isNext} />

      <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
        <span
          className={cn(
            "rounded-lg px-2 py-0.5 font-mono text-[10px] font-extrabold tracking-[0.08em] shadow-sm backdrop-blur-sm",
            open
              ? "bg-[#3a2a24]/85 text-[#fffaf0]"
              : "bg-[#6d594d]/75 text-[#efe0c8]"
          )}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="absolute right-2.5 top-2.5">
        {best ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#2f7d55] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#fffaf0] shadow-sm">
            <Check className="size-2.5" strokeWidth={3} />
            Clear
          </span>
        ) : open && isNext ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#e85d4c] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#fff8f2] shadow-sm">
            <Sparkles className="size-2.5" />
            Next
          </span>
        ) : !open ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#3a2a24]/70 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#efe0c8]">
            <Lock className="size-2.5" />
            Locked
          </span>
        ) : null}
      </div>

      <div className={cn("flex flex-1 flex-col", compact ? "p-2.5" : "p-3.5")}>
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "font-display font-bold leading-tight tracking-tight",
              compact ? "text-[13px]" : "text-[15px]",
              open ? "text-[#3a2a24] group-hover:text-[#d9483a]" : "text-[#8a7261]"
            )}
          >
            {level.name}
          </p>
        </div>

        {!compact && (
          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#7d6656]">
            {level.mechanic}
          </p>
        )}

        <div className="mt-auto pt-2.5">
          {best ? (
            <div className="flex items-center justify-between gap-1 border-t border-[#e6d4ba] pt-2 text-[10px] font-semibold tabular-nums text-[#7d6656]">
              <span className="flex items-center gap-1">
                <Clock className="size-3 shrink-0 text-[#c98a1e]" />
                {formatTime(best.time)}
                <span className="text-[#c9b39a]">·</span>
                <Skull className="size-3 shrink-0 text-[#c0a58c]" />
                {best.deaths}
              </span>
              <span className="flex items-center gap-0.5" title={`${stars} of 3 stars`}>
                {[0, 1, 2].map((i) => (
                  <Star
                    key={i}
                    className={cn(
                      "size-3",
                      i < stars ? "fill-[#e8c56b] text-[#c98a1e]" : "text-[#d9c8ae]"
                    )}
                  />
                ))}
              </span>
            </div>
          ) : (
            <div
              className={cn(
                "flex items-center justify-between border-t pt-2 text-[10px] font-semibold",
                open ? "border-[#e6d4ba] text-[#b0563f]" : "border-[#e6d4ba]/60 text-[#a89583]"
              )}
            >
              <span>{open ? (isNext ? "Ready to run" : "Unlocked") : "Clear previous stage"}</span>
              {open ? (
                <Play className="size-3 fill-current opacity-70 transition-transform group-hover:translate-x-0.5" />
              ) : null}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

export default function LevelSelect({ unlocked, best, onPick, onBack, compact }) {
  const [catalog, setCatalog] = useState(null);
  const [catalogStatus, setCatalogStatus] = useState("loading");
  const [chapter, setChapter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();
    fetchLevelCatalog({ signal: controller.signal })
      .then((levels) => {
        setCatalog(levels);
        setCatalogStatus("connected");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCatalog([]);
          setCatalogStatus("offline");
        }
      });
    return () => controller.abort();
  }, []);

  const catalogByIndex = new Map((catalog || []).map((level) => [level.levelIndex, level]));
  const openCount = Math.max(1, Math.min(unlocked || 1, LEVELS.length));
  const clearedCount = LEVELS.reduce((n, _lvl, i) => (best?.[String(i)] ? n + 1 : n), 0);
  const nextIndex = Math.min(openCount - 1, LEVELS.length - 1);
  const nextLevel = LEVELS[nextIndex];
  const progress = Math.round((clearedCount / LEVELS.length) * 100);
  const stars = totalStars(best);
  const activeChapter = CHAPTERS.find((c) => c.id === chapter) || CHAPTERS[0];
  const visibleLevels = LEVELS.map((lvl, i) => ({ lvl, i })).filter(
    ({ i }) => i >= activeChapter.range[0] && i <= activeChapter.range[1]
  );

  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden animate-in fade-in zoom-in-95 rounded-2xl border border-[#dcc6a8] bg-[#fffaf0] text-[#3a2a24] shadow-[0_30px_80px_-24px_rgba(80,50,30,0.45)] duration-200",
        compact ? "max-h-[calc(100dvh-6.5rem)] max-w-5xl" : "max-h-[calc(100dvh-7.5rem)] max-w-5xl"
      )}
    >
      <div
        className={cn(
          "shrink-0 border-b border-[#e6d4ba] bg-[#fffaf0]",
          compact ? "px-4 pb-3 pt-4" : "px-5 pb-4 pt-5 sm:px-7 sm:pt-6"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e85d4c]">
            <span className="size-1.5 rounded-full bg-[#e85d4c]" />
            Campaign map
          </p>
          <h2
            className={cn(
              "mt-1 font-display font-extrabold tracking-tight",
              compact ? "text-2xl" : "text-3xl sm:text-4xl"
            )}
          >
            Select a stage
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#7d6656]">
            <span className="rounded-lg border border-[#e6d4ba] bg-[#fdf3e3] px-2.5 py-1 font-semibold text-[#3a2a24]">
              {clearedCount}/{LEVELS.length} cleared
            </span>
            <span className="rounded-lg border border-[#e8c56b]/70 bg-[#fdf1d6] px-2.5 py-1 font-semibold text-[#9c6912]">
              ★ {stars}/{LEVELS.length * 3} stars
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold",
                catalogStatus === "connected"
                  ? "border-[#a8d8bd] bg-[#ebf7ef] text-[#2f7d55]"
                  : "border-[#e6d4ba] bg-[#fdf3e3] text-[#8a7264]"
              )}
              role="status"
              aria-live="polite"
            >
              {catalogStatus === "loading" ? (
                <>Syncing catalog…</>
              ) : catalogStatus === "connected" ? (
                <><Database className="size-3" /> MySQL synced ({catalog.length})</>
              ) : (
                <><WifiOff className="size-3" /> Local catalog</>
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPick(nextIndex)}
            className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] px-4 text-xs font-bold text-[#fff8f2] shadow-[0_10px_20px_-10px_rgba(217,72,58,0.8)] transition hover:brightness-105"
          >
            <Play className="size-3.5 fill-current" />
            Play Lv {nextIndex + 1}: {nextLevel?.name}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#dcc6a8] bg-[#f7ecdb] px-3 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:bg-[#fdece5]"
          >
            <HomeIcon className="size-4" />
            Menu
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#efe0c8]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#f2836d] via-[#e85d4c] to-[#3f9e6c] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-mono text-[11px] font-bold tabular-nums text-[#7d6656]">
          {progress}%
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {CHAPTERS.map((tab) => {
          const active = chapter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setChapter(tab.id)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-[#e85d4c] bg-[#e85d4c]/12 text-[#c24436]"
                  : "border-[#e6d4ba] bg-[#fdf3e3] text-[#7d6656] hover:border-[#dcc6a8] hover:text-[#3a2a24]"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      </div>

      <div
        className={cn(
          "game-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain",
          compact ? "p-4" : "p-5 sm:px-7 sm:py-5"
        )}
      >
        <div
          className={cn(
            "grid gap-3",
            compact ? "grid-cols-5 gap-2" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          )}
        >
          {visibleLevels.map(({ lvl, i }) => (
            <StageCard
              key={lvl.name}
              level={{ ...lvl, name: catalogByIndex.get(i)?.name || lvl.name }}
              index={i}
              open={i < openCount}
              isNext={i === nextIndex}
              best={best?.[String(i)]}
              compact={compact}
              onPick={onPick}
            />
          ))}
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-[#8a7264]">
          <Flag className="size-3.5 text-[#e85d4c]" />
          Clear a stage to unlock the next one. Zero deaths earns 3 stars and bonus coins.
        </p>
      </div>
    </div>
  );
}
