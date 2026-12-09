import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gem,
  History,
  Mail,
  RotateCcw,
  Skull,
  Target,
  Timer,
  Trash2,
  Trophy,
  Unlock,
} from "lucide-react";
import {
  deleteAdminPlayer,
  fetchAdminPlayer,
  resetAdminPlayer,
  resetAdminPlayerMfa,
  rewardAdminPlayer,
  unlockAdminPlayer,
  verifyAdminPlayer,
} from "@/api/adminApi";
import { LEVELS } from "@/game/levels";
import { formatAgo, formatClock, formatTime } from "@/game/format";
import { tierFor } from "@/lib/rank";
import { usePlayer } from "@/lib/PlayerContext";
import { toast } from "@/components/ui/use-toast";
import AdminGate from "@/components/admin/AdminGate";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";
import PlayerAvatar from "@/components/player/PlayerAvatar";
import RecentActivity from "@/components/admin/RecentActivity";
import AdminMessageForm from "@/components/admin/AdminMessageForm";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminPlayer({ playerId, onBack }) {
  const { id: routeId } = useParams();
  const id = playerId || routeId;
  const navigate = useNavigate();
  const { user } = usePlayer();
  const senderName = user?.username || user?.full_name || user?.email?.split("@")[0] || "Admin";
  const [player, setPlayer] = useState(null);
  const [runs, setRuns] = useState(null);
  const [loginHistory, setLoginHistory] = useState([]);
  const [avatar, setAvatar] = useState(null);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const result = await fetchAdminPlayer(id);
    setPlayer({
      ...result.player,
      best: Object.fromEntries(
        result.runs
          .filter((run) => run.is_best)
          .map((run) => [String(run.level_index), { time: Number(run.time_seconds), deaths: Number(run.deaths) }])
      ),
    });
    setRuns(result.runs);
    setLoginHistory(result.loginHistory || []);
    setAvatar(result.player.avatar_uri || null);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (key, fn, message) => {
    if (!player) return;
    setBusy(key);
    try {
      await fn();
      await load();
      toast({ title: message });
    } catch (err) {
      toast({ variant: "destructive", title: "Action failed", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const deletePlayer = async () => {
    if (!player) return;
    setBusy("delete");
    try {
      await deleteAdminPlayer(player.id);
      toast({ title: "Player deleted" });
      if (onBack) onBack();
      else navigate("/admin");
    } catch (err) {
      toast({ variant: "destructive", title: "Could not delete", description: err.message });
    } finally {
      setBusy("");
    }
  };

  if (player === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  const cleared = player.levels_cleared || Object.keys(player.best || {}).length;
  const best = player.best || {};
  const tier = tierFor(cleared);

  return (
    <AdminGate>
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => (onBack ? onBack() : navigate("/admin"))}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7d6656] transition-colors hover:text-[#e85d4c]"
        >
          <ArrowLeft className="size-3.5" />
          All players
        </button>

        <section className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-4 sm:p-5">
          <div className="flex items-center gap-3 sm:gap-4">
            <PlayerAvatar
              name={player.player_name}
              url={avatar}
              className="size-12 shrink-0 text-base sm:size-14 sm:text-lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-xl font-bold tracking-tight sm:text-2xl">
                  {player.player_name || "Player"}
                </h1>
                <span
                  className={
                    player.emailVerifiedAt
                      ? "rounded-md border border-[#3f9e6c]/40 bg-[#3f9e6c]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2f7d55]"
                      : "rounded-md border border-[#c98a1e]/40 bg-[#fdf1d6] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9c6912]"
                  }
                >
                  {player.emailVerifiedAt ? "Verified" : "Unverified"}
                </span>
                {(player.totpEnabled || player.twoFactorEnabled) ? (
                  <span className="rounded-md border border-[#7f6be0]/40 bg-[#efeafc] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5f4a9e]">
                    {player.totpEnabled ? "TOTP MFA" : "2-Step"}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8a7264]">
                <span>{player.email}</span>
                <span>·</span>
                <span className="font-semibold uppercase tracking-wider" style={{ color: tier.tone }}>
                  {tier.label}
                </span>
                <span>·</span>
                <span>{player.coins || 0} coins · {player.dias || 0} dias</span>
                <span>·</span>
                <span>Last seen {formatAgo(player.last_played_at || player.updated_date)}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {!player.emailVerifiedAt ? (
              <button
                type="button"
                onClick={() => act("verify", () => verifyAdminPlayer(player.id), "Account email verified")}
                disabled={Boolean(busy)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#3f9e6c]/40 bg-[#3f9e6c]/10 px-3 text-xs font-semibold text-[#2f7d55] transition-colors hover:bg-[#3f9e6c]/20 disabled:opacity-40"
              >
                <CheckCircle2 className="size-3.5" />
                {busy === "verify" ? "Verifying…" : "Verify email"}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => act("unlock", () => unlockAdminPlayer(player.id), "All 20 levels unlocked")}
              disabled={Boolean(busy) || (player.unlocked || 1) >= LEVELS.length}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#3a2a24]/18 px-3 text-xs font-semibold text-[#7d6656] transition-colors hover:bg-[#3a2a24]/[0.06] disabled:opacity-40"
            >
              <Unlock className="size-3.5" />
              {busy === "unlock" ? "Unlocking…" : "Unlock all levels"}
            </button>

            <button
              type="button"
              onClick={() => act("coins", () => rewardAdminPlayer(player.id, { coins: 500 }), "Granted +500 coins")}
              disabled={Boolean(busy)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#c98a1e]/35 bg-[#fdf1d6] px-3 text-xs font-semibold text-[#9c6912] transition-colors hover:brightness-95 disabled:opacity-40"
            >
              <Coins className="size-3.5" />
              +500 coins
            </button>

            <button
              type="button"
              onClick={() => act("dias", () => rewardAdminPlayer(player.id, { diamonds: 10 }), "Granted +10 dias")}
              disabled={Boolean(busy)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#3f86bb]/35 bg-[#e8f2fb] px-3 text-xs font-semibold text-[#2f6d9e] transition-colors hover:brightness-95 disabled:opacity-40"
            >
              <Gem className="size-3.5" />
              +10 dias
            </button>

            {(player.totpEnabled || player.twoFactorEnabled) ? (
              <button
                type="button"
                onClick={() => act("mfa", () => resetAdminPlayerMfa(player.id), "Player MFA reset")}
                disabled={Boolean(busy)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#7f6be0]/40 bg-[#efeafc] px-3 text-xs font-semibold text-[#5f4a9e] transition-colors hover:brightness-95 disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" />
                {busy === "mfa" ? "Resetting MFA…" : "Reset MFA"}
              </button>
            ) : null}

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d9483a]/40 bg-[#d9483a]/10 px-3 text-xs font-semibold text-[#c24436] transition-colors hover:bg-[#d9483a]/20 disabled:opacity-50"
                >
                  <RotateCcw className="size-3.5" />
                  {busy === "reset" ? "Resetting…" : "Reset progress"}
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-[#e6d4ba] bg-[#fdf3e3]">
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset {player.player_name}&apos;s progress?</AlertDialogTitle>
                  <AlertDialogDescription className="text-[#7d6656]">
                    This deletes every run they logged and sends them back to level 1. It cannot be
                    undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-[#3a2a24]/15 bg-transparent text-[#7d6656]">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => act("reset", () => resetAdminPlayer(player.id), "Player progress reset")}
                    className="bg-[#d9483a] text-[#fff8f2] hover:bg-[#e85d4c]"
                  >
                    Reset progress
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {(player.totpEnabled || player.twoFactorEnabled) ? (
              <button
                type="button"
                onClick={() => act("mfa", () => resetAdminPlayerMfa(player.id), "Player MFA reset")}
                disabled={Boolean(busy)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#7f6be0]/40 bg-[#efeafc] px-3 text-xs font-semibold text-[#5f4a9e] transition-colors hover:brightness-95 disabled:opacity-40"
              >
                <RotateCcw className="size-3.5" />
                {busy === "mfa" ? "Resetting MFA…" : "Reset MFA"}
              </button>
            ) : null}

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d9483a]/40 px-3 text-xs font-semibold text-[#c24436] transition-colors hover:bg-[#d9483a]/15 disabled:opacity-50"
                >
                  <Trash2 className="size-3.5" />
                  {busy === "delete" ? "Deleting…" : "Delete player"}
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="border-[#e6d4ba] bg-[#fdf3e3]">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {player.player_name}?</AlertDialogTitle>
                  <AlertDialogDescription className="text-[#7d6656]">
                    This removes their account, saved progress, and every run they logged. This
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-[#3a2a24]/15 bg-transparent text-[#7d6656]">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={deletePlayer}
                    className="bg-[#d9483a] text-[#fff8f2] hover:bg-[#e85d4c]"
                  >
                    Delete player
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={Trophy}
            label="Levels cleared"
            value={`${cleared} / ${LEVELS.length}`}
            sub={`${player.unlocked || 1} unlocked`}
            tone="coral"
          />
          <StatCard
            icon={Target}
            label="Runs"
            value={player.total_runs || 0}
            sub="Total clears logged"
            tone="mint"
          />
          <StatCard
            icon={Skull}
            label="Deaths"
            value={player.total_deaths || 0}
            sub="Falls across all runs"
            tone="plain"
          />
          <StatCard
            icon={Timer}
            label="Time played"
            value={formatClock(player.total_seconds || 0)}
            sub="Combined play time"
            tone="sky"
          />
        </section>

        <Panel title="Message player" icon={Mail} hint="In-app inbox">
          <AdminMessageForm player={player} senderName={senderName} />
        </Panel>

        <Panel title="Login & IP history" icon={History} hint={`${loginHistory.length} events`}>
          {loginHistory.length ? (
            <ul className="divide-y divide-[#3a2a24]/5">
              {loginHistory.slice(0, 15).map((entry, idx) => (
                <li key={`${entry.createdAt}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-[#3a2a24]">
                      {entry.outcome === "success" ? "Sign in" : entry.outcome === "pending_verification" ? "Sign up" : "Intruder / failed"}
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-[#7d6656]">{entry.ipAddress || "unknown"}</span>
                    {entry.detail ? <p className="truncate text-[11px] text-[#9a8271]">{entry.detail}</p> : null}
                  </div>
                  <span className="shrink-0 text-[11px] text-[#8a7264]">{formatAgo(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-center text-xs text-[#7d6656]">No login records yet.</p>
          )}
        </Panel>

        <Panel title="Level bests" icon={Trophy} hint={`${Object.keys(best).length} recorded`}>
          <ul className="divide-y divide-[#3a2a24]/5">
            {LEVELS.map((level, index) => {
              const entry = best[String(index)];
              const done = index < cleared || Boolean(entry);
              return (
                <li key={level.index ?? index} className="flex items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4">
                  <span className="w-5 shrink-0 text-center text-[11px] tabular-nums text-[#4d5768]">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[#3a2a24]">{level.name}</div>
                    <div className="truncate text-[11px] text-[#9a8271]">{level.subtitle}</div>
                  </div>
                  <span
                    className={
                      done
                        ? "shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#3f9e6c]"
                        : "shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#4d5768]"
                    }
                  >
                    {done ? "Cleared" : "Locked"}
                  </span>
                  <span className="w-16 shrink-0 text-right font-display text-sm font-semibold tabular-nums text-[#7d6656] sm:w-20">
                    {entry ? formatTime(entry.time) : "—"}
                  </span>
                  <span className="hidden w-16 shrink-0 text-right text-[11px] tabular-nums text-[#9a8271] sm:block">
                    {entry ? `${entry.deaths || 0}d` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Recent runs" icon={Timer} hint={runs ? `${runs.length} shown` : "Loading"}>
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
