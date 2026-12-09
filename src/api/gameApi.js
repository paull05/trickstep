export async function fetchLevelCatalog({ signal } = {}) {
  const response = await fetch('/api/levels', {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    const error = new Error(`Level catalog request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const body = await response.json();
  if (!Array.isArray(body?.data)) {
    throw new Error('Level catalog response has an invalid shape');
  }

  return body.data.filter(
    (level) => Number.isInteger(level.levelIndex) && typeof level.name === 'string'
  );
}
