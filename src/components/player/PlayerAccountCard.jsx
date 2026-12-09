import { LEVELS } from "@/game/levels";
import { usePlayer } from "@/lib/PlayerContext";
import { tierFor } from "@/lib/rank";
import NameEdit from "./NameEdit";
import AvatarPicker from "./AvatarPicker";

export default function PlayerAccountCard() {
  const { progress, position, myRank } = usePlayer();
  const cleared = Object.keys(progress?.best || {}).length;
  const tier = tierFor(myRank?.level ?? cleared);
  const pct = Math.round((cleared / LEVELS.length) * 100);

  return (
    <div className="border border-[#3a2a24]/15 bg-[#3a2a24]/[0.03] p-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <AvatarPicker className="size-9 text-sm" />
        <div className="min-w-0 flex-1">
          <NameEdit />
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#8a7264]">
            <span className="size-1.5 rounded-full" style={{ background: tier.tone }} />
            <span>{tier.label}</span>
            <span className="text-[#9a8271]">·</span>
            <span className="tabular-nums">{position ? `#${position}` : "Unranked"}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden bg-[#3a2a24]/8">
        <div
          className="h-full bg-gradient-to-r from-[#f2836d] to-[#d9483a] transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-[#7d6656]">
        {cleared} of {LEVELS.length} levels cleared
      </p>
    </div>
  );
}