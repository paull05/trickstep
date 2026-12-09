import { formatAgo, formatClock } from "@/game/format";
import { tierFor } from "@/lib/rank";
import PlayerAvatar from "@/components/player/PlayerAvatar";

const photoKey = (name) => String(name || "").replace(/\s+/g, " ").trim().toLowerCase();

// Same gold / silver / bronze the leaderboard uses for the top three.
const MEDALS = ["#c9971a", "#9aa7b4", "#a85f27"];

export default function PlayersTable({
  players,
  avatars,
  rankOf,
  hasMore,
  loadingMore,
  onLoadMore,
  onSelect,
}) {
  if (!players.length) {
    return (
      <div className="flex min-h-[160px] items-center justify-center px-5 py-10 text-center text-xs text-[#7d6656]">
        No players have saved progress yet.
      </div>
    );
  }

  return (
    <div>
      <div className="hidden items-center gap-3 border-b border-[#3a2a24]/15 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a7264] sm:flex">
        <span className="w-9 shrink-0 text-center">Rank</span>
        <span className="min-w-0 flex-1">Player</span>
        <span className="w-16 text-right">Levels</span>
        <span className="w-14 text-right">Runs</span>
        <span className="w-14 text-right">Deaths</span>
        <span className="w-20 text-right">Played</span>
      </div>

      <ul className="divide-y divide-[#3a2a24]/5">
        {players.map((row) => {
          const cleared = row.levels_cleared || Object.keys(row.best || {}).length;
          const tier = tierFor(cleared);
          const place = rankOf?.(row.player_name) || 0;
          return (
            <li key={row.id}>
              <button
                type="button"
                onClick={() => onSelect?.(row.id)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#3a2a24]/[0.03]"
              >
              <span
                className="w-9 shrink-0 text-center font-display text-sm font-semibold tabular-nums"
                style={{ color: MEDALS[place - 1] || "#9a8271" }}
                title={place ? `Global rank #${place}` : "No ranked runs yet"}
              >
                {place ? `#${place}` : "–"}
              </span>
              <PlayerAvatar
                name={row.player_name}
                url={avatars[photoKey(row.player_name)]}
                className="size-8 text-[11px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#3a2a24]">
                  <span className="truncate">{row.player_name || "Player"}</span>
                  <span
                    className="shrink-0 text-[9px] font-semibold uppercase tracking-wider"
                    style={{ color: tier.tone }}
                  >
                    {tier.label}
                  </span>
                </div>
                <div className="truncate text-[11px] text-[#7d6656]">
                  Last seen {formatAgo(row.last_played_at || row.updated_date)}
                </div>
              </div>
              <span className="hidden w-16 text-right font-display text-sm font-semibold tabular-nums text-[#3a2a24] sm:block">
                {cleared}
              </span>
              <span className="hidden w-14 text-right text-xs tabular-nums text-[#7d6656] sm:block">
                {row.total_runs || 0}
              </span>
              <span className="hidden w-14 text-right text-xs tabular-nums text-[#7d6656] sm:block">
                {row.total_deaths || 0}
              </span>
              <span className="w-20 text-right text-xs font-medium tabular-nums text-[#3a2a24]">
                {formatClock(row.total_seconds || 0)}
              </span>
              </button>
            </li>
          );
        })}
      </ul>

      {hasMore ? (
        <button
          type="button"
          onClick={onLoadMore}
          disabled={loadingMore}
          className="w-full border-t border-[#3a2a24]/15 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7d6656] transition-colors hover:bg-[#3a2a24]/[0.03] hover:text-[#e85d4c] disabled:opacity-50"
        >
          {loadingMore ? "Loading…" : "Load more players"}
        </button>
      ) : null}
    </div>
  );
}