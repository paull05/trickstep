async function runsRequest(path, options = {}) {
  const response = await fetch(`/api/runs${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Run request failed');
    error.code = body?.error?.code || 'RUN_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return body?.data ?? body;
}

export function submitRun({ levelIndex, time, deaths }) {
  return runsRequest('', {
    method: 'POST',
    body: JSON.stringify({ levelIndex, time, deaths }),
  });
}

export function fetchMyRuns({ levelIndex, limit = 50, offset = 0 } = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (levelIndex !== undefined && levelIndex !== '') params.set('levelIndex', String(levelIndex));
  return runsRequest(`/me?${params}`);
}

export function fetchLeaderboard(levelIndex) {
  const query = levelIndex === undefined ? '' : `?levelIndex=${encodeURIComponent(levelIndex)}`;
  return runsRequest(`/leaderboard${query}`);
}
