import { formatAgo } from "@/game/format";

export default function MessageBubble({ message }) {
  const own = message.from_role === "player";
  const from = message.from_name || (own ? "You" : "Admin");

  return (
    <li className={own ? "flex justify-end" : "flex justify-start"}>
      <div
        className={
          own
            ? "max-w-[88%] border border-[#d9483a]/25 bg-[#d9483a]/10 px-3.5 py-2.5"
            : "max-w-[88%] border border-[#3a2a24]/10 bg-[#fdf3e3] px-3.5 py-2.5"
        }
      >
        <div className="flex items-baseline gap-2">
          <span
            className={
              own
                ? "text-[10px] font-bold uppercase tracking-[0.14em] text-[#f2836d]"
                : "text-[10px] font-bold uppercase tracking-[0.14em] text-[#3f9e6c]"
            }
          >
            {own ? "You" : from}
          </span>
          <span className="text-[10px] text-[#bda890]">{formatAgo(message.created_date)}</span>
        </div>
        {message.subject ? (
          <p className="mt-1.5 font-display text-sm font-semibold leading-snug text-[#3a2a24]">
            {message.subject}
          </p>
        ) : null}
        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#cfd6e1]">
          {message.body}
        </p>
      </div>
    </li>
  );
}