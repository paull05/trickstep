const base = 'http://127.0.0.1:5173';

async function request(path, options = {}, cookie = '') {
  const response = await fetch(base + path, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
      ...options.headers,
    },
  });
  const setCookie = response.headers.get('set-cookie');
  const nextCookie = setCookie ? setCookie.split(';')[0] : cookie;
  const body = await response.json().catch(() => null);
  return { status: response.status, body, cookie: nextCookie };
}

const health = await request('/api/health/ready');
const levels = await request('/api/levels');
const email = `defense${Date.now()}@example.com`;
const username = `runner${String(Date.now()).slice(-8)}`;
const registration = await request('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({
    email,
    username,
    password: 'Defense123!',
  }),
});

const code = registration.body?.data?.developmentCode;
const verification = code
  ? await request('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    })
  : null;

const run = verification?.status === 200
  ? await request('/api/runs', {
      method: 'POST',
      body: JSON.stringify({ levelIndex: 0, time: 12.5, deaths: 0 }),
    }, verification.cookie)
  : null;

const history = run?.status === 201
  ? await request('/api/runs/me', {}, run.cookie)
  : null;
const leaderboard = await request('/api/runs/leaderboard');

const liveLogin = await request('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password: 'Defense123!' }),
});

const liveMe = liveLogin.status === 200
  ? await request('/api/auth/me', {}, liveLogin.cookie)
  : null;

const liveLogout = liveLogin.status === 200
  ? await request('/api/auth/logout', { method: 'POST' }, liveLogin.cookie)
  : null;

const liveMeAfterLogout = liveLogout?.status === 200
  ? await request('/api/auth/me', {}, liveLogout.cookie)
  : null;

const summary = {
  health: [health.status, health.body?.status],
  levels: [levels.status, levels.body?.data?.length],
  registration: registration.status,
  developmentCodeReturned: Boolean(code),
  verification: verification?.status,
  run: run?.status,
  history: history?.status,
  leaderboard: leaderboard.status,
  liveLogin: liveLogin.status,
  liveMe: liveMe?.status,
  liveLogout: liveLogout.status,
  liveMeAfterLogout: liveMeAfterLogout?.status,
};

console.log(JSON.stringify(summary, null, 2));

if (
  health.status !== 200
  || levels.status !== 200
  || registration.status !== 201
  || verification?.status !== 200
  || run?.status !== 201
  || history?.status !== 200
  || leaderboard.status !== 200
  || liveLogin.status !== 200
  || liveLogout?.status !== 200
  || liveMe?.status !== 200
  || liveMeAfterLogout?.status !== 401
) {
  process.exitCode = 1;
}
