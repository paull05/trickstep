import { Sparkles, Trophy, Users } from "lucide-react";
import { usePlayer } from "@/lib/PlayerContext";
import { tierFor } from "@/lib/rank";
import StatCard from "@/components/dashboard/StatCard";
import RankBoard from "@/components/player/RankBoard";

export default function Leaderboard() {
  const { loading, position, rank, myRank } = usePlayer();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  const tier = tierFor(myRank?.level ?? 0);

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-3.5">
        <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-[#e8c56b] bg-[#fdf1d6] text-[#c98a1e]">
          <Trophy className="size-7" />
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
            <span className="size-1.5 rounded-full bg-[#e85d4c]" />
            Leaderboard
          </p>
          <h1 className="mt-1 truncate font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Global rank
          </h1>
          <p className="mt-1 text-[11px] text-[#7d6656]">
            Ranked by levels cleared, then runs and best times.
          </p>
        </div>
      </header>

      <section className="grid gap-2 sm:grid-cols-3">
        <StatCard icon={Trophy} label="Global rank" value={position ? `#${position}` : "—"} tone="mint" compact />
        <StatCard icon={Sparkles} label="Your tier" value={tier.label} tone="coral" compact />
        <StatCard icon={Users} label="Players ranked" value={rank.length} tone="sky" compact />
      </section>

      <RankBoard />
    </div>
  );
}