import type { AppState, Game } from '../types';
import { getGlobalSchedule } from './schedule';

/** Парсит время в формате ЧЧ:ММ (24 ч) */
export function parseTime24(value: string): { hours: number; minutes: number } | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const hours = Number(m[1]);
  const minutes = Number(m[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
}

/** Форматирует время ЧЧ:ММ */
export function formatTime24(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function addMinutesToTime(timeStr: string, minutesToAdd: number): string | null {
  const t = parseTime24(timeStr);
  if (!t) return null;
  const total = t.hours * 60 + t.minutes + minutesToAdd;
  return formatTime24(Math.floor(total / 60), total % 60);
}

export function isPlayoffRound(round: Game['round']): boolean {
  return round !== 'group';
}

/**
 * Время начала игры: групповые — от начала турнира подряд,
 * плей-офф — от времени начала плей-офф (после перерыва).
 */
export function getGameStartTime(game: Game, state: AppState): string | null {
  if (game.playOrder < 1 || state.gameDurationMinutes < 1) return null;

  const schedule = getGlobalSchedule(state);
  const duration = state.gameDurationMinutes;

  if (game.round === 'group') {
    const groupGames = schedule.filter((g) => g.round === 'group');
    const index = groupGames.findIndex((g) => g.id === game.id);
    if (index < 0) return null;
    return addMinutesToTime(state.tournamentStartTime, index * duration);
  }

  const playoffGames = schedule.filter((g) => isPlayoffRound(g.round));
  const index = playoffGames.findIndex((g) => g.id === game.id);
  if (index < 0) return null;
  return addMinutesToTime(state.playoffStartTime, index * duration);
}
