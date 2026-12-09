import { formatAgo } from "@/game/format";
import PlayerAvatar from "@/components/player/PlayerAvatar";

export default function NewestPlayers({ players }) {
  if (!players.length) {
    return (
      <div className="flex min-h-[120px] items-center justify-center px-5 py-8 text-center text-xs text-[#7d6656]">
        No players yet.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[#3a2a24]/5">
      {players.map((p) => (
        <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
          <PlayerAvatar name={p.player_name} className="size-8 text-xs" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-[#3a2a24]">
              {p.player_name || "Player"}
            </div>
            <div className="truncate text-[11px] text-[#7d6656]">
              Joined {formatAgo(p.created_date)}
            </div>
          </div>
          <span className="shrink-0 text-xs tabular-nums text-[#7d6656]">
            {p.levels_cleared || 0} levels
          </span>
        </li>
      ))}
    </ul>
  );
}