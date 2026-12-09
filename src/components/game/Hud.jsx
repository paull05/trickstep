import { Pause, RotateCcw, Timer, Trophy, Volume2, VolumeX, X } from "lucide-react";
import { formatTime } from "@/game/format";
import { LEVELS } from "@/game/levels";
import CurrencyPills from "./CurrencyPills";
import SessionClock from "./SessionClock";

const chip =
  "rounded-xl border border-[#dcc6a8] bg-[#fffaf0]/95 text-[#3a2a24] shadow-[0_6px_16px_-10px_rgba(80,50,30,0.5)] backdrop-blur-sm";

export default function Hud({ hud, pbTime, muted, onPause, onRestart, onMute }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onPause}
          className={`flex size-11 items-center justify-center ${chip}`}
          aria-label="Pause"
        >
          <Pause className="size-4" />
        </button>
        <button
          type="button"
          onClick={onRestart}
          className={`flex size-11 items-center justify-center ${chip}`}
          aria-label="Restart level"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 sm:flex-none">
        <div className={`${chip} px-2.5 py-2 text-center sm:px-3`}>
          <div className="truncate font-display text-sm font-semibold tracking-tight">
            {hud.levelName}
          </div>
          <div className="text-[11px] text-[#7d6656]">
            Level {hud.levelIndex + 1} of {LEVELS.length}
          </div>
        </div>
        <CurrencyPills />
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <div
          className={`hidden items-center gap-1.5 px-2.5 py-2 text-xs font-medium tabular-nums sm:flex ${chip}`}
          title="Active time in this session"
        >
          <SessionClock />
        </div>
        <div className={`hidden items-center gap-3 px-3 py-2 font-medium tabular-nums sm:flex ${chip}`}>
          <span className="flex items-center gap-1 text-sm">
            <Timer className="size-3.5 text-[#7d6656]" />
            {formatTime(hud.time)}
          </span>
          {pbTime ? (
            <span className="flex items-center gap-1 text-xs text-[#3f9e6c]" title="Personal best target">
              <Trophy className="size-3" />
              {formatTime(pbTime)}
            </span>
          ) : null}
          <span className="flex items-center gap-1 text-sm">
            <X className="size-3.5 text-[#e85d4c]" />
            {hud.deaths}
          </span>
        </div>
        <div className={`flex items-center gap-2 px-3 py-2 font-medium tabular-nums sm:hidden ${chip}`}>
          <span className="text-xs">{formatTime(hud.time)}</span>
          <span className="text-xs text-[#e85d4c]">{hud.deaths}</span>
        </div>
        <button
          type="button"
          onClick={onMute}
          className={`flex size-11 items-center justify-center ${chip}`}
          aria-label={muted ? "Unmute" : "Mute"}
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
      </div>
    </div>
  );
}
