import { ChevronDown, LogOut } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePlayer } from "@/lib/PlayerContext";
import { useAuth } from "@/lib/AuthContext";
import { tierFor } from "@/lib/rank";
import PlayerAccountCard from "@/components/player/PlayerAccountCard";
import PlayerAvatar from "@/components/player/PlayerAvatar";

export default function ProfileMenu() {
  const { playerName, avatarUrl, progress, myRank } = usePlayer();
  const { logout } = useAuth();
  const cleared = Object.keys(progress?.best || {}).length;
  const tier = tierFor(myRank?.level ?? cleared);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-[#3a2a24] transition-colors hover:bg-[#f7ecdb] data-[state=open]:bg-[#f2e7d5]"
        >
          <PlayerAvatar name={playerName} url={avatarUrl} className="size-8 text-xs" />
          <span className="hidden max-w-[110px] truncate font-display text-sm font-semibold sm:block">
            {playerName}
          </span>
          <ChevronDown className="size-3.5 text-[#9a8271]" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-[268px] border-[#3a2a24]/10 bg-[#fffaf0] p-2.5 text-[#3a2a24] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]"
      >
        <PlayerAccountCard />

        <button
          type="button"
          onClick={() => logout()}
          className="mt-1 flex h-9 w-full items-center justify-center gap-2  border-t border-[#3a2a24]/8 text-xs font-medium text-[#9a8271] transition-colors hover:bg-[#3a2a24]/[0.05] hover:text-[#3a2a24]"
        >
          <LogOut className="size-3.5" />
          Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
}