import { Hourglass } from "lucide-react";
import { formatClock } from "@/game/format";
import { useSessionSeconds } from "@/game/session";

// The live play timer. It keeps its own state so the rest of the HUD and the
// game screen never re-render just because a second passed.
export default function SessionClock() {
  const seconds = useSessionSeconds();
  return (
    <>
      <Hourglass className="size-3.5 text-[#7d6656]" />
      {formatClock(seconds)}
    </>
  );
}