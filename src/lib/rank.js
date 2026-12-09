import { fetchLeaderboard } from "@/api/runsApi";

export const TIERS = [
  { min: 10, label: "Legend", tone: "#c98a1e" },
  { min: 8, label: "Master", tone: "#7f6be0" },
  { min: 6, label: "Diamond", tone: "#2f6d9e" },
  { min: 4, label: "Gold", tone: "#c08a2a" },
  { min: 2, label: "Silver", tone: "#8794a3" },
  { min: 0, label: "Bronze", tone: "#b06a3a" },
];

export function tierFor(level = 0) {
  return TIERS.find((t) => level >= t.min) || TIERS[TIERS.length - 1];
}

export function sortRank(rows) {
  return [...rows].sort(
    (a, b) => b.level - a.level || b.runs - a.runs || a.seconds - b.seconds
  );
}

// The ranking is a server aggregate, and the platform allows only 15 of those
// per minute per caller. Every screen shares one cached result instead of each
// one asking again, so live updates never run into that limit.
const RANK_TTL = 20000;
let rankCache = { at: 0, rows: [] };
let rankInFlight = null;

async function loadRank() {
  const rows = await fetchLeaderboard();
  const players = new Map();
  rows.forEach((row) => {
    const player = players.get(row.username) || { name: row.username, runs: 0, level: 0, seconds: 0 };
    player.runs += 1;
    player.level = Math.max(player.level, Number(row.levelIndex) + 1);
    player.seconds += Number(row.time) || 0;
    players.set(row.username, player);
  });
  const ranked = sortRank(
    [...players.values()].map((player) => ({ ...player, seconds: Math.round(player.seconds) }))
  );
  rankCache = { at: Date.now(), rows: ranked };
  return ranked;
}

// The one ranking every screen uses: highest level reached first, then runs,
// then fastest total time. Shared so the admin list matches the leaderboard.
// Pass { force: true } only after the player's own change (e.g. a rename).
export async function fetchRank({ force = false } = {}) {
  if (!force && Date.now() - rankCache.at < RANK_TTL) return rankCache.rows;
  if (rankInFlight) return rankInFlight;
  rankInFlight = loadRank().finally(() => {
    rankInFlight = null;
  });
  return rankInFlight;
}

// Name (case-insensitive) -> place, for tables that list players out of order.
export function rankLookup(rows) {
  const map = new Map();
  rows.forEach((row, index) => {
    const key = String(row.name || "").trim().toLowerCase();
    if (key && !map.has(key)) map.set(key, index + 1);
  });
  return (name) => map.get(String(name || "").trim().toLowerCase()) || 0;
}