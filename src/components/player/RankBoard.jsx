import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";
import { tierFor } from "@/lib/rank";
import useRankAvatars, { avatarKey } from "@/lib/useRankAvatars";
import PlayerAvatar from "./PlayerAvatar";
import PlayerPodium from "./PlayerPodium";

const medals = ["#c9971a", "#9aa7b4", "#a85f27"];
// The top three rows carry their medal colour, so the podium reads on the list too.
const tints = [
  "bg-[#ffd85e]/[0.22]",
  "bg-[#e4eaf0]/[0.5]",
  "bg-[#d9884a]/[0.16]",
];

export default function RankBoard() {
  const { rank, position, avatarUrl, playerName } = usePlayer();
  const avatars = useRankAvatars(avatarUrl);

  const photoOf = (name) => avatars[avatarKey(name)];

  const podium = rank.slice(0, 3);
  const limit = 20;
  const listed = position > limit ? [...rank.slice(0, limit), rank[position - 1]] : rank.slice(0, limit);

  if (rank.length === 0) {
    return (
      <section className="overflow-hidden rounded-xl border border-[#e6d4ba] bg-[#fdf3e3]">
        <div className="flex min-h-[200px] items-center justify-center px-5 py-10 text-center text-xs text-[#7d6656]">
          No ranked players yet. Clear a level to take rank #1.
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#e6d4ba] bg-[#fdf3e3]">
      <div className="grid gap-4 px-4 py-4 lg:grid-cols-[minmax(0,250px)_minmax(0,1fr)] lg:items-stretch lg:gap-5">
        <PlayerPodium rows={podium} photoOf={photoOf} you={playerName} tall stretch title="Top 3" />

        <div className="min-w-0 overflow-hidden rounded-xl border border-[#e6d4ba] bg-[#fffaf0]">
          <ul className="game-scroll max-h-[max(14rem,calc(100dvh-22rem))] divide-y divide-[#3a2a24]/5 overflow-y-auto overscroll-contain">
        {listed.map((row) => {
          const place = rank.indexOf(row) + 1;
          const me = place === position;
          const tier = tierFor(row.level);
          return (
            <li
              key={row.name}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5",
                place <= 3 ? tints[place - 1] : "",
                me && "bg-[#e85d4c]/[0.07]"
              )}
            >
              <span
                className="w-4 shrink-0 text-center font-display text-sm font-semibold tabular-nums"
                style={{ color: medals[place - 1] || "#bda890" }}
              >
                {place}
              </span>
              <PlayerAvatar name={row.name} url={photoOf(row.name)} className="size-8 text-[11px]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#3a2a24]">
                  <span className="truncate">{row.name}</span>
                  {me ? (
                    <span className="shrink-0 rounded-md bg-[#e85d4c]/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#d9483a]">
                      You
                    </span>
                  ) : null}
                </div>
                <div className="truncate text-[11px] text-[#7d6656]">
                  {tier.label} · {row.runs} {row.runs === 1 ? "run" : "runs"}
                </div>
              </div>
              <span className="shrink-0 font-display text-xs font-semibold tabular-nums text-[#7d6656]">
                Lv {row.level}
              </span>
            </li>
          );
        })}
          </ul>
        </div>
      </div>
    </section>
  );
}