async function messagesRequest(path, options = {}) {
  const response = await fetch(`/api/messages${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Message request failed');
    error.code = body?.error?.code || 'MESSAGE_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return body?.data ?? body;
}

export function fetchMessages() {
  return messagesRequest('/');
}

export function fetchUnreadMessageCount() {
  return messagesRequest('/unread-count');
}

export function markMessageRead(messageId) {
  return messagesRequest(`/${encodeURIComponent(messageId)}/read`, { method: 'POST' });
}

export function sendMessage(message) {
  return messagesRequest('/', { method: 'POST', body: JSON.stringify(message) });
}