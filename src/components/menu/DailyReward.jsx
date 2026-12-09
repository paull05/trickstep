import { useState } from "react";
import { Check, Coins, Gem, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import { claimDailyReward } from "@/api/playerApi";
import { usePlayer } from "@/lib/PlayerContext";

// Seven growing rewards, then the cycle starts again. Claiming once a day keeps
// the streak alive; skipping a day starts it over from the first step.
const REWARDS = [40, 60, 80, 100, 120, 150, 200];
const FINAL_DIAS = 5;

const dayKey = (date = new Date()) => date.toISOString().slice(0, 10);

const wasYesterday = (key) => {
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return key === dayKey(yesterday);
};

export default function DailyReward() {
  const { user, progress, playerName, refresh } = usePlayer();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const today = dayKey();
  const rawClaim = progress?.daily_claimed_on;
  const lastClaim = rawClaim ? String(rawClaim).slice(0, 10) : "";
  const stored = Number(progress?.daily_streak) || 0;
  const claimedToday = lastClaim === today;
  const streak = claimedToday ? stored : lastClaim && wasYesterday(lastClaim) ? stored + 1 : 1;
  const dayIndex = Math.max(0, (streak - 1) % REWARDS.length);
  const coins = REWARDS[dayIndex];
  const dias = dayIndex === REWARDS.length - 1 ? FINAL_DIAS : 0;
  // The streak itself pays: every extra day in a row adds a bonus on top.
  const streakBonus = Math.min(150, Math.max(0, streak - 1) * 15);
  const payout = coins + streakBonus;

  const claim = async () => {
    if (!user || claimedToday || busy) return;
    setBusy(true);
    setError("");
    try {
      await claimDailyReward();
      await refresh();
    } catch (e) {
      setError("Could not claim. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#a3764f] bg-[#fffaf0]/95 p-3 shadow-[0_26px_60px_-30px_rgba(80,50,30,0.5)]">
      <p className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5c4438]">
        <span className="flex items-center gap-1.5">
          <Gift className="size-3 text-[#e85d4c]" /> Daily reward
        </span>
        <span className="tabular-nums text-[#8a7264]">Day {dayIndex + 1}/7</span>
      </p>

      <div className="mt-2 grid grid-cols-7 gap-1">
        {REWARDS.map((amount, i) => {
          const done = i < dayIndex || (claimedToday && i === dayIndex);
          return (
            <span
              key={amount}
              title={`Day ${i + 1} · ${amount} coins`}
              className={cn(
                "grid h-5 place-items-center rounded-md border text-[9px] font-bold tabular-nums",
                done
                  ? "border-[#e8c56b] bg-[#fdf1d6] text-[#c98a1e]"
                  : i === dayIndex
                    ? "border-[#e85d4c] bg-[#fdece5] text-[#c2452f]"
                    : "border-[#e6d4ba] bg-[#f2e7d5] text-[#c3b09a]"
              )}
            >
              {done ? <Check className="size-3" /> : i + 1}
            </span>
          );
        })}
      </div>

      <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#7d6656]">
        <Coins className="size-3 text-[#c98a1e]" /> +{payout} coins
        {streakBonus > 0 && (
          <span className="rounded bg-[#fdf1d6] px-1 py-0.5 text-[#c98a1e]">
            +{streakBonus} streak
          </span>
        )}
        {dias > 0 && (
          <>
            <Gem className="size-3 text-[#3f86bb]" /> +{dias} dias
          </>
        )}
      </p>

      <button
        type="button"
        onClick={claim}
        disabled={claimedToday || busy || !user}
        className={cn(
          "mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg text-[11px] font-bold transition",
          claimedToday
            ? "border border-[#a8d8bd] bg-[#ebf7ef] text-[#2f7d55]"
            : "bg-gradient-to-b from-[#f2836d] to-[#d9483a] text-[#fff8f2] shadow-[0_8px_18px_-12px_rgba(217,72,58,0.9)] hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
        )}
      >
        {claimedToday ? (
          <>
            <Check className="size-3" /> Claimed today
          </>
        ) : (
          <>
            <Gift className="size-3" /> {busy ? "Claiming…" : "Claim reward"}
          </>
        )}
      </button>

      {error && <p className="mt-1.5 text-[10px] font-semibold text-[#c2452f]">{error}</p>}
    </div>
  );
}