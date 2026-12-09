import { useCallback, useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { fetchMessages, markMessageRead } from "@/api/messagesApi";
import { usePlayer } from "@/lib/PlayerContext";
import Panel from "@/components/dashboard/Panel";
import MessageBubble from "@/components/player/MessageBubble";
import ReplyForm from "@/components/player/ReplyForm";

export default function Messages() {
  const { user, refreshUnread } = usePlayer();
  const [messages, setMessages] = useState(null);

  const load = useCallback(async () => {
    if (!user?.id) return;
    try {
      const rows = await fetchMessages();
      setMessages(rows || []);
      await Promise.all(
        (rows || [])
          .filter((message) => message.read_at === null && message.from_role === "admin")
          .map((message) => markMessageRead(message.id))
      );
      await refreshUnread();
    } catch {
      setMessages([]);
    }
  }, [user, refreshUnread]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <header>
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9a8271]">
          <Mail className="size-3.5 text-[#e85d4c]" />
          Inbox
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Messages
        </h1>
        <p className="mt-1 text-xs text-[#9a8271]">
          Chat with the game admins — replies land in their player page.
        </p>
      </header>

      <Panel
        title="Conversation"
        icon={Mail}
        hint={messages ? `${messages.length}` : "Loading"}
        bodyClassName="flex flex-col"
      >
        {messages === null ? (
          <div className="flex min-h-[160px] items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
          </div>
        ) : messages.length === 0 ? (
          <>
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 px-6 text-center">
              <Mail className="size-6 text-[#bda890]" />
              <p className="text-sm font-medium text-[#9a8271]">No messages yet</p>
              <p className="max-w-xs text-xs text-[#bda890]">
                Send a message to the game admins or wait for their reply here.
              </p>
            </div>
            <ReplyForm onSent={load} />
          </>
        ) : (
          <>
            <ul className="flex flex-col gap-2.5 p-3 sm:p-4">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </ul>
            <ReplyForm onSent={load} />
          </>
        )}
      </Panel>
    </div>
  );
}