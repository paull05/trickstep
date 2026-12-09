import { useEffect } from "react";
import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { clearTouches, pulseJump, setTouch } from "@/game/input";

const padClass =
  "flex size-[68px] touch-none select-none items-center justify-center rounded-xl border border-[#dcc6a8] bg-[#fffaf0]/85 text-[#3a2a24] backdrop-blur-sm active:border-[#e85d4c] active:bg-[#e85d4c] active:text-[#fff8f2]";

export default function TouchPad() {
  const bind = (action) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setTouch(e.pointerId, action);
      if (action === "jump") pulseJump();
    },
    onPointerUp: (e) => setTouch(e.pointerId, null),
    onPointerCancel: (e) => setTouch(e.pointerId, null),
    onPointerLeave: (e) => setTouch(e.pointerId, null),
    onContextMenu: (e) => e.preventDefault(),
  });

  useEffect(() => () => clearTouches(), []);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto flex gap-2">
        <button type="button" className={padClass} aria-label="Move left" {...bind("left")}>
          <ArrowLeft className="size-6" />
        </button>
        <button type="button" className={padClass} aria-label="Move right" {...bind("right")}>
          <ArrowRight className="size-6" />
        </button>
      </div>

      <button
        type="button"
        aria-label="Jump"
        className="pointer-events-auto flex h-[68px] w-28 touch-none select-none items-center justify-center gap-1.5 rounded-xl border border-[#d9483a]/40 bg-[#e85d4c]/90 text-sm font-bold uppercase tracking-wider text-[#fff8f2] backdrop-blur-sm active:bg-[#d9483a]"
        {...bind("jump")}
      >
        <ArrowUp className="size-5" />
        Jump
      </button>
    </div>
  );
}