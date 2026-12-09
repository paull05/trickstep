import { useEffect, useState } from "react";
import { BarChart3, Skull, Target, Timer, UserPlus, Users } from "lucide-react";
import { formatClock } from "@/game/format";
import { loadAdminOverview } from "@/lib/adminOverview";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";
import ClearsByLevelChart from "./ClearsByLevelChart";
import NewestPlayers from "./NewestPlayers";

function Spinner() {
  return (
    <div className="flex min-h-[140px] items-center justify-center">
      <div className="size-6 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
    </div>
  );
}

// The all-players half of an admin's dashboard: the totals across every account,
// the campaign's clear counts, and the newest sign-ups. Shared by both the
// player dashboard and the admin page so the numbers can never drift apart.
export default function AllPlayersPanels({ showTotals = false }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    loadAdminOverview()
      .then((d) => {
        if (alive) setData(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const totals = data?.totals;

  return (
    <div className="space-y-4">
      {showTotals ? (
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Users}
            label="All players"
            value={data ? totals?.count ?? 0 : "—"}
            sub="Accounts with saved progress"
            tone="coral"
          />
          <StatCard
            icon={Target}
            label="Runs logged"
            value={data ? totals?.sum_total_runs ?? 0 : "—"}
            sub="Clears across every player"
            tone="mint"
          />
          <StatCard
            icon={Skull}
            label="Deaths"
            value={data ? totals?.sum_total_deaths ?? 0 : "—"}
            sub="Falls across all runs"
            tone="plain"
          />
          <StatCard
            icon={Timer}
            label="Time played"
            value={data ? formatClock(totals?.sum_total_seconds || 0) : "—"}
            sub="Combined play time"
            tone="sky"
          />
        </section>
      ) : null}

      <Panel title="Clears per level" icon={BarChart3} hint="All players" bodyClassName="p-4 pt-2">
        {data ? <ClearsByLevelChart clears={data.clears} /> : <Spinner />}
      </Panel>

      <Panel title="Newest players" icon={UserPlus} hint="Last 5">
        {data ? <NewestPlayers players={data.newest} /> : <Spinner />}
      </Panel>
    </div>
  );
}