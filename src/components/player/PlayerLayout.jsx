import { PlayerProvider } from "@/lib/PlayerContext";
import PlayerShell from "./PlayerShell";

export default function PlayerLayout({ children }) {
  return (
    <PlayerProvider>
      <PlayerShell>{children}</PlayerShell>
    </PlayerProvider>
  );
}