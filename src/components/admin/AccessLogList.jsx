import { useState } from "react";
import { LogIn, ShieldAlert, Ghost, UserPlus, KeyRound, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatAgo } from "@/game/format";
import AccessLogDetails from "./AccessLogDetails";

const METHODS = {
  password: "Password",
  password_2fa: "Password + 2FA",
  google: "Google",
  google_2fa: "Google + 2FA",
  signup: "Sign up",
};

function deviceLabel(agent) {
  if (!agent) return "Unknown device";
  const browser = /Edg\//.test(agent)
    ? "Edge"
    : /OPR\//.test(agent)
      ? "Opera"
      : /Chrome\//.test(agent)
        ? "Chrome"
        : /Firefox\//.test(agent)
          ? "Firefox"
          : /Safari\//.test(agent)
            ? "Safari"
            : "Browser";
  const platform = /iPhone|iPad|iPod/.test(agent)
    ? "iOS"
    : /Android/.test(agent)
      ? "Android"
      : /Mac OS X/.test(agent)
        ? "macOS"
        : /Windows/.test(agent)
          ? "Windows"
          : /Linux/.test(agent)
            ? "Linux"
            : "";
  return platform ? `${browser} · ${platform}` : browser;
}

// The exact moment it happened, not just how long ago.
function stamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const TONE = {
  sign_in: {
    border: "border-[#3f9e6c]/35 bg-[#3f9e6c]/10 text-[#3f9e6c]",
    badge: "border-[#3f9e6c]/40 bg-[#3f9e6c]/10 text-[#3f9e6c]",
    label: "Sign in",
    icon: LogIn,
  },
  sign_up: {
    border: "border-[#3f86bb]/35 bg-[#3f86bb]/10 text-[#3f86bb]",
    badge: "border-[#3f86bb]/40 bg-[#3f86bb]/10 text-[#3f86bb]",
    label: "Sign up",
    icon: UserPlus,
  },
  failed_attempt: {
    border: "border-[#cf3b2b]/40 bg-[#cf3b2b]/10 text-[#e85d4c]",
    badge: "border-[#cf3b2b]/45 bg-[#cf3b2b]/10 text-[#e85d4c]",
    label: "Intruder",
    icon: ShieldAlert,
  },
};

export default function AccessLogList({ entries, loading }) {
  const [openId, setOpenId] = useState(null);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="size-7 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  if (!entries.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-5 py-16 text-center">
        <Ghost className="size-5 text-[#414c5e]" />
        <p className="text-sm text-[#7d6656]">No entries match this view yet.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[#3a2a24]/5">
      {entries.map((entry) => {
        const tone = TONE[entry.event] || TONE.failed_attempt;
        const Icon = tone.icon;
        const intruder = entry.event === "failed_attempt";
        const method = METHODS[entry.auth_method] || "";

        const open = openId === entry.id;

        return (
          <li
            key={entry.id}
            className={cn(
              "px-4 py-3.5 transition-colors sm:px-5",
              intruder ? "bg-[#cf3b2b]/[0.05] hover:bg-[#cf3b2b]/[0.09]" : "hover:bg-[#3a2a24]/[0.03]"
            )}
          >
            <div className="flex items-start gap-3">
            <span
              className={cn(
                "mt-0.5 grid size-9 shrink-0 place-items-center border",
                tone.border
              )}
            >
              <Icon className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-display text-sm font-semibold text-[#3a2a24]">
                  {entry.email || entry.player_name || "Unknown visitor"}
                </p>
                <span
                  className={cn(
                    "shrink-0 border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em]",
                    tone.badge
                  )}
                >
                  {tone.label}
                </span>
                {method ? (
                  <span className="flex shrink-0 items-center gap-1 border border-[#3a2a24]/15 bg-[#f0e3cf] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#7d6656]">
                    {entry.auth_method?.includes("2fa") ? <KeyRound className="size-2.5" /> : null}
                    {method}
                  </span>
                ) : null}
                {entry.role === "admin" ? (
                  <span className="shrink-0 border border-[#a888ff]/40 bg-[#a888ff]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#bda6ff]">
                    Admin
                  </span>
                ) : null}
              </div>

              <p className="mt-0.5 truncate text-[11px] text-[#9a8271]">{entry.detail || "—"}</p>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.12em] text-[#bda890]">
                <span className="font-mono normal-case tracking-normal text-[#8a7264]">
                  {entry.ip_address || "unknown"}
                </span>
                {entry.status_code ? (
                  <span className="font-mono normal-case tracking-normal text-[#8a7264]">
                    {entry.request_method || "POST"} · {entry.status_code} · {entry.latency_ms ?? "—"}{" "}
                    ms
                  </span>
                ) : null}
                <span>{deviceLabel(entry.device)}</span>
                {entry.player_name && entry.email ? (
                  <span className="normal-case tracking-normal">{entry.player_name}</span>
                ) : null}
              </div>
            </div>

            <div className="shrink-0 pt-0.5 text-right">
              <div className="text-[11px] font-semibold text-[#7d6656]">
                {stamp(entry.created_date)}
              </div>
              <div className="text-[10px] text-[#bda890]">{formatAgo(entry.created_date)}</div>
              <button
                type="button"
                onClick={() => setOpenId(open ? null : entry.id)}
                aria-expanded={open}
                className="ml-auto mt-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9a8271] transition-colors hover:text-[#e85d4c]"
              >
                Details
                <ChevronDown
                  className={cn("size-3 transition-transform", open && "rotate-180")}
                />
              </button>
            </div>
            </div>

            {open ? (
              <div className="mt-3 pl-12">
                <AccessLogDetails entry={entry} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}