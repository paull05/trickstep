import { RefreshCw, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "all", label: "Everything" },
  { id: "sign_in", label: "Sign-ins" },
  { id: "sign_up", label: "Sign-ups" },
  { id: "failed_attempt", label: "Intruders" },
];

export default function AccessLogFilters({ value, onChange, query, onQuery, onRefresh, busy }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="flex items-center gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "h-8 border px-2.5 text-[11px] font-semibold transition-colors",
              value === tab.id
                ? "border-[#e85d4c]/50 bg-[#e85d4c]/12 text-[#f2836d]"
                : "border-[#3a2a24]/10 bg-[#3a2a24]/[0.03] text-[#7d6656] hover:border-[#3a2a24]/20 hover:text-[#e85d4c]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-[#8a7264]" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search email"
          aria-label="Search access log by email"
          className="h-8 w-36 border border-[#3a2a24]/10 bg-[#3a2a24]/[0.03] pl-7 pr-2 text-[11px] font-medium text-[#7d6656] outline-none transition-colors placeholder:text-[#9a8271] focus:border-[#e85d4c]/50"
        />
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={busy}
        aria-label="Refresh access log"
        className="grid size-8 place-items-center border border-[#3a2a24]/10 bg-[#3a2a24]/[0.03] text-[#7d6656] transition-colors hover:border-[#3a2a24]/20 hover:text-[#e85d4c] disabled:opacity-40"
      >
        <RefreshCw className={cn("size-3.5", busy && "animate-spin")} />
      </button>
    </div>
  );
}