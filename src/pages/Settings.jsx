import { Database, LogOut, Music, ShieldCheck, Volume2 } from "lucide-react";
import { Link } from "react-router-dom";
import { usePlayer } from "@/lib/PlayerContext";
import { useAuth } from "@/lib/AuthContext";
import { gameActions, useGameStore } from "@/game/store";
import { setMuted, setMusicOn } from "@/game/audio";
import Panel from "@/components/dashboard/Panel";
import NameEdit from "@/components/player/NameEdit";
import AvatarPicker from "@/components/player/AvatarPicker";
import ExportSqlButton from "@/components/admin/ExportSqlButton";
import { Switch } from "@/components/ui/switch";

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3">
      <span className="text-xs uppercase tracking-[0.14em] text-[#8a7264]">{label}</span>
      <span className="truncate text-sm font-medium text-[#3a2a24]">{value}</span>
    </div>
  );
}

function ToggleRow({ icon: Icon, title, note, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 py-4">
      <div className="flex min-w-0 gap-3">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl border border-[#e6d4ba] bg-[#f7ecdb] text-[#e85d4c]">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#3a2a24]">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#7d6656]">{note}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} className="mt-1 shrink-0" />
    </div>
  );
}

export default function Settings() {
  const { user, progress } = usePlayer();
  const { logout } = useAuth();
  const soundOn = useGameStore((s) => !s.save.muted);
  const musicOn = useGameStore((s) => s.save.musicOn);
  const cleared = Object.keys(progress?.best || {}).length;

  // The switch says what the player wants to hear, the store remembers it, and
  // the audio layer applies it right away for the running game.
  const toggleSound = (next) => {
    gameActions.setMuted(!next);
    setMuted(!next);
  };

  const toggleMusic = (next) => {
    gameActions.setMusicOn(next);
    setMusicOn(next);
  };

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7264]">
          Settings
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Your game settings
        </h1>
      </header>

      <Panel title="Sound" icon={Volume2}>
        <div className="divide-y divide-[#3a2a24]/5">
          <ToggleRow
            icon={Volume2}
            title="Sound effects"
            note="Jumps, coins, traps and deaths."
            checked={soundOn}
            onChange={toggleSound}
          />
          <ToggleRow
            icon={Music}
            title="Music"
            note="The menu theme. Runs stay quiet so you can hear the traps."
            checked={musicOn}
            onChange={toggleMusic}
          />
        </div>
      </Panel>

      <Panel title="Profile photo">
        <div className="flex items-center gap-4 p-5 pt-4">
          <AvatarPicker className="size-16 text-lg" />
          <p className="text-sm leading-relaxed text-[#7d6656]">
            Tap the camera to give your player a face. The photo is stored privately and only you
            can see it.
          </p>
        </div>
      </Panel>

      <Panel title="Player name">
        <div className="space-y-3 p-5 pt-4">
          <p className="text-sm leading-relaxed text-[#7d6656]">
            This name shows on your rank, leaderboard and run history. Renaming updates your past
            runs too.
          </p>
          <div className="max-w-xs">
            <NameEdit />
          </div>
        </div>
      </Panel>

      <Panel title="Account">
        <div className="divide-y divide-[#3a2a24]/5">
          <Row label="Email" value={user?.email || "—"} />
          <Row label="Role" value={user?.role === "admin" ? "Admin" : "Player"} />
          <Row label="Levels cleared" value={`${cleared}`} />
          <Row label="Runs logged" value={`${progress?.total_runs || 0}`} />
        </div>
      </Panel>

      {user?.role === "admin" ? (
        <Panel title="Database export" icon={Database}>
          <div className="flex flex-wrap items-center gap-3 p-5 pt-4">
            <ExportSqlButton />
            <p className="flex-1 text-sm leading-relaxed text-[#7d6656]">
              Isang .sql file: schema ng lahat ng tables at lahat ng records ngayon.
            </p>
          </div>
        </Panel>
      ) : null}

      <Panel
        title="Security & MFA"
        icon={ShieldCheck}
        hint={user?.totpEnabled ? "Authenticator active" : user?.twoFactorEnabled ? "2-step active" : "Standard"}
      >
        <div className="space-y-3 p-5 pt-4">
          <p className="text-sm leading-relaxed text-[#7d6656]">
            Set up an Authenticator app (TOTP), generate one-time backup recovery codes, and manage
            active browser sessions across devices.
          </p>
          <Link
            to="/mfa"
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] px-5 text-xs font-semibold text-[#fff8f2] shadow-[0_14px_34px_-14px_rgba(255,138,99,0.9)] transition hover:brightness-105 sm:w-auto sm:justify-start"
          >
            <ShieldCheck className="size-3.5" />
            Manage Security &amp; MFA
          </Link>
        </div>
      </Panel>

      <button
        type="button"
        onClick={() => logout()}
        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#3a2a24]/15 bg-[#3a2a24]/[0.03] px-5 text-xs font-semibold text-[#7d6656] transition-colors hover:border-[#d9483a]/30 hover:bg-[#fdece5] hover:text-[#d9483a]"
      >
        <LogOut className="size-3.5" />
        Sign out
      </button>
    </div>
  );
}