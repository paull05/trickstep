import { useEffect, useState } from "react";
import { Clock, Hourglass, Timer } from "lucide-react";
import { fetchPlaySessionSummary } from "@/api/sessionsApi";
import { usePlayer } from "@/lib/PlayerContext";
import { formatAgo, formatClock } from "@/game/format";
import Panel from "./Panel";
import StatCard from "./StatCard";

// How long the player actually plays: one PlaySession record per visit, so the
// total, the average and the recent visits all come from the database.
export default function SessionSummary() {
  const { user } = usePlayer();
  const [sessions, setSessions] = useState([]);
  const [totals, setTotals] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    fetchPlaySessionSummary()
      .then((result) => {
        if (!alive) return;
        setSessions(result.sessions ?? []);
        setTotals({
          total: Math.round(result.total || 0),
          avg: Math.round(result.average || 0),
          count: result.count || 0,
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  return (
    <Panel title="Play sessions" icon={Hourglass} hint="Duration" bodyClassName="p-4 space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <StatCard
          icon={Timer}
          label="Total"
          value={totals ? formatClock(totals.total) : "—"}
          sub="Active time"
          tone="coral"
          compact
        />
        <StatCard
          icon={Clock}
          label="Sessions"
          value={totals ? totals.count : "—"}
          sub="Visits logged"
          tone="sky"
          compact
        />
        <StatCard
          icon={Hourglass}
          label="Average"
          value={totals ? formatClock(totals.avg) : "—"}
          sub="Per session"
          tone="mint"
          compact
        />
      </div>

      {sessions.length ? (
        <ul className="divide-y divide-[#3a2a24]/8 rounded-xl border border-[#3a2a24]/8 bg-[#fdf3e3]">
          {sessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
            >
              <span className="truncate text-[#7d6656]">
                {formatAgo(session.started_at || session.created_date)}
              </span>
              <span className="shrink-0 font-display font-semibold tabular-nums text-[#3a2a24]">
                {formatClock(session.seconds || 0)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-[#3a2a24]/15 px-3.5 py-4 text-center text-xs text-[#9a8271]">
          Your first session is logged the next time you leave the game.
        </p>
      )}
    </Panel>
  );
}