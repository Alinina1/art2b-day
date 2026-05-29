import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
} from './authHandlers.js';
import {
  handleDeleteState,
  handleGetState,
  handlePutState,
} from './tournamentApiMiddleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT) || 4173;

const app = express();

app.get('/api/auth/me', (req, res) => {
  handleAuthMe(req, res);
});

app.post('/api/auth/login', (req, res) => {
  handleAuthLogin(req, res);
});

app.post('/api/auth/logout', (req, res) => {
  handleAuthLogout(req, res);
});

app.get('/api/tournament', (req, res) => {
  handleGetState(req, res);
});

app.put('/api/tournament', (req, res) => {
  handlePutState(req, res);
});

app.delete('/api/tournament', (req, res) => {
  handleDeleteState(req, res);
});

app.use(express.static(dist));

app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(dist, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`День рождения АРТ КВАДРАТА: http://localhost:${port}`);
  console.log('Общие данные: data/tournament-state.json');
});
