import type { AppState, Game } from '../types';

const ROUND_SEQUENCE: Game['round'][] = [
  'group',
  'qualifier',
  'semifinal',
  'third',
  'final',
];

/**
 * Чередует игры категорий (юноши → мужчины → …) внутри одного этапа.
 */
function interleaveRound(
  youthGames: Game[],
  menGames: Game[],
): Game[] {
  const result: Game[] = [];
  const maxLen = Math.max(youthGames.length, menGames.length);

  for (let i = 0; i < maxLen; i++) {
    if (i < youthGames.length) result.push(youthGames[i]);
    if (i < menGames.length) result.push(menGames[i]);
  }

  return result;
}

function gamesOfRound(games: Game[], round: Game['round']): Game[] {
  return games
    .filter((g) => g.round === round)
    .sort((a, b) => {
      if (round === 'group') {
        const ga = (a.group ?? '').localeCompare(b.group ?? '');
        if (ga !== 0) return ga;
      }
      return a.id.localeCompare(b.id);
    });
}

/**
 * Порядок на площадке:
 * 1. Все групповые (юноши ↔ мужчины)
 * 2. Все плей-ин
 * 3. Все полуфиналы
 * 4. Все матчи за 3-е место
 * 5. Все финалы
 */
export function buildInterleavedSchedule(state: AppState): AppState {
  const youth = state.youth.games;
  const men = state.men.games;

  const ordered: Game[] = [];

  for (const round of ROUND_SEQUENCE) {
    const yRound = gamesOfRound(youth, round);
    const mRound = gamesOfRound(men, round);
    if (yRound.length === 0 && mRound.length === 0) continue;
    ordered.push(...interleaveRound(yRound, mRound));
  }

  let playOrder = 1;
  const orderMap = new Map<string, number>();
  for (const game of ordered) {
    orderMap.set(game.id, playOrder++);
  }

  const applyOrder = (games: Game[]) =>
    games.map((g) => ({
      ...g,
      playOrder: orderMap.get(g.id) ?? 0,
    }));

  return {
    ...state,
    youth: { ...state.youth, games: applyOrder(youth) },
    men: { ...state.men, games: applyOrder(men) },
    scheduleBuilt: true,
  };
}

/** Все игры обеих категорий в порядке проведения на площадке */
export function getGlobalSchedule(state: AppState): Game[] {
  const all = [...state.youth.games, ...state.men.games].filter(
    (g) => g.playOrder > 0,
  );
  return all.sort((a, b) => a.playOrder - b.playOrder);
}
