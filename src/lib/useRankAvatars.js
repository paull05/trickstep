import { useEffect, useState } from "react";
import { fetchLeaderboard } from "@/api/runsApi";

export const avatarKey = (name) =>
  String(name || "").replace(/\s+/g, " ").trim().toLowerCase();

export default function useRankAvatars(myAvatarUrl) {
  const [avatars, setAvatars] = useState({});

  useEffect(() => {
    let alive = true;
    const load = () => {
      fetchLeaderboard()
        .then((rows) => {
          if (!alive) return;
          const map = {};
          for (const row of rows) {
            if (row.username && row.avatarUri) {
              map[avatarKey(row.username)] = row.avatarUri;
            }
          }
          setAvatars(map);
        })
        .catch(() => {});
    };
    load();
    const onFocus = () => {
      if (!document.hidden) load();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      alive = false;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [myAvatarUrl]);

  return avatars;
}
