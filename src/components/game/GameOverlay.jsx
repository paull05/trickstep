import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// A panel that opens on top of the game instead of sending the player to
// another page. The strip sits above the body so the active tab covers the
// divider and reads as one piece with the content, while the other tabs stay
// separated until they are picked. Panels that live on their own (shop, ranks)
// come with no tabs at all and just show their own name.
export default function GameOverlay({ open, tabs = [], title, active, onSelect, onClose, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#3a2a24]/35 px-3 py-4 backdrop-blur-[2px] sm:px-6 sm:py-6">
      <div className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#dcc6a8] bg-[#fffaf0] shadow-[0_40px_100px_-30px_rgba(80,50,30,0.55)]">
        <div
          className={cn(
            "relative z-10 flex shrink-0 justify-between gap-2 bg-[#efe0c8] px-3 pt-2.5 sm:px-4",
            tabs.length ? "items-end" : "items-center pb-2.5"
          )}
        >
          {tabs.length ? (
          <div className="flex flex-wrap items-end gap-1">
            {tabs.map(({ id, label, icon: Icon }) => {
              const on = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className={cn(
                    "group -mb-px flex h-10 items-center gap-1.5 rounded-t-xl border px-3 text-xs font-bold transition-colors",
                    on
                      ? "border-b-[#fffaf0] border-l-[#dcc6a8] border-r-[#dcc6a8] border-t-[#dcc6a8] bg-[#fffaf0] text-[#3a2a24] shadow-[inset_0_2px_0_0_#e85d4c]"
                      : "border-b-[#dcc6a8] border-l-transparent border-r-transparent border-t-transparent bg-[#e3d0b1] text-[#6d5548] hover:bg-[#ebdcc2] hover:text-[#3a2a24]"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 transition-colors",
                      on ? "text-[#e85d4c]" : "text-[#9a8271] group-hover:text-[#e85d4c]"
                    )}
                  />
                  {label}
                </button>
              );
            })}
          </div>
          ) : (
            <span className="flex h-9 items-center font-display text-sm font-bold text-[#3a2a24]">
              {title}
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-xl border border-[#dcc6a8] bg-[#fffaf0] text-[#5c4438] transition-colors hover:border-[#e85d4c] hover:bg-[#fdece5] hover:text-[#3a2a24]",
              tabs.length && "mb-2"
            )}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="game-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-[#dcc6a8] bg-[#fffaf0] p-3 pb-5 sm:p-4">
          {children}
        </div>
      </div>
    </div>
  );
}