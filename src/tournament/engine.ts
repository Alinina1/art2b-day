import type { AppState, CategoryId, Game } from '../types';
import { MAX_SCORE } from '../types';
import { splitIntoGroups, generateGroupGames } from './draw';
import { createPlayoffPlaceholders, rebuildPlayoffs } from './playoff';
import { buildInterleavedSchedule } from './schedule';
import { hasAnyGameResult, isPlayed } from './standings';

/** Можно ли перетасовать группы (жеребьёвка была, счётов ещё нет) */
export function canRedrawCategory(
  cat: AppState[CategoryId],
): boolean {
  return cat.drawn && !hasAnyGameResult(cat.games);
}

/** Проводит жеребьёвку для одной категории */
export function runDrawForCategory(
  state: AppState,
  category: CategoryId,
): AppState | string {
  const cat = state[category];
  const names = cat.teamNames.map((n) => n.trim()).filter(Boolean);

  if (names.length < 6) {
    return 'Нужно минимум 6 команд (по 3 в каждой группе)';
  }

  const unique = new Set(names);
  if (unique.size !== names.length) {
    return 'Названия команд должны быть уникальными';
  }

  const groups = splitIntoGroups(names);
  if (groups.A.length < 3 || groups.B.length < 3) {
    return 'В каждой группе должно быть минимум 3 команды';
  }

  const groupGamesA = generateGroupGames(groups.A, 'A', category, category);
  const groupGamesB = generateGroupGames(groups.B, 'B', category, category);
  const games: Game[] = [
    ...groupGamesA,
    ...groupGamesB,
    ...createPlayoffPlaceholders(category),
  ].map((g) => ({
    ...g,
    playOrder: 0,
  }));

  const newState: AppState = {
    ...state,
    [category]: {
      teamNames: names,
      drawn: true,
      groups,
      games,
    },
    scheduleBuilt: false,
  };

  return buildInterleavedSchedule(newState);
}

/** Повторная жеребьёвка — новые группы и матчи, пока нет результатов */
export function runRedrawForCategory(
  state: AppState,
  category: CategoryId,
): AppState | string {
  const cat = state[category];
  if (!cat.drawn) {
    return 'Сначала проведите жеребьёвку';
  }
  if (hasAnyGameResult(cat.games)) {
    return 'Повторная жеребьёвка недоступна: уже введён счёт хотя бы одной игры';
  }
  return runDrawForCategory(state, category);
}

/** Обновляет счёт игры и пересобирает плей-офф */
export function updateGameScore(
  state: AppState,
  category: CategoryId,
  gameId: string,
  scoreA: number,
  scoreB: number,
): AppState | string {
  if (scoreA < 0 || scoreA > MAX_SCORE || scoreB < 0 || scoreB > MAX_SCORE) {
    return `Счёт — от 0 до ${MAX_SCORE}`;
  }
  if (scoreA === scoreB) return 'Ничья недопустима — укажите победителя';

  const cat = state[category];
  const game = cat.games.find((g) => g.id === gameId);
  if (!game) return 'Игра не найдена';

  let games = cat.games.map((g) =>
    g.id === gameId ? { ...g, scoreA, scoreB } : g,
  );

  games = rebuildPlayoffs(category, cat.groups, games);

  const newState: AppState = {
    ...state,
    [category]: { ...cat, games },
    scheduleBuilt: false,
  };

  return buildInterleavedSchedule(newState);
}

/** Сбрасывает результат игры и пересобирает плей-офф */
export function clearGameScore(
  state: AppState,
  category: CategoryId,
  gameId: string,
): AppState | string {
  const cat = state[category];
  const game = cat.games.find((g) => g.id === gameId);
  if (!game) return 'Игра не найдена';
  if (!isPlayed(game)) return 'Счёт этой игры не введён';

  let games = cat.games.map((g) =>
    g.id === gameId ? { ...g, scoreA: null, scoreB: null } : g,
  );

  games = rebuildPlayoffs(category, cat.groups, games);

  const newState: AppState = {
    ...state,
    [category]: { ...cat, games },
    scheduleBuilt: false,
  };

  return buildInterleavedSchedule(newState);
}

/** Проверяет, доступна ли игра для ввода результата */
export function canEnterScore(state: AppState, game: Game): boolean {
  if (!game.teamA || !game.teamB) return false;
  if (isPlayed(game)) return true;

  const cat = state[game.category];
  const games = cat.games;

  if (game.round === 'group') return true;

  if (game.round === 'qualifier') {
    const groupDone =
      games
        .filter((g) => g.round === 'group')
        .every((g) => isPlayed(g));
    return groupDone;
  }

  if (game.round === 'semifinal') {
    const q = games.filter((g) => g.round === 'qualifier');
    return q.length === 2 && q.every(isPlayed);
  }

  if (game.round === 'third' || game.round === 'final') {
    const sf = games.filter((g) => g.round === 'semifinal');
    return sf.length === 2 && sf.every(isPlayed);
  }

  return false;
}

/** Жеребьёвка / повторная жеребьёвка для категорий с ≥6 командами */
export function runDrawAll(state: AppState): AppState | string {
  let s = state;
  let touched = false;

  for (const category of ['youth', 'men'] as const) {
    const cat = s[category];
    if (cat.teamNames.filter((n) => n.trim()).length < 6) continue;
    if (cat.drawn && hasAnyGameResult(cat.games)) continue;

    const r = runDrawForCategory(s, category);
    if (typeof r === 'string') return r;
    s = r;
    touched = true;
  }

  if (!touched) {
    if (!s.youth.drawn && !s.men.drawn) {
      return 'Добавьте команды (минимум 6 в категории) и проведите жеребьёвку';
    }
    return 'Жеребьёвка недоступна: во всех готовых категориях уже есть результаты игр';
  }

  return buildInterleavedSchedule(s);
}
