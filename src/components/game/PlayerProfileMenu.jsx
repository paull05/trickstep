import { useEffect, useRef, useState } from "react";
import {
  Coins,
  Flag,
  Gem,
  LogOut,
  Skull,
  Timer,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";
import { useAuth } from "@/lib/AuthContext";
import { useGameStore } from "@/game/store";
import { tierFor } from "@/lib/rank";
import { LEVELS } from "@/game/levels";
import { formatClock } from "@/game/format";
import PlayerAvatar from "@/components/player/PlayerAvatar";

const TONES = {
  amber: "border-[#e8c56b] bg-[#fdf1d6] text-[#8a6414] [&>div>svg]:text-[#c98a1e]",
  sky: "border-[#a9cbe4] bg-[#e8f2fb] text-[#2f6d9e] [&>div>svg]:text-[#3f86bb]",
  coral: "border-[#f0b3a4] bg-[#fdeae4] text-[#c04a38] [&>div>svg]:text-[#e85d4c]",
  mint: "border-[#a8d8bd] bg-[#e6f4ea] text-[#2f7d55] [&>div>svg]:text-[#3f9e6c]",
  rose: "border-[#efb9cb] bg-[#fce9f0] text-[#b5476a] [&>div>svg]:text-[#d9557f]",
  lilac: "border-[#c9bce8] bg-[#efeafc] text-[#5f4a9e] [&>div>svg]:text-[#7f6be0]",
};

function Stat({ icon: Icon, label, value, tone = "mint" }) {
  return (
    <div className={cn("rounded-xl border px-3 py-2", TONES[tone])}>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]">
        <Icon className="size-3" />
        {label}
      </div>
      <div className="mt-1 font-display text-base font-bold tabular-nums text-[#3a2a24]">
        {value}
      </div>
    </div>
  );
}

export default function PlayerProfileMenu() {
  const { user, progress, playerName, avatarUrl, position, rank, myRank } = usePlayer();
  const { logout } = useAuth();
  const saveCoins = useGameStore((s) => s.save.coins);
  const saveDias = useGameStore((s) => s.save.dias);
  const coins = saveCoins ?? progress?.coins ?? 0;
  const dias = saveDias ?? progress?.dias ?? 0;
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cleared = Object.keys(progress?.best || {}).length;
  const tier = tierFor(myRank?.level ?? cleared);
  const pct = Math.round((cleared / LEVELS.length) * 100);

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Player profile"
        aria-expanded={open}
        className={cn(
          "grid size-12 place-items-center transition-transform duration-150 hover:scale-105",
          open && "scale-105"
        )}
      >
        <PlayerAvatar
          name={playerName}
          url={avatarUrl}
          className={cn(
            "size-12 text-sm shadow-[0_6px_16px_-10px_rgba(80,50,30,0.5)] ring-[3px]",
            open ? "ring-[#e85d4c]" : "ring-[#fffaf0]"
          )}
        />
      </button>

      {open ? (
        <div className="absolute left-0 top-[calc(100%+12px)] z-30 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#dcc6a8] bg-[#fffaf0] text-[#3a2a24] shadow-[0_24px_50px_-20px_rgba(80,50,30,0.45)] animate-in fade-in zoom-in-95 duration-150 sm:-right-5">
          <div className="relative overflow-hidden border-b border-[#e6d4ba] bg-gradient-to-br from-[#fdece5] via-[#fdf3e3] to-[#fffaf0] px-4 py-4">
            <div className="relative flex items-center gap-3">
              <PlayerAvatar
                name={playerName}
                url={avatarUrl}
                className="size-12 text-base ring-2 ring-[#fffaf0]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold leading-tight tracking-tight text-[#3a2a24]">
                  {playerName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#7d6656]">
                  <span className="size-1.5 rounded-full" style={{ background: tier.tone }} />
                  <span className="font-semibold" style={{ color: tier.tone }}>
                    {tier.label}
                  </span>
                  <span className="text-[#bda890]">·</span>
                  <span className="tabular-nums">
                    {position ? `Rank #${position}` : "Unranked"}
                  </span>
                  <span className="text-[#bda890]">/</span>
                  <span className="tabular-nums">{rank.length} players</span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#9a8271]">{user?.email || "—"}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-3">
            <Stat icon={Flag} label="Levels" value={`${cleared}/${LEVELS.length}`} tone="mint" />
            <Stat icon={Coins} label="Coins" value={coins.toLocaleString()} tone="amber" />
            <Stat icon={Gem} label="Dias" value={dias.toLocaleString()} tone="sky" />
            <Stat
              icon={Trophy}
              label="Rank"
              value={position ? `#${position}` : "—"}
              tone="coral"
            />
            <Stat
              icon={TrendingUp}
              label="Runs"
              value={myRank?.runs ?? progress?.total_runs ?? 0}
              tone="lilac"
            />
            <Stat icon={Skull} label="Deaths" value={progress?.total_deaths ?? 0} tone="rose" />
            <div className="col-span-2">
              <Stat
                icon={Timer}
                label="Time played"
                value={formatClock(progress?.total_seconds || 0)}
                tone="amber"
              />
            </div>
          </div>

          <div className="px-3 pb-3">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a7264]">
              <span>Campaign</span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#f0e3cf]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f2836d] to-[#d9483a] transition-[width] duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="border-t border-[#e6d4ba] p-1.5">
            <button
              type="button"
              onClick={() => logout()}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#7d6656] transition-colors hover:bg-[#fdece5] hover:text-[#d9483a]"
            >
              <LogOut className="size-3.5" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}