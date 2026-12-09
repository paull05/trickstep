async function playerRequest(path, options = {}) {
  const response = await fetch(`/api/player${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Player request failed');
    error.code = body?.error?.code || 'PLAYER_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return body?.data ?? body;
}

export function updatePlayerProfile({ username }) {
  return playerRequest('/profile', {
    method: 'PATCH',
    body: JSON.stringify({ username }),
  });
}

export function uploadPlayerAvatar(avatarUri) {
  return playerRequest('/avatar', {
    method: 'POST',
    body: JSON.stringify({ avatarUri }),
  });
}

export async function claimDailyReward() {
  const response = await fetch('/api/player/daily-reward', {
    method: 'POST',
    headers: { Accept: 'application/json' },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Daily reward request failed');
    error.code = body?.error?.code || 'DAILY_REWARD_FAILED';
    throw error;
  }
  return body?.data ?? body;
}
