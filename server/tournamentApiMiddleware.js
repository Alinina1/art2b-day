import {
  deleteStateFile,
  readStateFile,
  writeStateFile,
} from './stateFile.js';
import { isAuthenticated } from './auth.js';

const API_PATH = '/api/tournament';

function forbidden(res) {
  res.statusCode = 401;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Требуется вход администратора' }));
}

export async function handleGetState(_req, res) {
  try {
    const data = await readStateFile();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  } catch (err) {
    console.error('[api] read error', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Не удалось прочитать файл данных' }));
  }
}

export async function handlePutState(req, res) {
  if (!isAuthenticated(req)) {
    forbidden(res);
    return;
  }
  try {
    const body = await readBody(req);
    const parsed = JSON.parse(body);
    await writeStateFile(parsed);
    res.statusCode = 204;
    res.end();
  } catch (err) {
    console.error('[api] write error', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Не удалось сохранить данные' }));
  }
}

export async function handleDeleteState(req, res) {
  if (!isAuthenticated(req)) {
    forbidden(res);
    return;
  }
  try {
    await deleteStateFile();
    res.statusCode = 204;
    res.end();
  } catch (err) {
    console.error('[api] delete error', err);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Не удалось удалить данные' }));
  }
}

/** Connect-middleware для Vite dev / preview */
export function tournamentApiMiddleware(req, res, next) {
  const path = (req.url ?? '').split('?')[0];
  if (path !== API_PATH) {
    next();
    return;
  }

  if (req.method === 'GET') {
    handleGetState(req, res);
    return;
  }
  if (req.method === 'PUT') {
    handlePutState(req, res);
    return;
  }
  if (req.method === 'DELETE') {
    handleDeleteState(req, res);
    return;
  }

  res.statusCode = 405;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
