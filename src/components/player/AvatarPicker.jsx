import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { usePlayer } from "@/lib/PlayerContext";
import { toast } from "@/components/ui/use-toast";
import PlayerAvatar from "./PlayerAvatar";

// Shows the player's picture and lets them pick a new one from their device.
export default function AvatarPicker({ className }) {
  const { playerName, avatarUrl, setAvatar } = usePlayer();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      await setAvatar(file);
      toast({ title: "Profile photo updated" });
    } catch (err) {
      setError(err?.message || "Could not save that photo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="shrink-0">
      <div className="relative">
        <PlayerAvatar name={playerName} url={avatarUrl} className={className || "size-11 text-sm"} />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label="Change profile photo"
          title="Change profile photo"
          className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-[#fffaf0] text-[#cdbaa1] ring-1 ring-[#3a2a24]/15 transition-colors hover:text-[#e85d4c] disabled:opacity-70"
        >
          {busy ? <Loader2 className="size-2.5 animate-spin" /> : <Camera className="size-2.5" />}
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={pick} />
      </div>
      {error ? <p className="mt-1 max-w-[10rem] text-[10px] text-[#e85d4c]">{error}</p> : null}
    </div>
  );
}
