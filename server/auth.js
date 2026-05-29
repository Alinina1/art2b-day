import crypto from 'node:crypto';

/** Логин администратора (захардкожен) */
export const ADMIN_LOGIN = 'admin';

/** Пароль администратора (захардкожен) */
export const ADMIN_PASSWORD = 'art2b2026';

const COOKIE_NAME = 'art2b_session';
const SECRET = process.env.SESSION_SECRET || 'art2b-day-local-secret';
const MAX_AGE_SEC = 60 * 60 * 24 * 7;

/** Разбирает заголовок Cookie */
export function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
}

/** Создаёт подписанный токен сессии */
export function createSessionToken() {
  const payload = String(Date.now());
  return `${payload}.${sign(payload)}`;
}

/** Проверяет токен из cookie */
export function isAuthenticated(req) {
  const token = parseCookies(req.headers?.cookie)[COOKIE_NAME];
  if (!token) return false;

  const dot = token.lastIndexOf('.');
  if (dot === -1) return false;

  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(payload);

  if (sig.length !== expected.length) return false;

  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

/** Заголовок Set-Cookie для входа */
export function sessionCookieHeader(token) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${MAX_AGE_SEC}`,
  ];
  return parts.join('; ');
}

/** Заголовок Set-Cookie для выхода */
export function clearSessionCookieHeader() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function checkCredentials(login, password) {
  return login === ADMIN_LOGIN && password === ADMIN_PASSWORD;
}
