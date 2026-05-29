import {
  checkCredentials,
  clearSessionCookieHeader,
  createSessionToken,
  isAuthenticated,
  sessionCookieHeader,
} from './auth.js';

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

/** GET /api/auth/me */
export function handleAuthMe(req, res) {
  sendJson(res, 200, { isAdmin: isAuthenticated(req) });
}

/** POST /api/auth/login */
export async function handleAuthLogin(req, res) {
  try {
    const body = JSON.parse(await readBody(req));
    const login = String(body.login ?? '').trim();
    const password = String(body.password ?? '');

    if (!checkCredentials(login, password)) {
      sendJson(res, 401, { error: 'Неверный логин или пароль' });
      return;
    }

    const token = createSessionToken();
    res.setHeader('Set-Cookie', sessionCookieHeader(token));
    sendJson(res, 200, { isAdmin: true });
  } catch (err) {
    console.error('[auth] login error', err);
    sendJson(res, 400, { error: 'Некорректный запрос' });
  }
}

/** POST /api/auth/logout */
export function handleAuthLogout(_req, res) {
  res.setHeader('Set-Cookie', clearSessionCookieHeader());
  sendJson(res, 200, { isAdmin: false });
}

const AUTH_ROUTES = {
  '/api/auth/me': { GET: handleAuthMe },
  '/api/auth/login': { POST: handleAuthLogin },
  '/api/auth/logout': { POST: handleAuthLogout },
};

/** Connect-middleware для маршрутов авторизации */
export function authApiMiddleware(req, res, next) {
  const path = (req.url ?? '').split('?')[0];
  const route = AUTH_ROUTES[path];
  const handler = route?.[req.method ?? ''];

  if (!handler) {
    next();
    return;
  }

  Promise.resolve(handler(req, res)).catch((err) => {
    console.error('[auth] handler error', err);
    sendJson(res, 500, { error: 'Ошибка сервера' });
  });
}
