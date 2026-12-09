import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Database,
  FileSpreadsheet,
  Gamepad2,
  Layers,
  Network,
  ShieldCheck,
} from "lucide-react";
import { fetchMyRuns } from "@/api/runsApi";
import { fetchPublicRunSummary } from "@/api/sessionsApi";
import { LEVELS } from "@/game/levels";
import { usePlayer } from "@/lib/PlayerContext";
import Panel from "@/components/dashboard/Panel";
import SubjectCard from "@/components/project/SubjectCard";
import RecoverySection from "@/components/project/RecoverySection";
import SqlSchema from "@/components/project/SqlSchema";

const SUBJECTS = [
  {
    icon: Gamepad2,
    tone: "coral",
    kicker: "Game development",
    title: "A custom Canvas 2D engine",
    body: "Built from scratch with a fixed-step physics loop, responsive controls, and twenty handcrafted stages of traps, saws, lasers, and checkpoints.",
    points: [
      "Simulation runs on a fixed 1/60s step (MAX_STEPS = 5) with leftover frame time carried over, keeping jump physics identical on 60Hz and 144Hz displays.",
      "Responsive platformer feel: asymmetric gravity, 0.1s coyote time, 0.13s jump buffer, variable jump cut, and AABB collision detection.",
      "Explicit state machine (menu → playing → paused → complete) keeps input, Web Audio, skins, and MySQL saving synchronized.",
    ],
  },
  {
    icon: Database,
    tone: "mint",
    kicker: "Database (MySQL)",
    title: "Normalized InnoDB schema",
    body: "Eighteen relational MySQL tables plus SQL views (vw_global_leaderboard, vw_player_summary) separating identity, player progress, runs, sessions, shop skins, and security logs.",
    points: [
      "3NF normalization with Primary Keys, Foreign Keys (ON DELETE CASCADE / SET NULL), composite keys (level_bests), and CHECK constraints.",
      "Prepared statements via mysql2 prevent SQL injection on every route.",
      "ACID transactions with row-level locking (SELECT ... FOR UPDATE) protect coin balances, skin purchases, daily rewards, and run updates.",
      "Repeatable SQL migrations and importable .sql dumps compatible with XAMPP MariaDB / MySQL 8.",
    ],
  },
  {
    icon: FileSpreadsheet,
    tone: "sky",
    kicker: "Information management",
    title: "The full information life cycle",
    body: "Play data is captured, validated, stored, retrieved, audited, and exported — one continuous pipeline.",
    points: [
      "Capture & validation: clear time, deaths, and active session seconds are validated with Zod; the server computes coins, XP, and personal bests.",
      "Retrieval & analytics: dashboard charts, per-level best table, and paginated run history with level filtering.",
      "Reporting & recovery: CSV exports per table, full .sql MySQL dump, and transactional JSON backup snapshots.",
    ],
  },
  {
    icon: Network,
    tone: "amber",
    kicker: "Networking 2",
    title: "Client–server REST + WebSockets",
    body: "The React client is stateless; every read and write goes through our Express API over HTTP/JSON and live WebSocket (/ws) channels.",
    points: [
      "HttpOnly, SameSite=Lax session cookies store SHA-256 token hashes in MySQL; roles (admin vs user) are enforced on the server.",
      "Users vs. Intruders monitoring: sign-ins, sign-ups, failed logins, brute-force cooldowns (429), and unauthorized admin probes (403) are logged with IP, timestamp, device, HTTP path, status, and latency.",
      "Real-time WebSocket broadcasts push live online counts, leaderboard updates, and security alerts to admins.",
      "Two-step verification for new accounts and optional sign-in verification plus rate limiting.",
    ],
  },
];

const FLOW = [
  { label: "Browser", detail: "React + Canvas 2D" },
  { label: "HTTP / WS", detail: "REST JSON + WebSockets" },
  { label: "Express API", detail: "Auth, Zod & Intruder guard" },
  { label: "MySQL 8 / XAMPP", detail: "InnoDB + Transactions" },
];

function Stat({ label, value, hint }) {
  return (
    <div className="border border-[#3a2a24]/8 bg-[#efe0c8] p-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9a8271]">
        {label}
      </div>
      <div className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-[#3a2a24]">
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-[#9a8271]">{hint}</div>
    </div>
  );
}

export default function Project() {
  const { user, progress, rank } = usePlayer();
  const [totals, setTotals] = useState(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    Promise.all([fetchPublicRunSummary(), fetchMyRuns({ limit: 1 })])
      .then(([summary, mine]) => {
        if (alive) setTotals({ all: summary.runs, mine: mine.total });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  return (
    <div className="space-y-4">
      <header>
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9a8271]">
          <span className="size-1.5 rounded-full bg-[#e85d4c]" />
          Project documentation
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          One build, four subjects
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#9a8271]">
          Trickstep is a self-hosted Express + MySQL system covering game development, database,
          information management, and Networking&nbsp;2.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="MySQL Tables" value="18" hint="+ 2 aggregate views" />
        <Stat label="Levels" value={LEVELS.length} hint="Handcrafted stages" />
        <Stat
          label="Runs stored"
          value={totals ? totals.all : "—"}
          hint={totals ? `${totals.mine} from your account` : "Counting records"}
        />
        <Stat
          label="Ranked players"
          value={rank.length || "—"}
          hint={progress?.levels_cleared ? `${progress.levels_cleared} cleared by you` : "Aggregate query"}
        />
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        {SUBJECTS.map((subject) => (
          <SubjectCard key={subject.kicker} {...subject} />
        ))}
      </section>

      <RecoverySection />

      <SqlSchema />

      <Panel title="Request flow" icon={Layers} hint="Networking 2" bodyClassName="p-4">
        <div className="grid gap-2 sm:grid-cols-4">
          {FLOW.map((step, i) => (
            <div
              key={step.label}
              className="relative border border-[#3a2a24]/8 bg-[#3a2a24]/[0.02] px-3.5 py-3"
            >
              <div className="font-display text-[13px] font-bold tracking-tight text-[#3a2a24]">
                {step.label}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-[#9a8271]">{step.detail}</div>
              {i < FLOW.length - 1 ? (
                <ArrowRight className="absolute -right-2.5 top-1/2 hidden size-3.5 -translate-y-1/2 text-[#bda890] sm:block" />
              ) : null}
            </div>
          ))}
        </div>
      </Panel>

      <section className="flex flex-wrap items-start gap-2.5 border border-[#3a2a24]/8 bg-[#efe0c8] px-5 py-4">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#3f9e6c]" />
        <p className="flex-1 text-[13px] leading-relaxed text-[#9a8271]">
          Player records are isolated by authenticated session identity on the Express server, so an
          account can only read and submit its own runs while administrators monitor security logs.
        </p>
        <Link
          to="/activity"
          className="inline-flex h-9 items-center gap-1.5 border border-[#3a2a24]/10 bg-[#3a2a24]/[0.04] px-3 text-xs font-semibold text-[#4a372f] transition-colors hover:border-[#3a2a24]/20 hover:text-[#e85d4c]"
        >
          <Database className="size-3.5" />
          See the records
        </Link>
      </section>
    </div>
  );
}
