import DailyReward from "./DailyReward";

// The right-hand rail on the game menu: today's collectable reward.
export default function MenuRail() {
  return (
    <div className="flex flex-col gap-2">
      <DailyReward />
    </div>
  );
}