import { Download, ListFilter } from "lucide-react";
import { LEVELS } from "@/game/levels";

export default function ActivityToolbar({ level, onChange, onExport, disabled }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="relative">
        <ListFilter className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-[#8a7264]" />
        <select
          value={level}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Filter runs by level"
          className="h-8 appearance-none border border-[#3a2a24]/18 bg-[#fffaf0] pl-7 pr-5 text-[11px] font-semibold text-[#7d6656] outline-none transition-colors focus:border-[#e85d4c]/50"
        >
          <option value="" className="bg-[#fdf3e3]">
            All levels
          </option>
          {LEVELS.map((lvl, index) => (
            <option key={lvl.name} value={index} className="bg-[#fdf3e3]">
              {index + 1}. {lvl.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onExport}
        disabled={disabled}
        className="flex h-8 items-center gap-1.5 border border-[#3a2a24]/18 bg-[#3a2a24]/[0.04] px-2.5 text-[11px] font-semibold text-[#7d6656] transition-colors hover:border-[#3a2a24]/20 hover:text-[#e85d4c] disabled:opacity-40"
      >
        <Download className="size-3" />
        CSV
      </button>
    </div>
  );
}