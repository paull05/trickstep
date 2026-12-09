import { usePlayer } from "@/lib/PlayerContext";
import useRankAvatars, { avatarKey } from "@/lib/useRankAvatars";
import PlayerPodium from "@/components/player/PlayerPodium";

export default function MenuPodium({ compact, overlay = true, stretch = false, tall = false }) {
  const { rank, loading, playerName, avatarUrl } = usePlayer();
  const avatars = useRankAvatars(avatarUrl);
  const me = String(playerName || "").toLowerCase();
  const photoOf = (name) =>
    avatars[avatarKey(name)] || (name.toLowerCase() === me ? avatarUrl : undefined);

  return (
    <PlayerPodium
      rows={rank.slice(0, 3)}
      photoOf={photoOf}
      you={playerName}
      compact={compact}
      overlay={overlay}
      stretch={stretch}
      tall={tall}
      title="Global top 3"
      empty={loading ? "Loading the ranks…" : "Nobody ranked yet — clear a stage and take #1."}
    />
  );
}