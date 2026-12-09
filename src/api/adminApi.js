async function adminRequest(path, options = {}) {
  const response = await fetch(`/api/admin${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Admin request failed');
    error.code = body?.error?.code || 'ADMIN_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return body?.data ?? body;
}

export const fetchAdminStats = () => adminRequest('/stats');
export const fetchAdminPlayers = ({ limit = 25, offset = 0, search = '' } = {}) =>
  adminRequest(`/players?limit=${limit}&offset=${offset}&search=${encodeURIComponent(search)}`);
export const fetchAdminPlayer = (id) => adminRequest(`/players/${encodeURIComponent(id)}`);
export const resetAdminPlayer = (id) => adminRequest(`/players/${encodeURIComponent(id)}/reset-progress`, { method: 'POST' });
export const unlockAdminPlayer = (id) => adminRequest(`/players/${encodeURIComponent(id)}/unlock-all`, { method: 'POST' });
export const rewardAdminPlayer = (id, { coins = 0, diamonds = 0 }) =>
  adminRequest(`/players/${encodeURIComponent(id)}/reward`, { method: 'POST', body: JSON.stringify({ coins, diamonds }) });
export const verifyAdminPlayer = (id) => adminRequest(`/players/${encodeURIComponent(id)}/verify`, { method: 'POST' });
export const resetAdminPlayerMfa = (id) => adminRequest(`/players/${encodeURIComponent(id)}/reset-mfa`, { method: 'POST' });
export const deleteAdminPlayer = (id) => adminRequest(`/players/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const fetchAdminLogs = (limit = 100, { event = 'all', search = '', offset = 0 } = {}) => {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (event && event !== 'all') params.set('event', event);
  if (search) params.set('search', search);
  return adminRequest(`/logs?${params}`);
};
export const fetchAdminBackups = () => adminRequest('/backups');
export const createAdminBackup = (label) => adminRequest('/backups', { method: 'POST', body: JSON.stringify({ label }) });
export const restoreAdminBackup = (id) => adminRequest(`/backups/${encodeURIComponent(id)}/restore`, { method: 'POST' });
export const deleteAdminBackup = (id) => adminRequest(`/backups/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const fetchAdminCounts = () => adminRequest('/counts');
export const fetchAdminTables = () => adminRequest('/tables');
export const fetchAdminTableRows = (tableName) => adminRequest(`/tables/${encodeURIComponent(tableName)}`);

export async function exportAdminDatabase() {
  const response = await fetch('/api/admin/export');
  if (!response.ok) throw new Error('Database export is unavailable');
  return response.blob();
}

export async function downloadAdminBackup(id) {
  const response = await fetch(`/api/admin/backups/${encodeURIComponent(id)}/download`);
  if (!response.ok) throw new Error('Backup download is unavailable');
  return response.blob();
}
