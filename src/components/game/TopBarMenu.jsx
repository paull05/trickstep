import { useEffect, useRef, useState } from "react";
import { History, LayoutDashboard, Menu, Settings, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";

const ITEMS = [
  { panel: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { panel: "settings", label: "Settings", icon: Settings },
];

const ADMIN_ITEMS = [
  { panel: "admin", label: "Admin stats", icon: ShieldCheck },
  { panel: "activity", label: "Activity log", icon: History },
];

export default function TopBarMenu({ onOpenPanel }) {
  const { user } = usePlayer();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = user?.role === "admin" ? [...ITEMS, ...ADMIN_ITEMS] : ITEMS;

  const pick = (panel) => {
    setOpen(false);
    onOpenPanel?.(panel);
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open menu"
        aria-expanded={open}
        className={cn(
          "grid size-12 place-items-center rounded-xl border shadow-[0_6px_16px_-10px_rgba(80,50,30,0.5)] transition-colors",
          open
            ? "border-[#e85d4c] bg-[#fdf3e3] text-[#3a2a24]"
            : "border-[#dcc6a8] bg-[#fffaf0] text-[#3a2a24] hover:border-[#e85d4c] hover:bg-[#fdf3e3]"
        )}
      >
        <Menu className="size-[18px]" />
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-56 overflow-hidden rounded-2xl border border-[#dcc6a8] bg-[#fffaf0] p-1.5 shadow-[0_24px_50px_-20px_rgba(80,50,30,0.4)] animate-in fade-in zoom-in-95 duration-150">
          {items.map(({ panel, label, icon: Icon }) => (
            <button
              key={panel}
              type="button"
              onClick={() => pick(panel)}
              className="flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-[#3a2a24] transition-colors hover:bg-[#f7ecdb] hover:text-[#3a2a24]"
            >
              <Icon className="size-4 text-[#e85d4c]" />
              {label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}