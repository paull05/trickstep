import { useCallback, useEffect, useMemo, useState } from "react";
import { History, Search, ShieldCheck, Skull, Target, Timer, Users } from "lucide-react";
import AdminGate from "@/components/admin/AdminGate";
import { formatClock } from "@/game/format";
import { rankLookup } from "@/lib/rank";
import { usePlayer } from "@/lib/PlayerContext";
import { fetchAdminPlayers, fetchAdminStats } from "@/api/adminApi";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";
import PlayersTable from "@/components/admin/PlayersTable";
import RecentActivity from "@/components/admin/RecentActivity";
import SqlExportPanel from "@/components/admin/SqlExportPanel";
import AllPlayersPanels from "@/components/admin/AllPlayersPanels";
import AdminPlayer from "@/pages/AdminPlayer";

const PAGE_SIZE = 25;
const photoKey = (name) => String(name || "").replace(/\s+/g, " ").trim().toLowerCase();

export default function AdminStats() {
  const { user, rank } = usePlayer();
  const isAdmin = user?.role === "admin";

  const [players, setPlayers] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totals, setTotals] = useState(null);
  const [runs, setRuns] = useState(null);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let alive = true;

    const load = async () => {
      const [page, stats] = await Promise.all([
        fetchAdminPlayers({ limit: PAGE_SIZE, search }),
        fetchAdminStats(),
      ]);
      if (!alive) return;
      setPlayers(page.players || []);
      setCursor(page.offset + page.limit < page.total ? page.offset + page.limit : null);
      setHasMore(page.offset + page.limit < page.total);
      setTotals({
        count: stats.totalPlayers,
        sum_total_runs: stats.totalRuns,
        sum_total_deaths: stats.totalDeaths,
        sum_total_seconds: stats.totalSeconds,
      });
      setRuns(stats.recentRuns || []);
    };

    load().catch(() => {});

    return () => {
      alive = false;
    };
  }, [isAdmin, search]);

  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchAdminPlayers({ limit: PAGE_SIZE, offset: cursor, search });
      setPlayers((prev) => [...(prev || []), ...(page.players || [])]);
      const next = page.offset + page.limit;
      setCursor(next < page.total ? next : null);
      setHasMore(next < page.total);
    } finally {
      setLoadingMore(false);
    }
  }, [cursor, loadingMore, search]);

  const avatars = useMemo(() => {
    const map = {};
    for (const p of players || []) {
      if (p.player_name && p.avatar_uri) map[photoKey(p.player_name)] = p.avatar_uri;
    }
    return map;
  }, [players]);

  const rankOf = useMemo(() => rankLookup(rank || []), [rank]);

  if (selectedId) {
    return <AdminPlayer playerId={selectedId} onBack={() => setSelectedId(null)} />;
  }

  return (
    <AdminGate>
      <div className="space-y-4">
        <header>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
            <ShieldCheck className="size-3.5 text-[#e85d4c]" />
            Admin
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            All player stats
          </h1>
          <p className="mt-1 text-xs text-[#8a7264]">
            Signed in as {user?.email} · full player management, exports, and analytics
          </p>
        </header>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Users}
            label="Players"
            value={totals?.count ?? 0}
            sub="Accounts with saved progress"
            tone="coral"
          />
          <StatCard
            icon={Target}
            label="Runs logged"
            value={totals?.sum_total_runs ?? 0}
            sub="Clears across all players"
            tone="mint"
          />
          <StatCard
            icon={Skull}
            label="Deaths"
            value={totals?.sum_total_deaths ?? 0}
            sub="Falls across all runs"
            tone="plain"
          />
          <StatCard
            icon={Timer}
            label="Time played"
            value={formatClock(totals?.sum_total_seconds || 0)}
            sub="Combined play time"
            tone="sky"
          />
        </section>

        <SqlExportPanel />

        <Panel
          title="Players"
          icon={Users}
          hint={players ? `${players.length} shown` : "Loading"}
          action={
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3 -translate-y-1/2 text-[#8a7264]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search player or email"
                className="h-8 w-44 rounded-lg border border-[#3a2a24]/15 bg-[#fffaf0] pl-7 pr-2.5 text-xs text-[#3a2a24] outline-none placeholder:text-[#9a8271] focus:border-[#e85d4c]"
              />
            </div>
          }
        >
          {players ? (
            <PlayersTable
              players={players}
              avatars={avatars}
              rankOf={rankOf}
              hasMore={hasMore}
              loadingMore={loadingMore}
              onLoadMore={loadMore}
              onSelect={setSelectedId}
            />
          ) : (
            <div className="flex min-h-[160px] items-center justify-center">
              <div className="size-6 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
            </div>
          )}
        </Panel>

        <AllPlayersPanels />

        <Panel title="Latest runs" icon={History} hint="All players">
          {runs ? (
            <RecentActivity runs={runs} />
          ) : (
            <div className="flex min-h-[140px] items-center justify-center">
              <div className="size-6 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
            </div>
          )}
        </Panel>
      </div>
    </AdminGate>
  );
}
