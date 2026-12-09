async function authRequest(path, options = {}) {
  const response = await fetch(`/api/auth${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Authentication request failed');
    error.code = body?.error?.code || 'AUTH_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return body?.data ?? body;
}

export function registerAccount({ email, username, password }) {
  return authRequest('/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  });
}

export function verifyEmail({ email, code }) {
  return authRequest('/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export function resendVerification({ email }) {
  return authRequest('/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function getAuthProviders() {
  return authRequest('/providers');
}

export function loginAccount({ email, password }) {
  return authRequest('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function verifyTwoFactor({ email, code }) {
  return authRequest('/verify-2fa', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export function requestPasswordReset({ email }) {
  return authRequest('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function resetPassword({ token, newPassword }) {
  return authRequest('/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

export function getTwoFactorStatus() {
  return authRequest('/2fa');
}

export function setTwoFactorEnabled(enabled) {
  return authRequest('/2fa', {
    method: 'POST',
    body: JSON.stringify({ enabled }),
  });
}

export function setupTotp() {
  return authRequest('/totp/setup', { method: 'POST' });
}

export function enableTotp({ secret, code }) {
  return authRequest('/totp/enable', {
    method: 'POST',
    body: JSON.stringify({ secret, code }),
  });
}

export function disableTotp({ code }) {
  return authRequest('/totp/disable', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export function regenerateRecoveryCodes() {
  return authRequest('/recovery/regenerate', { method: 'POST' });
}

export function fetchActiveSessions() {
  return authRequest('/sessions');
}

export function revokeActiveSession(sessionId) {
  return authRequest(`/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
}

export function getCurrentUser() {
  return authRequest('/me');
}

export function logoutAccount() {
  return authRequest('/logout', { method: 'POST' });
}
