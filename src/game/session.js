import { useEffect, useRef, useState } from "react";
import { savePlaySession } from "@/api/sessionsApi";

// One visit to the game screen is one session. The clock lives outside React so a
// tick never re-renders the whole game screen: the recorder counts the active
// seconds, and the small clock chip is the only thing that reads them per second.
const clock = { active: 0, last: Date.now(), sent: false, started: new Date().toISOString() };

export function useSessionRecorder({ user, playerName }) {
  const nameRef = useRef(playerName);
  nameRef.current = playerName;

  useEffect(() => {
    clock.active = 0;
    clock.last = Date.now();
    clock.sent = false;
    clock.started = new Date().toISOString();

    const tick = setInterval(() => {
      const now = Date.now();
      if (!document.hidden) clock.active += now - clock.last;
      clock.last = now;
    }, 1000);
    const onVisibility = () => {
      clock.last = Date.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!user?.id) return undefined;
    const flush = () => {
      const total = Math.floor(clock.active / 1000);
      if (clock.sent || total < 15) return;
      clock.sent = true;
      savePlaySession({
        startedAt: clock.started,
        endedAt: new Date().toISOString(),
        seconds: total,
      }).catch(() => {});
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [user?.id]);
}

// Only the clock chip subscribes to the tick, so menus and the level grid stay still.
export function useSessionSeconds() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const tick = setInterval(() => setSeconds(Math.floor(clock.active / 1000)), 1000);
    return () => clearInterval(tick);
  }, []);
  return seconds;
}