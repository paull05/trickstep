import { fetchAdminStats } from "@/api/adminApi";

// One load for the all-players admin views: every player's totals, how many
// clears each stage has across the app, and who signed up last. The result is
// shared for half a minute, so opening the dashboard again does not spend the
// platform's aggregate budget twice.
const OVERVIEW_TTL = 30000;
let overviewCache = { at: 0, data: null };
let overviewInFlight = null;

export async function loadAdminOverview() {
  if (overviewCache.data && Date.now() - overviewCache.at < OVERVIEW_TTL) {
    return overviewCache.data;
  }
  if (overviewInFlight) return overviewInFlight;
  overviewInFlight = fetchOverview().finally(() => {
    overviewInFlight = null;
  });
  return overviewInFlight;
}

async function fetchOverview() {
  const overview = await fetchAdminStats();

  const data = {
    totals: {
      count: overview.totalPlayers,
      sum_total_runs: overview.totalRuns,
      sum_total_deaths: overview.totalDeaths,
      sum_total_seconds: overview.totalSeconds,
    },
    clears: overview.clears || {},
    newest: overview.newest || [],
  };
  overviewCache = { at: Date.now(), data };
  return data;
}