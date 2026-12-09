import { useState } from "react";
import { Send } from "lucide-react";
import { sendMessage } from "@/api/messagesApi";
import { usePlayer } from "@/lib/PlayerContext";

export default function ReplyForm({ onSent }) {
  const { user, playerName } = usePlayer();
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!user?.id || !body.trim()) return;
    setSending(true);
    setError("");
    try {
      await sendMessage({ body: body.trim() });
      setBody("");
      onSent?.();
    } catch (err) {
      setError(err?.message || "Could not send your reply.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="border-t border-[#3a2a24]/8 p-3 sm:p-4">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a reply to the admin…"
        rows={2}
        maxLength={1000}
        className="w-full resize-none border border-[#3a2a24]/10 bg-[#efe0c8] px-3 py-2 text-sm text-[#3a2a24] outline-none transition-colors placeholder:text-[#bda890] focus:border-[#d9483a]/60"
      />
      {error ? <p className="mt-1.5 text-xs text-[#e85d4c]">{error}</p> : null}
      <button
        type="submit"
        disabled={sending || !body.trim()}
        className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 bg-[#d9483a] px-4 text-xs font-bold text-[#fff8f2] transition-colors hover:bg-[#e85d4c] disabled:opacity-40 sm:ml-auto sm:h-9 sm:w-auto"
      >
        <Send className="size-3.5" />
        {sending ? "Sending…" : "Send reply"}
      </button>
    </form>
  );
}