import { cn } from "@/lib/utils";

const tones = {
  coral: "text-[#e85d4c]",
  mint: "text-[#3f9e6c]",
  sky: "text-[#3f86bb]",
  plain: "text-[#6d5548]",
};

export default function StatCard({ icon: Icon, label, value, sub, tone = "coral", compact = false }) {
  // Compact keeps the same three facts on a single slim row, for screens where
  // the numbers are a side note rather than the main content.
  if (compact) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon className={cn("size-3.5 shrink-0", tones[tone] || tones.coral)} />
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-[#7d6656]">
            {label}
          </span>
        </div>
        <span className="shrink-0 font-display text-base font-semibold tabular-nums text-[#3a2a24]">
          {value}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#e6d4ba] bg-[#fdf3e3] p-3.5 transition-colors hover:border-[#54648a] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7d6656] sm:text-[11px] sm:tracking-[0.16em]">
          {label}
        </span>
        <Icon className={cn("size-4 shrink-0", tones[tone] || tones.coral)} />
      </div>
      <div className="mt-2 font-display text-2xl font-semibold tabular-nums text-[#3a2a24] sm:mt-3 sm:text-3xl">
        {value}
      </div>
      <div className="mt-1 hidden text-xs text-[#7d6656] sm:block">{sub}</div>
    </div>
  );
}