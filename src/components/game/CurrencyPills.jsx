import { Coins, Gem } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/game/store";

function Pill({ icon: Icon, value, className }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-display text-sm font-bold tabular-nums shadow-[0_6px_14px_-8px_rgba(80,50,30,0.45)]",
        className
      )}
    >
      <Icon className="size-3.5" />
      {value.toLocaleString()}
    </span>
  );
}

// Live coin and diamond balances, shared by the in-game HUD and the play top bar.
export default function CurrencyPills({ className, colored = false }) {
  const coins = useGameStore((s) => s.save.coins) || 0;
  const dias = useGameStore((s) => s.save.dias) || 0;

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <Pill
        icon={Coins}
        value={coins}
        className={
          colored
            ? "border-[#dcae52] bg-gradient-to-b from-[#fdf2cf] to-[#f5db98] text-[#7d5a0f] [&>svg]:text-[#b87c12]"
            : "border-[#e8c56b] bg-[#fffaf0] text-[#8a6414] [&>svg]:text-[#c98a1e]"
        }
      />
      <Pill
        icon={Gem}
        value={dias}
        className={
          colored
            ? "border-[#8fb8da] bg-gradient-to-b from-[#e8f3fd] to-[#c6ddf5] text-[#28608f] [&>svg]:text-[#2f7fb5]"
            : "border-[#a9cbe4] bg-[#fffaf0] text-[#2f6d9e] [&>svg]:text-[#3f86bb]"
        }
      />
    </div>
  );
}