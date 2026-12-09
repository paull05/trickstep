import { Link } from "react-router-dom";
import { Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";
import { PLAYER_NAV } from "./playerNav";
import AccountButton from "./AccountButton";

export default function PlayerSidebar({ pathname }) {
  const { user, unread, onlineCount } = usePlayer();
  const nav = PLAYER_NAV.filter((item) => !item.adminOnly || user?.role === "admin");

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-[#3a2a24]/8 bg-[#fffaf0]/95 px-4 py-5 backdrop-blur-xl lg:flex">
      <div className="flex items-center justify-between gap-2 px-1">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center bg-gradient-to-b from-[#f2836d] to-[#d9483a] text-[#fff8f2]">
            <Flag className="size-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight">Trickstep</span>
        </Link>
        <span
          title="Live WebSocket connections"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#3f9e6c]/30 bg-[#3f9e6c]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2d7a52]"
        >
          <span className="size-1.5 rounded-full bg-[#3f9e6c]" />
          {onlineCount} live
        </span>
      </div>

      <nav className="game-scroll mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
        {nav.map(({ to, label, icon: Icon, badge }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#3a2a24]/[0.08] text-[#3a2a24]"
                  : "text-[#9a8271] hover:bg-[#3a2a24]/[0.04] hover:text-[#3a2a24]"
              )}
            >
              <Icon className="size-4" />
              {label}
              {badge && unread > 0 ? (
                <span className="ml-auto grid min-w-5 place-items-center bg-[#d9483a] px-1.5 text-[10px] font-bold leading-5 text-[#fff8f2]">
                  {unread}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4">
        <AccountButton />
      </div>
    </aside>
  );
}
