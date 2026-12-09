// Milestone rewards. Each one pays coins once, the first time its condition is
// true; the ids already paid live on the player's record.
export const ACHIEVEMENTS = [
  {
    id: "first_clear",
    label: "First steps",
    detail: "Clear your first stage",
    coins: 50,
    test: (s) => s.levelsCleared >= 1,
  },
  {
    id: "flawless",
    label: "Flawless",
    detail: "Clear a stage without dying",
    coins: 100,
    test: (s) => s.perfect,
  },
  {
    id: "veteran",
    label: "Veteran",
    detail: "Log 25 runs",
    coins: 150,
    test: (s) => s.totalRuns >= 25,
  },
  {
    id: "collector",
    label: "Coin collector",
    detail: "Hold 1,000 coins at once",
    coins: 200,
    test: (s) => s.coins >= 1000,
  },
  {
    id: "halfway",
    label: "Halfway there",
    detail: "Clear 10 stages",
    coins: 250,
    test: (s) => s.levelsCleared >= 10,
  },
  {
    id: "legend",
    label: "Campaign legend",
    detail: "Clear every stage",
    coins: 500,
    test: (s) => s.allCleared,
  },
];

export function newAchievements(state, owned = []) {
  const have = new Set(owned || []);
  return ACHIEVEMENTS.filter((item) => !have.has(item.id) && item.test(state));
}