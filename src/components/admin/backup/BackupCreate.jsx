import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function BackupCreate({ onCreate, busy }) {
  const [label, setLabel] = useState("");

  const submit = (event) => {
    event.preventDefault();
    onCreate(label.trim());
    setLabel("");
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5 p-5 sm:flex-row sm:items-center">
      <Input
        value={label}
        onChange={(event) => setLabel(event.target.value)}
        placeholder="Backup bago ang demo"
        maxLength={80}
        className="h-11 border-[#3a2a24]/12 bg-[#fffaf0] text-sm"
      />
      <button
        type="submit"
        disabled={Boolean(busy)}
        className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] px-5 text-sm font-semibold text-[#fff8f2] shadow-[0_10px_22px_-12px_rgba(217,72,58,0.8)] transition hover:brightness-105 disabled:opacity-60"
      >
        {busy === "create" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Save className="size-4" />
        )}
        Gumawa ng backup
      </button>
    </form>
  );
}