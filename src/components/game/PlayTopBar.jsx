import { Store, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import CurrencyPills from "./CurrencyPills";
import PlayerProfileMenu from "./PlayerProfileMenu";
import TopBarMenu from "./TopBarMenu";
import SidePodium from "./SidePodium";
import MenuRail from "@/components/menu/MenuRail";

const BTN =
  "flex h-12 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold shadow-[0_6px_16px_-10px_rgba(80,50,30,0.5)] transition-all hover:-translate-y-0.5 hover:brightness-[1.04] active:translate-y-0";

// Shop and ranks get their own warm pair, so they read as one matching set
// next to the amber coins and the blue diamonds.
const SHOP_BTN = cn(BTN, "border-[#f0b3a4] bg-gradient-to-b from-[#fdede6] to-[#f9d3c8] text-[#b8462f]");
const RANKS_BTN = cn(BTN, "border-[#a8d8bd] bg-gradient-to-b from-[#ebf7ef] to-[#cdeada] text-[#2f7d55]");

export default function PlayTopBar({ onOpenPanel, showPodium = false }) {
  return (
    <div className="absolute inset-x-0 top-0 z-20">
      <div className="relative flex h-[4.25rem] w-full items-center gap-1.5 px-3 sm:gap-2 sm:px-4">
        {/* Mirrors the right column, so the podium rail lines up with the profile
            on the left and the diamond pill on the right. */}
        <div className="relative flex items-center gap-1.5 sm:gap-2 lg:w-[15.5rem]">
          <PlayerProfileMenu />
          <CurrencyPills
            colored
            className="lg:flex-1 [&>span]:h-12 [&>span]:gap-1 [&>span]:px-2 [&>span]:text-sm sm:[&>span]:gap-1.5 sm:[&>span]:px-3 lg:[&>span]:flex-1 lg:[&>span]:justify-center"
          />

          {showPodium ? (
            // Spans the profile-to-diamonds row, so the rail's sides line up
            // with the profile on the left and the diamond pill on the right.
            <div className="pointer-events-none absolute left-0 top-[calc(100%+0.9rem)] hidden h-[14.25rem] w-full lg:block xl:h-[16rem]">
              <SidePodium />
            </div>
          ) : null}
        </div>

        {/* A fixed column, so the buttons and the rail below share the same edges. */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:w-[15.5rem]">
          <button
            type="button"
            onClick={() => onOpenPanel?.("shop")}
            title="Shop"
            aria-label="Shop"
            className={cn(SHOP_BTN, "justify-center lg:flex-1 lg:px-2")}
          >
            <Store className="size-4 text-[#d9483a]" />
            <span className="hidden sm:inline">Shop</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPanel?.("leaderboard")}
            title="Leaderboard"
            aria-label="Leaderboard"
            className={cn(RANKS_BTN, "hidden justify-center sm:flex lg:flex-1 lg:px-2")}
          >
            <Trophy className="size-4 text-[#3f9e6c]" />
            <span className="hidden sm:inline">Ranks</span>
          </button>
          <TopBarMenu onOpenPanel={onOpenPanel} />

          {showPodium ? (
            <div className="pointer-events-none absolute right-3 top-[calc(100%+0.35rem)] hidden w-[15.5rem] sm:right-4 lg:block">
              <div className="pointer-events-auto">
                <MenuRail />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}