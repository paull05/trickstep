import { LEVELS } from "./levels";

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// Coins pay out on every clear: later levels are worth more, a new best, a fast
// run and a clean run each add a bonus, and deaths eat into it without ever
// wiping the whole reward.
export function coinsForRun({ levelIndex, deaths, isBest, time, prevBest }) {
  const base = 25 + levelIndex * 6;
  const penalty = Math.min(Math.floor(base / 2), Math.max(0, deaths) * 3);
  const speedBonus = prevBest && time <= prevBest.time * 0.9 ? 20 : 0;
  const perfectBonus = deaths === 0 ? 15 : 0;
  return Math.max(8, base + (isBest ? 10 : 0) + speedBonus + perfectBonus - penalty);
}

// Diamonds are the rare currency: one for beating your own record, two more the
// first time a level is cleared. They pay for the premium skins.
export function diasForRun({ isBest, firstClear }) {
  if (firstClear) return 2;
  return isBest ? 1 : 0;
}

export async function hydrateProgress() {
  try {
    const response = await fetch('/api/me/progress', { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const body = await response.json();
    return body?.data ?? null;
  } catch {
    return null;
  }
}

export async function recordRun({ levelIndex, time, deaths }) {
  const { submitRun } = await import('@/api/runsApi');
  const result = await submitRun({ levelIndex, time, deaths });
  const progress = await hydrateProgress();

  return {
    record: progress?.record,
    isBest: result.isBest,
    coinsEarned: result.coinsEarned,
    diasEarned: result.diamondsEarned,
    xpEarned: result.xpEarned,
    achievements: result.achievements,
  };
}