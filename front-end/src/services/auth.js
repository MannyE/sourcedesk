const LOGIN_URL = '/api/auth/login';
const LOGOUT_URL = '/api/auth/logout';
const SESSION_KEY = 'sourcedesk.admin';

// Demo mode accepts any username and password so the admin portal can be inspected.
// Set VITE_ADMIN_AUTH=backend to send credentials to LOGIN_URL instead.
export const DEMO_AUTH = import.meta.env?.VITE_ADMIN_AUTH !== 'backend';

export function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || typeof session.email !== 'string') return null;
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

// Point LOGIN_URL at your admin sign-in route.
// Success JSON: { token, email, name }. Failure JSON: { message }.
export async function loginAdmin({ email, password }) {
  if (DEMO_AUTH) {
    const name = email.includes('@') ? email.split('@')[0] : email;
    return { email, name, token: '' };
  }
  let response;
  try {
    response = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error('Could not reach the sign-in service.');
  }
  const type = response.headers.get('content-type') || '';
  if (!type.includes('application/json')) {
    throw new Error('Could not reach the sign-in service.');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof body.message === 'string' ? body.message : 'Those credentials were not accepted.');
  }
  return {
    email: typeof body.email === 'string' ? body.email : email,
    name: typeof body.name === 'string' ? body.name : (typeof body.email === 'string' ? body.email : email),
    token: typeof body.token === 'string' ? body.token : (typeof body.accessToken === 'string' ? body.accessToken : ''),
  };
}

export async function logoutAdmin(session) {
  if (DEMO_AUTH) {
    clearSession();
    return;
  }
  try {
    await fetch(LOGOUT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      credentials: 'include',
    });
  } catch {
    // Local sign-out still completes when the API is unreachable.
  }
  clearSession();
}
