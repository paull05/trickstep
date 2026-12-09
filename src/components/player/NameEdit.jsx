import { useEffect, useState } from "react";
import { Check, Loader2, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";

export default function NameEdit({ className }) {
  const { playerName, rename } = usePlayer();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(playerName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) setValue(playerName);
  }, [playerName, editing]);

  const save = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await rename(value);
      setEditing(false);
    } catch (err) {
      setError(err?.message || "Could not save that name.");
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <div className={cn("flex min-w-0 items-center gap-1", className)}>
        <span className="truncate font-display text-sm font-semibold text-[#3a2a24]">
          {playerName}
        </span>
        <button
          type="button"
          title="Rename player"
          onClick={() => {
            setValue(playerName);
            setError("");
            setEditing(true);
          }}
          className="grid size-6 shrink-0 place-items-center text-[#9a8271] transition-colors hover:bg-[#3a2a24]/[0.06] hover:text-[#3a2a24]"
        >
          <Pencil className="size-3" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className={cn("flex flex-col gap-1", className)}>
      <div className="flex min-w-0 items-center gap-1">
        <input
          autoFocus
          value={value}
          maxLength={20}
          onChange={(event) => setValue(event.target.value)}
          className="h-8 min-w-0 flex-1 border border-[#3a2a24]/12 bg-[#3a2a24]/[0.04] px-2 text-sm font-medium text-[#3a2a24] outline-none focus:border-[#e85d4c]/60"
        />
        <button
          type="submit"
          disabled={busy}
          title="Save name"
          className="grid size-7 shrink-0 place-items-center bg-[#e85d4c]/15 text-[#f2836d] transition-colors hover:bg-[#e85d4c]/25 disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
        </button>
        <button
          type="button"
          title="Cancel"
          onClick={() => setEditing(false)}
          className="grid size-7 shrink-0 place-items-center text-[#9a8271] transition-colors hover:bg-[#3a2a24]/[0.06]"
        >
          <X className="size-3.5" />
        </button>
      </div>
      {error ? <p className="text-[11px] text-[#e85d4c]">{error}</p> : null}
    </form>
  );
}