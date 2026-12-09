import { Link } from "react-router-dom";
import { Flag, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";
import { useAuth } from "@/lib/AuthContext";
import { PLAYER_NAV } from "./playerNav";
import PlayerAvatar from "./PlayerAvatar";

export default function PlayerMobileBar({ pathname }) {
  const { playerName, avatarUrl, user, unread } = usePlayer();
  const { logout } = useAuth();
  const nav = PLAYER_NAV.filter((item) => !item.adminOnly || user?.role === "admin");

  return (
    <div className="sticky top-0 z-30 border-b border-[#3a2a24]/8 bg-[#efe0c8]/92 backdrop-blur-xl lg:hidden">
      <div className="flex h-14 items-center gap-2 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid size-7 place-items-center bg-gradient-to-b from-[#f2836d] to-[#d9483a] text-[#fff8f2]">
            <Flag className="size-3.5" />
          </span>
          <span className="font-display text-sm font-bold tracking-tight">Trickstep</span>
        </Link>
        <span className="ml-auto flex min-w-0 items-center gap-2">
          <PlayerAvatar name={playerName} url={avatarUrl} className="size-7 text-[10px]" />
          <span className="truncate text-xs font-medium text-[#9a8271]">{playerName}</span>
        </span>
        <button
          type="button"
          aria-label="Sign out"
          onClick={() => logout()}
          className="grid size-8 shrink-0 place-items-center text-[#9a8271] transition-colors hover:bg-[#3a2a24]/[0.05] hover:text-[#3a2a24]"
        >
          <LogOut className="size-4" />
        </button>
      </div>

      <nav className="game-scroll flex gap-1 overflow-x-auto px-2 pb-2">
        {nav.map(({ to, label, short, icon: Icon, badge }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className={cn(
                "flex min-w-[54px] shrink-0 flex-col items-center gap-1 px-2 py-1.5 text-[10px] font-semibold leading-none transition-colors",
                active
                  ? "bg-[#3a2a24]/[0.09] text-[#3a2a24]"
                  : "text-[#9a8271] hover:bg-[#3a2a24]/[0.04] hover:text-[#3a2a24]"
              )}
            >
              <span className="relative">
                <Icon className="size-4" />
                {badge && unread > 0 ? (
                  <span className="absolute -right-1.5 -top-1.5 grid min-w-3.5 place-items-center rounded-full bg-[#d9483a] px-1 text-[8px] font-bold leading-[14px] text-[#fff8f2]">
                    {unread}
                  </span>
                ) : null}
              </span>
              <span className="truncate">{short}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}