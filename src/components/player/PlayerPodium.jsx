import { Crown, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import PlayerAvatar from "@/components/player/PlayerAvatar";

// Gold, silver, bronze — metallic gradients and rim accents for ranks 1, 2, and 3.
const MEDALS = [
  {
    tone: "#ffe074",
    mid: "#f5b832",
    deep: "#c28612",
    rim: "#fff6cf",
    glow: "0 10px 24px -8px rgba(201,151,26,0.55)",
  },
  {
    tone: "#dbe3ec",
    mid: "#aebac8",
    deep: "#6a7788",
    rim: "#f5f8fb",
    glow: "0 8px 18px -10px rgba(93,106,121,0.4)",
  },
  {
    tone: "#f0a972",
    mid: "#d9884a",
    deep: "#9c511c",
    rim: "#fde2cc",
    glow: "0 8px 18px -10px rgba(168,95,39,0.4)",
  },
];

// Deterministic heights ensure rank #1 is always tallest, #2 middle, #3 shortest
// regardless of how many rows sit alongside the podium.
const HEIGHTS = ["h-32", "h-24", "h-16"];
const HEIGHTS_MENU = ["h-44", "h-32", "h-20"];
const HEIGHTS_COMPACT = ["h-20", "h-14", "h-10"];
const HEIGHTS_TALL = ["h-40", "h-28", "h-20"];
const HEIGHTS_SIDE = ["h-20 xl:h-24", "h-14 xl:h-16", "h-9 xl:h-11"];

const TOWER =
  "relative flex w-full items-start justify-center overflow-hidden rounded-t-xl rounded-b-sm border-t-2 font-display font-extrabold tabular-nums text-[#fffaf0] transition-transform duration-300";

const HALO = "drop-shadow-[0_1px_0_rgba(255,250,240,0.9)]";

export default function PlayerPodium({
  rows = [],
  photoOf = () => "",
  you = "",
  compact = false,
  overlay = false,
  tall = false,
  stretch = false,
  title,
  empty = "No ranked players yet.",
}) {
  const heights = compact
    ? HEIGHTS_COMPACT
    : overlay
      ? HEIGHTS_MENU
      : tall
        ? HEIGHTS_TALL
        : stretch
          ? HEIGHTS_SIDE
          : HEIGHTS;
  const halo = overlay ? HALO : "";
  // Champion in the middle, runner-up left, third right.
  const order = rows.length === 3 ? [1, 0, 2] : rows.map((_, i) => i);
  const mine = (name) => name.toLowerCase() === String(you).toLowerCase();

  return (
    <div className={cn("text-center", stretch && "flex h-full flex-col justify-between")}>
      {title ? (
        <p
          className={cn(
            "flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5c4438]",
            halo
          )}
        >
          <Trophy className="size-3 text-[#c98a1e]" /> {title}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <p className={cn("my-auto text-[11px] font-semibold text-[#5c4438]", halo)}>{empty}</p>
      ) : (
        <div
          className={cn(
            "grid items-end gap-2",
            title && "mt-2",
            tall && "mt-4",
            stretch && "mt-auto pt-1"
          )}
          style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}
        >
          {order.map((index) => {
            const row = rows[index];
            const medal = MEDALS[index] || MEDALS[2];
            const top1 = index === 0;
            return (
              <div
                key={row.name}
                className="group flex min-w-0 flex-col items-center justify-end"
              >
                <div className="relative flex flex-col items-center">
                  {top1 ? (
                    <Crown
                      className={cn(
                        "mb-0.5 text-[#c98a1e] drop-shadow-[0_2px_4px_rgba(201,151,26,0.4)]",
                        stretch ? "size-3.5" : "size-4"
                      )}
                      fill="#ffd85e"
                    />
                  ) : null}
                  <span
                    className="shrink-0 rounded-full p-[2px]"
                    style={{
                      backgroundImage: `linear-gradient(145deg, ${medal.tone}, ${medal.deep})`,
                      boxShadow: medal.glow,
                    }}
                  >
                    <PlayerAvatar
                      name={row.name}
                      url={photoOf(row.name)}
                      className={cn(
                        top1 ? (stretch ? "size-9 text-xs xl:size-10" : "size-11 text-sm") : stretch ? "size-7 text-[10px] xl:size-8" : "size-9 text-xs"
                      )}
                    />
                  </span>
                </div>

                <span
                  className={cn(
                    "mt-1 max-w-full truncate font-bold leading-tight",
                    top1 ? "text-xs" : "text-[11px]",
                    mine(row.name) ? "text-[#d9483a]" : "text-[#3a2a24]",
                    halo
                  )}
                >
                  {row.name}
                </span>
                <span
                  className={cn(
                    "text-[9px] font-semibold uppercase tracking-[0.1em] text-[#7d6656]",
                    halo
                  )}
                >
                  {row.level} lvl
                </span>

                <div
                  className={cn(
                    "mt-1.5",
                    TOWER,
                    heights[index]
                  )}
                  style={{
                    borderTopColor: medal.rim,
                    backgroundImage: `linear-gradient(180deg, ${medal.tone} 0%, ${medal.mid} 45%, ${medal.deep} 100%)`,
                    boxShadow: medal.glow,
                  }}
                >
                  <span
                    className={cn(
                      "relative z-10 leading-none drop-shadow-[0_1px_1px_rgba(58,42,36,0.35)]",
                      stretch ? "mt-1 text-sm xl:text-base" : tall ? "mt-2 text-2xl" : top1 ? "mt-1.5 text-xl" : "mt-1.5 text-base"
                    )}
                  >
                    {index + 1}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
