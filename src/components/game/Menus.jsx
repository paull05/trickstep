import {
  Clock,
  Coins,
  Flag,
  Gem,
  Home as HomeIcon,
  Map,
  Play,
  RotateCcw,
  Skull,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { LEVELS } from "@/game/levels";
import { ACHIEVEMENTS } from "@/game/achievements";
import BrandTitle from "./BrandTitle";
import { formatTime } from "@/game/format";
import { cn } from "@/lib/utils";

// Warm cream surfaces, coffee ink and the same coral / mint accents as the
// game art, so every screen reads as one design.
const card =
  "w-full rounded-2xl border border-[#dcc6a8] bg-[#fffaf0] text-[#3a2a24] shadow-[0_30px_80px_-24px_rgba(80,50,30,0.45)] animate-in fade-in zoom-in-95 duration-200";

const eyebrow =
  "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e85d4c]";

function Kbd({ children }) {
  return (
    <kbd className="rounded-md border border-[#e6d4ba] bg-[#f7ecdb] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5c4438]">
      {children}
    </kbd>
  );
}

function PrimaryButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] font-display text-lg font-bold tracking-tight text-[#fff8f2] shadow-[0_14px_30px_-14px_rgba(217,72,58,0.7)] transition hover:brightness-105 active:scale-[0.99]"
    >
      {children}
    </button>
  );
}

function GhostButton({ icon: Icon, label, hint, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex h-[52px] items-center gap-2.5 rounded-xl border border-[#dcc6a8] bg-[#f7ecdb] px-3.5 text-sm font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:bg-[#fdece5]"
    >
      <Icon className="size-4 text-[#9a8271] transition-colors group-hover:text-[#e85d4c]" />
      {label}
      {hint && (
        <span className="ml-auto text-[11px] font-medium tabular-nums text-[#9a8271]">{hint}</span>
      )}
    </button>
  );
}

function PlayButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-12 rounded-xl border border-[#fffaf0]/70 bg-gradient-to-b from-[#f2836d] via-[#e85d4c] to-[#d9483a] px-9 font-display text-base font-bold tracking-tight text-[#fff8f2] shadow-[0_0_0_4px_rgba(255,250,240,0.75),0_12px_22px_-10px_rgba(217,72,58,0.8)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 sm:h-14 sm:px-12 sm:text-lg"
    >
      Play
    </button>
  );
}

export function Menu({ onPlay, compact }) {
  return (
    <div
      className={cn(
        "w-full -translate-y-14 text-center sm:-translate-y-20",
        compact ? "max-w-xl" : "max-w-lg"
      )}
    >
      <div className="relative inline-block">
        <h1 className="font-display font-extrabold leading-none tracking-tight">
          <BrandTitle className="text-7xl sm:text-[7rem] lg:text-[8.5rem]" />
        </h1>

        <svg
          viewBox="0 0 200 14"
          className="mx-auto mt-1 w-[86%] text-[#e8c56b]"
          aria-hidden="true"
        >
          <path
            d="M3 9c22-7 44-7 66 0s44 7 66 0 30-4 62 1"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="230"
            className="animate-brand-draw"
          />
        </svg>
      </div>

      <div className="mt-7 flex justify-center sm:mt-9">
        <PlayButton onClick={onPlay} />
      </div>
    </div>
  );
}

