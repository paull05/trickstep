import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { hydrateProgress } from "@/game/progress";
import { fetchRank } from "@/lib/rank";
import { fetchUnreadMessageCount } from "@/api/messagesApi";
import { updatePlayerProfile, uploadPlayerAvatar } from "@/api/playerApi";
import { subscribeRealtime } from "@/lib/realtime";

const PlayerContext = createContext(null);

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export function PlayerProvider({ children }) {
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(null);
  const [rank, setRank] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [unread, setUnread] = useState(0);
  const [onlineCount, setOnlineCount] = useState(1);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await hydrateProgress();
    setUser(data?.user ?? null);
    setProgress(data?.record ?? null);
    setAvatarUrl(data?.record?.avatar_uri || data?.user?.avatarUri || "");
  }, []);

  const refreshRank = useCallback(async () => {
    try {
      const rows = await fetchRank({ force: true });
      setRank(rows);
    } catch {
      setRank([]);
    }
  }, []);

  const refreshUnread = useCallback(async () => {
    try {
      const result = await fetchUnreadMessageCount();
      setUnread(result.count);
    } catch {
      setUnread(0);
    }
  }, []);

  useEffect(() => {
    refreshUnread();
  }, [refreshUnread]);

  useEffect(() => {
    let alive = true;
    Promise.all([refresh(), refreshRank()]).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [refresh, refreshRank]);

  useEffect(() => {
    return subscribeRealtime((msg) => {
      if (msg?.type === "online_count" && typeof msg.payload?.online === "number") {
        setOnlineCount(msg.payload.online);
      } else if (msg?.type === "leaderboard_update") {
        refreshRank();
      }
    });
  }, [refreshRank]);

  useEffect(() => {
    const onProgressUpdated = () => {
      refresh();
      refreshRank();
    };
    window.addEventListener("trickstep:progress-updated", onProgressUpdated);
    return () => window.removeEventListener("trickstep:progress-updated", onProgressUpdated);
  }, [refresh, refreshRank]);

  useEffect(() => {
    if (!user?.id) return;
    const tick = setInterval(() => {
      if (!document.hidden) {
        refresh();
        refreshRank();
      }
    }, 60000);
    return () => clearInterval(tick);
  }, [user?.id, refresh, refreshRank]);

  const rename = useCallback(
    async (raw) => {
      const name = String(raw || "").trim().replace(/\s+/g, " ");
      if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) {
        throw new Error("Use 3–16 letters, numbers, or underscores.");
      }
      await updatePlayerProfile({ username: name });
      await Promise.all([refresh(), refreshRank()]);
    },
    [refresh, refreshRank]
  );

  const playerName =
    progress?.player_name ||
    user?.username ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Player";

  const setAvatar = useCallback(
    async (file) => {
      const dataUrl = await compressImageToDataUrl(file);
      await uploadPlayerAvatar(dataUrl);
      await Promise.all([refresh(), refreshRank()]);
    },
    [refresh, refreshRank]
  );

  const value = useMemo(() => {
    const position = rank.findIndex(
      (row) => row.name.toLowerCase() === playerName.toLowerCase()
    ) + 1;
    return {
      user,
      progress,
      rank,
      loading,
      playerName,
      avatarUrl,
      unread,
      onlineCount,
      refreshUnread,
      position,
      myRank: position ? rank[position - 1] : null,
      refresh,
      refreshRank,
      rename,
      setAvatar,
    };
  }, [
    user,
    progress,
    rank,
    loading,
    playerName,
    avatarUrl,
    unread,
    onlineCount,
    refreshUnread,
    refresh,
    refreshRank,
    rename,
    setAvatar,
  ]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}
