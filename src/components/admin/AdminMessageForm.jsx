import { useCallback, useEffect, useState } from "react";
import { Check, Mail, Send } from "lucide-react";
import { sendMessage } from "@/api/messagesApi";
import { formatAgo } from "@/game/format";

const fieldClass =
  "w-full rounded-lg border border-[#e6d4ba] bg-[#fffaf0] px-3 py-2 text-sm text-[#3a2a24] outline-none transition-colors placeholder:text-[#8a7264] focus:border-[#d9483a]/60";

export default function AdminMessageForm({ player, senderName }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const toUserId = player?.id || "";

  const loadHistory = useCallback(async () => {
    if (!toUserId) return setHistory([]);
    const messages = await fetch(`/api/admin/players/${encodeURIComponent(toUserId)}/messages`)
      .then((response) => response.json());
    setHistory(messages?.data || []);
  }, [toUserId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSent("");
    if (!toUserId) {
      setError("This player has no linked account yet.");
      return;
    }
    if (!body.trim()) {
      setError("Write a message first.");
      return;
    }

    setSending(true);
    try {
      await sendMessage({ toUserId, subject: subject.trim(), body: body.trim() });
      setSubject("");
      setBody("");
      setSent("Message sent — it is waiting in their Messages inbox.");
      await loadHistory();
    } catch (err) {
      setError(err?.message || "Could not send the message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-4 sm:p-5">
      <form onSubmit={submit} className="space-y-2.5">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject (optional)"
          maxLength={80}
          className={fieldClass}
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={`Message for ${player?.player_name || "this player"}…`}
          rows={4}
          maxLength={1000}
          className={`${fieldClass} resize-none`}
        />
        {error ? <p className="text-xs text-[#e85d4c]">{error}</p> : null}
        {sent ? (
          <p className="flex items-center gap-1.5 text-xs text-[#3f9e6c]">
            <Check className="size-3.5" />
            {sent}
          </p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span className="text-[11px] text-[#9a8271]">
            Players see this in their Messages inbox.
          </span>
          <button
            type="submit"
            disabled={sending || !toUserId}
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 bg-[#d9483a] px-3.5 text-xs font-bold text-[#fff8f2] transition-colors hover:bg-[#e85d4c] disabled:opacity-50 sm:h-9 sm:w-auto"
          >
            <Send className="size-3.5" />
            {sending ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>

      {history.length ? (
        <ul className="mt-4 space-y-2 border-t border-[#3a2a24]/15 pt-3">
          {history.map((msg) => (
            <li key={msg.id} className="flex items-start gap-2 text-xs">
              <Mail className="mt-0.5 size-3.5 shrink-0 text-[#9a8271]" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-[#3a2a24]">
                  {msg.subject || msg.body}
                </p>
                <p className="text-[11px] text-[#9a8271]">
                  {msg.from_role === "player" ? "Player reply" : "Admin"} ·{" "}
                  {formatAgo(msg.created_date)} · {msg.read_at ? "read" : "unread"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}