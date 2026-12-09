async function sessionsRequest(path, options = {}) {
  const response = await fetch(`/api/sessions${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error?.message || 'Session request failed');
  return body?.data ?? body;
}

export const savePlaySession = (session) => sessionsRequest('/', { method: 'POST', body: JSON.stringify(session) });
export const fetchPlaySessionSummary = () => sessionsRequest('/me/summary');

export async function fetchPublicRunSummary() {
  const response = await fetch('/api/runs/summary', { headers: { Accept: 'application/json' } });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error?.message || 'Run summary request failed');
  return body?.data ?? body;
}