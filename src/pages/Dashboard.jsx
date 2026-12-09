import { BarChart3, Download, Printer, ShieldCheck, Skull, Target, Timer } from "lucide-react";
import { formatClock } from "@/game/format";
import { LEVELS } from "@/game/levels";
import { starsForClear, totalStars } from "@/lib/leveling";
import { downloadTableCsv } from "@/lib/backupFiles";
import { usePlayer } from "@/lib/PlayerContext";
import Panel from "@/components/dashboard/Panel";
import ProgressOverview from "@/components/dashboard/ProgressOverview";
import LevelProgress from "@/components/dashboard/LevelProgress";
import SessionSummary from "@/components/dashboard/SessionSummary";
import AchievementsPanel from "@/components/dashboard/AchievementsPanel";
import StatCard from "@/components/dashboard/StatCard";
import BestTimesChart from "@/components/dashboard/BestTimesChart";
import LevelTable from "@/components/dashboard/LevelTable";
import PlayerAvatar from "@/components/player/PlayerAvatar";
import AllPlayersPanels from "@/components/admin/AllPlayersPanels";
import ExportSqlButton from "@/components/admin/ExportSqlButton";

export default function Dashboard() {
  const { progress, loading, playerName, avatarUrl, user } = usePlayer();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  const best = progress?.best || {};
  const cleared = Object.keys(best).length;
  const unlocked = progress?.unlocked || 1;

  const exportPersonalCsv = () => {
    const rows = LEVELS.map((level, index) => {
      const entry = best[String(index)];
      return {
        level_number: index + 1,
        level_name: level.name,
        status: entry ? "cleared" : index < unlocked ? "unlocked" : "locked",
        best_time_seconds: entry?.time ?? "",
        deaths: entry?.deaths ?? "",
        stars: entry ? starsForClear(entry.deaths ?? 0) : 0,
      };
    });
    downloadTableCsv(`trickstep-${playerName}-progress`, rows);
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex min-w-0 items-center gap-3.5">
          <PlayerAvatar name={playerName} url={avatarUrl} className="size-14 text-lg" />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
              <span className="size-1.5 rounded-full bg-[#e85d4c]" />
              Game dashboard
            </p>
            <h1 className="mt-1 truncate font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {playerName}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={exportPersonalCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#3a2a24]/15 bg-[#fffaf0] px-3 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c]"
          >
            <Download className="size-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#3a2a24]/15 bg-[#fffaf0] px-3 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c]"
          >
            <Printer className="size-3.5" />
            Print Report
          </button>
        </div>
      </header>

      <ProgressOverview best={best} unlocked={unlocked} />

      <LevelProgress xp={progress?.xp || 0} cleared={cleared} stars={totalStars(best)} />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          icon={Target}
          label="Runs logged"
          value={progress?.total_runs || 0}
          sub="Clears written to the log"
          tone="coral"
        />
        <StatCard
          icon={Skull}
          label="Deaths"
          value={progress?.total_deaths || 0}
          sub="Times Pip fell for it"
          tone="plain"
        />
        <StatCard
          icon={Timer}
          label="Time played"
          value={formatClock(progress?.total_seconds || 0)}
          sub="Inside the traps"
          tone="sky"
        />
      </section>

      <Panel title="Best time by level" icon={BarChart3} hint="Seconds" bodyClassName="p-4 pt-2">
        {cleared > 0 ? (
          <BestTimesChart best={best} />
        ) : (
          <div className="flex h-[240px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#3a2a24]/18 text-center">
            <p className="text-sm text-[#7d6656]">Nothing plotted yet.</p>
            <p className="text-xs text-[#9a8271]">Clear a level and your curve starts here.</p>
          </div>
        )}
      </Panel>

      <LevelTable best={best} unlocked={unlocked} />

      <section className="grid gap-3 lg:grid-cols-2">
        <SessionSummary />
        <AchievementsPanel owned={progress?.achievements || []} />
      </section>

      {/* Admins also get the whole player base below their own numbers. */}
      {user?.role === "admin" ? (
        <section className="space-y-4 border-t border-[#3a2a24]/10 pt-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
                <ShieldCheck className="size-3.5 text-[#e85d4c]" />
                Admin view
              </p>
              <h2 className="mt-1 font-display text-lg font-bold tracking-tight">
                All players
              </h2>
            </div>
            <ExportSqlButton />
          </div>
          <AllPlayersPanels showTotals />
        </section>
      ) : null}
    </div>
  );
}