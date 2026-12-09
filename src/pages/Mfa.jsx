import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  Laptop,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import {
  disableTotp,
  enableTotp,
  fetchActiveSessions,
  getTwoFactorStatus,
  regenerateRecoveryCodes,
  revokeActiveSession,
  setTwoFactorEnabled,
  setupTotp,
} from "@/api/authApi";
import { useAuth } from "@/lib/AuthContext";
import AuthLayout from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { formatAgo } from "@/game/format";

function shortAgent(ua = "") {
  if (!ua) return "Unknown browser";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}

export default function Mfa() {
  const { isAuthenticated, user, checkUserAuth } = useAuth();
  const [status, setStatus] = useState({ enabled: false, totpEnabled: false, recoveryCount: 0 });
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [totpDraft, setTotpDraft] = useState(null);
  const [totpCode, setTotpCode] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    try {
      const [mfaRes, sessRes] = await Promise.all([getTwoFactorStatus(), fetchActiveSessions()]);
      setStatus({
        enabled: Boolean(mfaRes?.enabled),
        totpEnabled: Boolean(mfaRes?.totpEnabled),
        recoveryCount: Number(mfaRes?.recoveryCount || 0),
      });
      setSessions(Array.isArray(sessRes) ? sessRes : []);
    } catch {
      // ignore transient load failure
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const toggleLocalCode = async (next) => {
    setBusy("2fa");
    try {
      const res = await setTwoFactorEnabled(next);
      setStatus((prev) => ({ ...prev, enabled: Boolean(res?.enabled) }));
      await checkUserAuth();
      toast({
        title: next ? "6-digit sign-in code enabled" : "6-digit sign-in code disabled",
      });
    } catch (err) {
      toast({ variant: "destructive", title: "Could not update", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const startTotpSetup = async () => {
    setBusy("setup");
    try {
      const draft = await setupTotp();
      setTotpDraft(draft);
      setTotpCode("");
    } catch (err) {
      toast({ variant: "destructive", title: "Setup failed", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const confirmTotpEnable = async (event) => {
    event.preventDefault();
    if (!totpDraft?.secret) return;
    setBusy("enable");
    try {
      const res = await enableTotp({ secret: totpDraft.secret, code: totpCode.trim() });
      setRecoveryCodes(res?.recoveryCodes || []);
      setTotpDraft(null);
      setTotpCode("");
      await Promise.all([loadAll(), checkUserAuth()]);
      toast({
        title: "Authenticator app enabled",
        description: "Save your 6 backup recovery codes below.",
      });
    } catch (err) {
      toast({ variant: "destructive", title: "Invalid code", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const handleDisableTotp = async (event) => {
    event.preventDefault();
    setBusy("disable");
    try {
      await disableTotp({ code: disableCode.trim() });
      setDisableCode("");
      setRecoveryCodes([]);
      await Promise.all([loadAll(), checkUserAuth()]);
      toast({ title: "Authenticator app disabled" });
    } catch (err) {
      toast({ variant: "destructive", title: "Could not disable", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const handleRegenerateCodes = async () => {
    setBusy("regen");
    try {
      const res = await regenerateRecoveryCodes();
      setRecoveryCodes(res?.recoveryCodes || []);
      await loadAll();
      toast({ title: "New backup recovery codes generated" });
    } catch (err) {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const handleRevokeSession = async (sessionId) => {
    setBusy(sessionId);
    try {
      await revokeActiveSession(sessionId);
      await loadAll();
      toast({ title: "Device session signed out" });
    } catch (err) {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    } finally {
      setBusy("");
    }
  };

  const copySecret = async () => {
    if (!totpDraft?.secret) return;
    await navigator.clipboard.writeText(totpDraft.secret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  if (!isAuthenticated) {
    return (
      <AuthLayout
        icon={ShieldCheck}
        title="Security & MFA"
        subtitle="Sign in first to manage multi-factor authentication and active sessions."
      >
        <Button asChild className="w-full h-11">
          <Link to="/login?returnTo=/mfa">Sign in</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={ShieldCheck}
      title="Security & MFA"
      subtitle={`${user?.email || "Account"} · ${user?.role === "admin" ? "Administrator" : "Runner"}`}
      footer={
        <Link to="/settings" className="text-primary font-medium hover:underline">
          <ArrowLeft className="w-3 h-3 inline mr-1" />Back to Settings
        </Link>
      }
    >
      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-2.5">
                <Smartphone className="mt-0.5 size-4 shrink-0 text-[#e85d4c]" />
                <div>
                  <p className="text-sm font-semibold text-[#3a2a24]">
                    Authenticator App (TOTP)
                  </p>
                  <p className="mt-0.5 text-xs text-[#7d6656]">
                    Works with Google Authenticator, Microsoft Authenticator, or Authy (RFC 6238).
                  </p>
                </div>
              </div>
              <span
                className={
                  status.totpEnabled
                    ? "shrink-0 rounded-md bg-[#3f9e6c]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2f7d55]"
                    : "shrink-0 rounded-md bg-[#3a2a24]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7d6656]"
                }
              >
                {status.totpEnabled ? "Active" : "Off"}
              </span>
            </div>

            {!status.totpEnabled && !totpDraft ? (
              <Button
                type="button"
                onClick={startTotpSetup}
                disabled={Boolean(busy)}
                className="w-full h-10 bg-gradient-to-b from-[#f2836d] to-[#d9483a] text-xs font-bold text-[#fff8f2]"
              >
                {busy === "setup" ? <Loader2 className="size-3.5 mr-1.5 animate-spin" /> : <KeyRound className="size-3.5 mr-1.5" />}
                Set up Authenticator App
              </Button>
            ) : null}

            {totpDraft ? (
              <form onSubmit={confirmTotpEnable} className="space-y-2.5 border-t border-[#e6d4ba] pt-3">
                <p className="text-[11px] text-[#5c4438]">
                  1. Open your Authenticator app → choose <strong>Enter a setup key</strong> → paste this key:
                </p>
                <div className="flex items-center gap-2 rounded-lg border border-[#dcc6a8] bg-[#fffaf0] px-2.5 py-2">
                  <code className="flex-1 break-all font-mono text-[11px] font-bold text-[#3a2a24]">
                    {totpDraft.secret}
                  </code>
                  <button
                    type="button"
                    onClick={copySecret}
                    className="inline-flex h-7 items-center gap-1 rounded border border-[#dcc6a8] bg-[#fdf3e3] px-2 text-[10px] font-semibold text-[#5c4438]"
                  >
                    {copiedSecret ? <Check className="size-3 text-[#3f9e6c]" /> : <Copy className="size-3" />}
                    {copiedSecret ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="text-[11px] text-[#5c4438]">
                  2. Enter the 6-digit code shown in your app to verify:
                </p>
                <div className="flex gap-2">
                  <Input
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="123456"
                    maxLength={6}
                    className="h-10 font-mono text-center tracking-[0.25em]"
                    required
                  />
                  <Button type="submit" disabled={busy === "enable" || totpCode.length < 6} className="h-10 px-4 text-xs">
                    {busy === "enable" ? <Loader2 className="size-3.5 animate-spin" /> : "Verify"}
                  </Button>
                </div>
              </form>
            ) : null}

            {status.totpEnabled ? (
              <div className="space-y-2.5 border-t border-[#e6d4ba] pt-3">
                <div className="flex items-center justify-between text-xs text-[#5c4438]">
                  <span>Backup recovery codes remaining: <strong>{status.recoveryCount}</strong></span>
                  <button
                    type="button"
                    onClick={handleRegenerateCodes}
                    disabled={Boolean(busy)}
                    className="inline-flex items-center gap-1 font-semibold text-[#d9483a] hover:underline"
                  >
                    <RefreshCw className="size-3" /> Regenerate
                  </button>
                </div>
                <form onSubmit={handleDisableTotp} className="flex gap-2">
                  <Input
                    value={disableCode}
                    onChange={(e) => setDisableCode(e.target.value)}
                    placeholder="6-digit or recovery code"
                    className="h-9 text-xs"
                    required
                  />
                  <Button type="submit" variant="outline" disabled={busy === "disable"} className="h-9 px-3 text-xs text-[#c24436]">
                    Disable
                  </Button>
                </form>
              </div>
            ) : null}
          </div>

          {recoveryCodes.length ? (
            <div className="rounded-xl border border-[#e8c56b] bg-[#fdf1d6] p-3.5 space-y-2">
              <p className="text-xs font-bold text-[#8a6414]">
                Save these single-use backup recovery codes:
              </p>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-xs font-bold text-[#3a2a24]">
                {recoveryCodes.map((c) => (
                  <span key={c} className="rounded border border-[#e8c56b] bg-[#fffaf0] px-2 py-1 text-center">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-4">
            <div>
              <p className="text-sm font-semibold text-[#3a2a24]">One-time sign-in code</p>
              <p className="mt-0.5 text-xs text-[#7d6656]">
                Require a 6-digit verification code after password or Google sign-in.
              </p>
            </div>
            <Switch checked={status.enabled} disabled={busy === "2fa"} onCheckedChange={toggleLocalCode} />
          </div>

          <div className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5c4438]">
                <Laptop className="size-3.5 text-[#e85d4c]" />
                Active sessions ({sessions.length})
              </p>
            </div>
            <ul className="divide-y divide-[#e6d4ba]">
              {sessions.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#3a2a24]">
                      {shortAgent(s.userAgent)}
                      {s.isCurrent ? (
                        <span className="ml-1.5 rounded bg-[#3f9e6c]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#2f7d55]">
                          This device
                        </span>
                      ) : null}
                    </p>
                    <p className="font-mono text-[10px] text-[#8a7264]">
                      {s.ipAddress || "unknown"} · {formatAgo(s.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(s.id)}
                    disabled={busy === s.id}
                    title="Revoke session"
                    className="inline-flex h-7 items-center gap-1 rounded border border-[#d9483a]/30 bg-[#fdece5] px-2 text-[10px] font-semibold text-[#c24436] hover:bg-[#d9483a]/20"
                  >
                    <Trash2 className="size-3" />
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
