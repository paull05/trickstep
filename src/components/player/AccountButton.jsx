import { ChevronUp, LogOut } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePlayer } from "@/lib/PlayerContext";
import { useAuth } from "@/lib/AuthContext";
import { tierFor } from "@/lib/rank";
import PlayerAccountCard from "./PlayerAccountCard";
import PlayerAvatar from "./PlayerAvatar";

export default function AccountButton() {
  const { playerName, avatarUrl, progress, myRank } = usePlayer();
  const { logout } = useAuth();
  const cleared = Object.keys(progress?.best || {}).length;
  const tier = tierFor(myRank?.level ?? cleared);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="group flex w-full items-center gap-2.5  border border-[#3a2a24]/15 bg-[#3a2a24]/[0.03] px-2.5 py-2 text-left transition-colors hover:bg-[#3a2a24]/[0.06] data-[state=open]:bg-[#3a2a24]/[0.07]"
        >
          <PlayerAvatar name={playerName} url={avatarUrl} className="size-8 text-xs" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-sm font-semibold text-[#3a2a24]">
              {playerName}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#8a7264]">
              <span className="size-1.5 rounded-full" style={{ background: tier.tone }} />
              {tier.label}
            </span>
          </span>
          <ChevronUp className="size-4 shrink-0 text-[#9a8271] transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        side="right"
        align="end"
        sideOffset={10}
        className="w-[264px] border-[#3a2a24]/18 bg-[#fdf3e3] p-2.5 text-[#3a2a24] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
      >
        <PlayerAccountCard />
        <button
          type="button"
          onClick={() => logout()}
          className="mt-2 flex h-9 w-full items-center justify-center gap-2  text-xs font-medium text-[#8a7264] transition-colors hover:bg-[#3a2a24]/[0.05] hover:text-[#3a2a24]"
        >
          <LogOut className="size-3.5" />
          Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
}