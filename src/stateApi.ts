import type { AppState } from './types';
import { initialAppState } from './types';
import { normalizeAppState } from './stateNormalize';

const API_URL = '/api/tournament';

const fetchOpts = { credentials: 'include' as RequestCredentials };

export async function fetchAppState(): Promise<AppState> {
  const res = await fetch(API_URL, { ...fetchOpts, cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Не удалось загрузить данные турнира');
  }
  const raw = await res.json();
  if (raw === null) {
    return initialAppState();
  }
  return normalizeAppState(raw);
}

export async function persistAppState(state: AppState): Promise<void> {
  const res = await fetch(API_URL, {
    ...fetchOpts,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  if (res.status === 401) {
    throw new Error('UNAUTHORIZED');
  }
  if (!res.ok) {
    throw new Error('Не удалось сохранить данные турнира');
  }
}

export async function removeAppState(): Promise<void> {
  const res = await fetch(API_URL, { ...fetchOpts, method: 'DELETE' });
  if (res.status === 401) {
    throw new Error('UNAUTHORIZED');
  }
  if (!res.ok) {
    throw new Error('Не удалось очистить данные турнира');
  }
}
