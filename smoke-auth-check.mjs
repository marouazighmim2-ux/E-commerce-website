import crypto from 'node:crypto';

const base = 'http://localhost:5000';
const cookieJar = new Map();

const setCookiesFromHeaders = (headers) => {
  const raw = headers.get('set-cookie');
  if (!raw) return;

  const parts = raw.split(/,(?=(?:[^\"]|\"[^\"]*\")*$)/);
  for (const part of parts) {
    const match = part.match(/^([^=;]+)=([^;]*);?/);
    if (!match) continue;
    const name = match[1].trim();
    const value = match[2].trim();
    if (name === 'token' && value === '') {
      cookieJar.delete(name);
    } else {
      cookieJar.set(name, value);
    }
  }
};

const buildCookieHeader = () => Array.from(cookieJar.entries()).map(([name, value]) => `${name}=${value}`).join('; ');

const makeRequest = async (path, options = {}) => {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      ...(options.headers ?? {}),
      ...(buildCookieHeader() ? { Cookie: buildCookieHeader() } : {}),
    },
    credentials: 'include',
  });

  setCookiesFromHeaders(response.headers);
  const text = await response.text();
  return { status: response.status, text };
};

const adminEmail = 'smoke-admin-' + crypto.randomUUID() + '@example.com';
const customerEmail = 'smoke-customer-' + crypto.randomUUID() + '@example.com';

const adminAttempt = await makeRequest('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ fullName: 'Admin Attempt', email: adminEmail, password: 'Pass123!', role: 'ADMIN' }),
});
console.log('ADMIN_ATTEMPT_STATUS=' + adminAttempt.status);
console.log(adminAttempt.text);

const registerResult = await makeRequest('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ fullName: 'Smoke Customer', email: customerEmail, password: 'Pass123!' }),
});
console.log('REGISTER_STATUS=' + registerResult.status);
console.log(registerResult.text);

const meResult = await makeRequest('/api/auth/me');
console.log('ME_STATUS=' + meResult.status);
console.log(meResult.text);

const logoutResult = await makeRequest('/api/auth/logout', { method: 'POST' });
console.log('LOGOUT_STATUS=' + logoutResult.status);
console.log(logoutResult.text);

const meAfterLogout = await makeRequest('/api/auth/me');
console.log('ME_AFTER_LOGOUT_STATUS=' + meAfterLogout.status);
console.log(meAfterLogout.text);
