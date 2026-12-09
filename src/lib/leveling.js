// Player leveling. The level is always derived from the stored XP, so the badge,
// the bar and the rewards can never drift apart.
export const MAX_LEVEL = 60;

// XP needed to climb from `level` to the next one; later levels cost more.
export function xpToNext(level = 1) {
  return 120 + level * 60;
}

export function levelFromXp(xp = 0) {
  let level = 1;
  let into = Math.max(0, Math.floor(Number(xp) || 0));
  while (level < MAX_LEVEL && into >= xpToNext(level)) {
    into -= xpToNext(level);
    level += 1;
  }
  if (level >= MAX_LEVEL) return { level, into: 0, need: 0, pct: 100 };
  const need = xpToNext(level);
  return { level, into, need, pct: Math.min(100, Math.round((into / need) * 100)) };
}

// Every clear pays XP: more on later stages, plus a bonus for a first clear, a
// new best time and a run without a single death.
export function xpForRun({ levelIndex = 0, deaths = 0, isBest = false, firstClear = false }) {
  return (
    30 +
    levelIndex * 6 +
    (firstClear ? 25 : 0) +
    (isBest ? 15 : 0) +
    (deaths === 0 ? 20 : 0)
  );
}

// Three stars for a clean run, two for a scrappy one, one just for finishing.
export function starsForClear(deaths = 0) {
  if (deaths <= 0) return 3;
  if (deaths <= 2) return 2;
  return 1;
}

export function totalStars(best = {}) {
  return Object.values(best || {}).reduce(
    (sum, run) => sum + (run ? starsForClear(run.deaths ?? 0) : 0),
    0
  );
}