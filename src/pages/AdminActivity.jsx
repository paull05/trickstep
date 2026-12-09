import { useEffect, useState } from "react";
import { Activity, Download, History, LogIn, ShieldAlert, ShieldCheck, Wifi } from "lucide-react";
import { fetchAdminLogs } from "@/api/adminApi";
import { getRealtimeStatus, subscribeRealtime } from "@/lib/realtime";
import { usePlayer } from "@/lib/PlayerContext";
import { downloadTableCsv } from "@/lib/backupFiles";
import { toast } from "@/components/ui/use-toast";
import AdminGate from "@/components/admin/AdminGate";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";
import AccessLogList from "@/components/admin/AccessLogList";
import AccessLogFilters from "@/components/admin/AccessLogFilters";

const PAGE = 25;

export default function AdminActivity() {
  const { onlineCount } = usePlayer();
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [total, setTotal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [search, setSearch] = useState("");
  const [wsStatus, setWsStatus] = useState(() => getRealtimeStatus());
  const [pingResult, setPingResult] = useState(null);
  const [pinging, setPinging] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    fetchAdminLogs(PAGE, { event: view, search })
      .then((result) => {
        if (!alive) return;
        setEntries(result?.loginHistory ?? []);
        setTotal(result?.total ?? 0);
        setStats(result?.stats ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [view, search, refreshKey]);

  useEffect(() => {
    return subscribeRealtime((msg) => {
      if (msg?.type === "ws_status" && msg.payload?.status) {
        setWsStatus(msg.payload.status);
      } else if (msg?.type === "access_log") {
        setRefreshKey((n) => n + 1);
        if (msg.payload?.event === "failed_attempt") {
          toast({
            variant: "destructive",
            title: "Intruder attempt detected",
            description: `${msg.payload.email || "Unknown"} · ${msg.payload.ip_address || "unknown IP"} (${msg.payload.status_code || 401})`,
          });
        }
      }
    });
  }, []);

  const pingApi = async () => {
    setPinging(true);
    const t0 = performance.now();
    try {
      const response = await fetch("/api/health/ready", { cache: "no-store" });
      const ms = Math.round(performance.now() - t0);
      const body = await response.json().catch(() => null);
      setPingResult({
        ok: response.ok,
        status: response.status,
        ms,
        database: body?.database || (response.ok ? "available" : "unavailable"),
      });
    } catch {
      setPingResult({ ok: false, status: 0, ms: Math.round(performance.now() - t0), database: "unreachable" });
    } finally {
      setPinging(false);
    }
  };

  const exportLogsCsv = () => {
    if (!entries.length) return;
    downloadTableCsv(
      "security-access-log",
      entries.map((entry) => ({
        event: entry.event,
        email: entry.email || "",
        player_name: entry.player_name || "",
        role: entry.role || "",
        ip_address: entry.ip_address || "",
        auth_method: entry.auth_method || "",
        http_method: entry.request_method || "",
        path: entry.request_path || "",
        status_code: entry.status_code || "",
        latency_ms: entry.latency_ms ?? "",
        device: entry.device || "",
        detail: entry.detail || "",
        timestamp: entry.created_date || "",
      }))
    );
  };

  return (
    <AdminGate>
      <div className="space-y-4">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
              <ShieldCheck className="size-3.5 text-[#e85d4c]" />
              Admin · security
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Activity log
            </h1>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#8a7264]">
              Live monitoring of sign-ins, sign-ups, and intruder attempts stored in MySQL with IP
              address, timestamp, browser/device, HTTP path, status code, and latency.
            </p>
          </div>
          <button
            type="button"
            onClick={exportLogsCsv}
            disabled={!entries.length}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#3a2a24]/15 bg-[#fffaf0] px-3 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c] disabled:opacity-50"
          >
            <Download className="size-3.5" />
            Export Security CSV
          </button>
        </header>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6d4ba] bg-[#fffaf0] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3a2a24]">
              <Wifi className={wsStatus === "connected" ? "size-3.5 text-[#3f9e6c]" : "size-3.5 text-[#c98a1e]"} />
              WebSocket: <span className="capitalize">{wsStatus}</span> ({onlineCount} live)
            </span>
            {pingResult ? (
              <span className="font-mono text-[11px] text-[#7d6656]">
                HTTP {pingResult.status} · MySQL {pingResult.database} · {pingResult.ms} ms
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={pingApi}
            disabled={pinging}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#3a2a24]/15 bg-[#fdf3e3] px-3 text-[11px] font-semibold text-[#3a2a24] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c] disabled:opacity-50"
          >
            <Activity className="size-3.5" />
            {pinging ? "Pinging…" : "Ping API & MySQL"}
          </button>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={LogIn}
            label="Sign-ins"
            value={stats?.signIns ?? 0}
            sub="Successful entries"
            tone="mint"
          />
          <StatCard
            icon={ShieldAlert}
            label="Intruders"
            value={stats?.intruders ?? 0}
            sub="Rejected attempts"
            tone="coral"
          />
          <StatCard
            icon={History}
            label="Last 24 hours"
            value={stats?.recent ?? 0}
            sub="Intruders in 24h"
            tone="sky"
          />
          <StatCard
            icon={ShieldCheck}
            label="Records"
            value={(stats?.signIns ?? 0) + (stats?.signUps ?? 0) + (stats?.intruders ?? 0)}
            sub={`${stats?.signUps ?? 0} sign-ups included`}
            tone="plain"
          />
        </section>

        <Panel
          title="Access log"
          icon={History}
          hint={
            loading
              ? "Loading"
              : `${entries.length} of ${total ?? "—"} records`
          }
          bodyClassName="game-scroll max-h-[max(16rem,calc(100dvh-24rem))] overflow-y-auto overscroll-contain"
          action={
            <AccessLogFilters
              value={view}
              onChange={setView}
              query={query}
              onQuery={setQuery}
              onRefresh={() => setRefreshKey((n) => n + 1)}
              busy={loading}
            />
          }
        >
          <AccessLogList entries={entries} loading={loading} />
        </Panel>
      </div>
    </AdminGate>
  );
}