export function HowTo({ onBack, compact }) {
  const rules = [
    {
      title: "Move",
      body: "A / D or the arrow keys. On a phone, use the pads in the corners.",
    },
    { title: "Jump", body: "Space, W or Up. Hold for a higher hop, tap for a short one." },
    {
      title: "Trust nothing",
      body: "Platforms vanish, floors are painted on, thorns sleep until you step close, and some ribbons are liars.",
    },
    {
      title: "Fair after the surprise",
      body: "A death marks the trap and checkpoints keep the lesson. Restart any time with R.",
    },
  ];
  return (
    <div className={cn(card, "overflow-hidden p-6 sm:p-8", compact ? "max-w-3xl" : "max-w-lg")}>
      <p className={eyebrow}>
        <span className="size-1.5 rounded-full bg-[#3f9e6c]" />
        Read before running
      </p>
      <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight">How to play</h2>
      <ol
        className={cn(
          "mt-6 space-y-4",
          compact && "mt-4 grid grid-cols-2 items-start gap-x-6 gap-y-3 space-y-0"
        )}
      >
        {rules.map((r, i) => (
          <li key={r.title} className="flex gap-3.5">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-[#e6d4ba] bg-[#f7ecdb] font-mono text-[11px] font-bold text-[#e85d4c]">
              {i + 1}
            </span>
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-[#3a2a24]">
                {r.title}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#7d6656]">{r.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-7">
        <PrimaryButton onClick={onBack}>Got it</PrimaryButton>
      </div>
    </div>
  );
}

export function PauseMenu({ onResume, onRestart, onLevels, onMenu, compact }) {
  return (
    <div className={cn(card, "max-w-sm p-6 sm:p-7")}>
      <p className={eyebrow}>
        <span className="size-1.5 rounded-full bg-[#e85d4c]" />
        Take a breath
      </p>
      <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight">Paused</h2>
      <p className="mt-1 text-sm text-[#7d6656]">The traps will wait. Pip will not mind.</p>
      <div className={cn("mt-6 gap-2.5", compact ? "grid grid-cols-2" : "flex flex-col")}>
        <PrimaryButton onClick={onResume}>
          <Play className="size-5 fill-[#fff8f2]" />
          Resume
        </PrimaryButton>
        <GhostButton icon={RotateCcw} label="Restart level" onClick={onRestart} />
        <GhostButton icon={Map} label="Level select" onClick={onLevels} />
        <GhostButton icon={HomeIcon} label="Main menu" onClick={onMenu} />
      </div>
    </div>
  );
}

export function CompleteCard({ result, onNext, onReplay, onMenu, compact }) {
  const last = result.index >= LEVELS.length - 1;
  const lvl = LEVELS[result.index];
  const deaths = Number(result.deaths ?? 0);
  const stars = deaths === 0 ? 3 : deaths <= 3 ? 2 : 1;
  const ratingLabel = stars === 3 ? "Flawless clear" : stars === 2 ? "Clean run" : "Stage cleared";
  const hasRewards =
    typeof result.coins === "number" || typeof result.xp === "number" || result.dias > 0;

  return (
    <div
      className={cn(
        card,
        "relative overflow-hidden border-[#d9c19f] p-6 sm:p-7",
        compact ? "max-w-3xl" : "max-w-[27rem]"
      )}
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[125%] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#6ecb8b]/30 via-[#ffd85e]/15 to-transparent blur-[55px]" />

      <div className={cn("relative", compact && "grid grid-cols-[1.05fr_0.9fr] items-center gap-7")}>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3f9e6c]/30 bg-[#3f9e6c]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#2f7d55]">
              <span className="size-1.5 rounded-full bg-[#3f9e6c]" />
              Stage {result.index + 1} / {LEVELS.length} · Clear
            </span>

            {result.isBest ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#e8c56b] bg-[#fdf1d6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#b57a14] shadow-sm">
                <Trophy className="size-3 text-[#c98a1e]" /> New Best
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#3a2a24] sm:text-4xl">
                {lvl ? lvl.name : "Level"}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#7d6656]">{ratingLabel}</p>
            </div>

            <div
              className="flex items-center gap-1 rounded-xl border border-[#e8c56b]/70 bg-[#fdf3df] px-2.5 py-1.5"
              title={`${stars} of 3 stars`}
            >
              {[1, 2, 3].map((slot) => (
                <Star
                  key={slot}
                  className={cn(
                    "size-4 transition-transform duration-300",
                    slot <= stars
                      ? "fill-[#f5b832] text-[#c98a1e] drop-shadow-[0_2px_4px_rgba(201,151,26,0.35)]"
                      : "fill-[#e6d4ba]/60 text-[#cbb597]"
                  )}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] px-3.5 py-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a7264]">
                <Clock className="size-3 text-[#e85d4c]" /> Time
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#3a2a24]">
                {formatTime(result.time)}
              </div>
            </div>

            <div className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] px-3.5 py-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a7264]">
                <Skull className="size-3 text-[#8a7264]" /> Deaths
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold tabular-nums text-[#3a2a24]">
                  {deaths}
                </span>
                {deaths === 0 ? (
                  <span className="rounded-md bg-[#3f9e6c]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#2f7d55]">
                    No hit
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {hasRewards ? (
            <div className="mt-3 rounded-xl border border-[#e6d4ba] bg-[#f8ecda]/75 p-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8a7264]">
                Rewards earned
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {typeof result.coins === "number" ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#e8c56b] bg-[#fdf1d6] px-2.5 py-1.5">
                    <Coins className="size-3.5 text-[#c98a1e]" />
                    <span className="font-display text-xs font-bold tabular-nums text-[#8a6414]">
                      +{result.coins} coins
                    </span>
                  </div>
                ) : null}
                {result.dias > 0 ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#a9cbe4] bg-[#e8f2fb] px-2.5 py-1.5">
                    <Gem className="size-3.5 text-[#3f86bb]" />
                    <span className="font-display text-xs font-bold tabular-nums text-[#2f6d9e]">
                      +{result.dias} dias
                    </span>
                  </div>
                ) : null}
                {typeof result.xp === "number" ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#c9b7e6] bg-[#f1ebfb] px-2.5 py-1.5">
                    <Sparkles className="size-3.5 text-[#7f6be0]" />
                    <span className="font-display text-xs font-bold tabular-nums text-[#5f4bb0]">
                      +{result.xp} XP
                    </span>
                  </div>
                ) : null}
                {result.levelUp > 0 ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#e8c56b] bg-[#fffaf0] px-2.5 py-1.5">
                    <Trophy className="size-3.5 text-[#c98a1e]" />
                    <span className="font-display text-xs font-bold tabular-nums text-[#8a6414]">
                      Lv {result.levelUp}!
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {result.achievements?.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#e8c56b]/70 bg-[#fdf1d6]/70 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#b57a14]">
              <Trophy className="size-3.5 shrink-0 text-[#c98a1e]" />
              <span>
                Unlocked:{" "}
                {result.achievements
                  .map((item) =>
                    typeof item === "string"
                      ? ACHIEVEMENTS.find((entry) => entry.id === item)?.label || item
                      : item.label
                  )
                  .join(" · ")}
              </span>
            </div>
          ) : null}
        </div>

        <div className={cn("flex flex-col gap-2.5", compact ? "" : "mt-5")}>
          <PrimaryButton onClick={onNext}>
            <Flag className="size-4" />
            {last ? "All levels" : "Next level"}
          </PrimaryButton>
          <div className="grid grid-cols-2 gap-2.5">
            <GhostButton icon={RotateCcw} label="Replay" onClick={onReplay} />
            <GhostButton icon={HomeIcon} label="Menu" onClick={onMenu} />
          </div>
        </div>
      </div>
    </div>
  );
}