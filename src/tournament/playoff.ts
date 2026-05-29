import type { CategoryId, Game } from '../types';
import {
  allGroupGamesPlayed,
  computeStandings,
  getLoser,
  getWinner,
  isPlayed,
} from './standings';

type GameDraft = Omit<Game, 'playOrder'>;

/** Создаёт зарезервированные слоты плей-офф (команды — позже) */
export function createPlayoffPlaceholders(category: CategoryId): Game[] {
  const prefix = category;
  const slot = (
    id: string,
    round: Game['round'],
    label: string,
  ): Game => ({
    id: `${prefix}-${id}`,
    category,
    round,
    teamA: null,
    teamB: null,
    scoreA: null,
    scoreB: null,
    playOrder: 0,
    label,
  });

  return [
    slot('q-ab', 'qualifier', 'Плей-ин: 2-е (гр. А) vs 3-е (гр. Б)'),
    slot('q-ba', 'qualifier', 'Плей-ин: 2-е (гр. Б) vs 3-е (гр. А)'),
    slot('sf1', 'semifinal', 'Полуфинал: 1-е (гр. А) vs победитель (Б2–А3)'),
    slot('sf2', 'semifinal', 'Полуфинал: 1-е (гр. Б) vs победитель (А2–Б3)'),
    slot('third', 'third', 'Матч за 3-е место'),
    slot('final', 'final', 'Финал за 1-е место'),
  ];
}

function upsertGame(games: Game[], draft: GameDraft): Game[] {
  const idx = games.findIndex((g) => g.id === draft.id);
  if (idx >= 0) {
    return games.map((g, i) =>
      i === idx
        ? {
            ...g,
            teamA: draft.teamA,
            teamB: draft.teamB,
            scoreA: draft.scoreA,
            scoreB: draft.scoreB,
            label: draft.label,
            round: draft.round,
          }
        : g,
    );
  }
  return [...games, { ...draft, playOrder: 0 }];
}

function ensurePlayoffSlots(games: Game[], category: CategoryId): Game[] {
  let result = games.filter(
    (g) => g.round === 'group' || g.id.startsWith(`${category}-`),
  );
  for (const p of createPlayoffPlaceholders(category)) {
    if (!result.some((g) => g.id === p.id)) {
      result.push(p);
    }
  }
  return result;
}

/**
 * Обновляет команды и счёт плей-офф по результатам (слоты не удаляются).
 */
export function rebuildPlayoffs(
  category: CategoryId,
  groups: { A: string[]; B: string[] },
  games: Game[],
): Game[] {
  const prefix = category;
  let result = ensurePlayoffSlots(games, category);

  const getPrev = (id: string) => games.find((g) => g.id === id);

  const qA2B3Id = `${prefix}-q-ab`;
  const qB2A3Id = `${prefix}-q-ba`;
  const sf1Id = `${prefix}-sf1`;
  const sf2Id = `${prefix}-sf2`;
  const thirdId = `${prefix}-third`;
  const finalId = `${prefix}-final`;

  const resetPlayoff = () => {
    for (const id of [qA2B3Id, qB2A3Id, sf1Id, sf2Id, thirdId, finalId]) {
      const p = createPlayoffPlaceholders(category).find((g) => g.id === id)!;
      result = upsertGame(result, {
        ...p,
        scoreA: null,
        scoreB: null,
      });
    }
  };

  if (!allGroupGamesPlayed(result, 'A') || !allGroupGamesPlayed(result, 'B')) {
    resetPlayoff();
    return result;
  }

  const stA = computeStandings(groups.A, result, 'A');
  const stB = computeStandings(groups.B, result, 'B');
  if (stA.length < 3 || stB.length < 3) {
    resetPlayoff();
    return result;
  }

  const [firstA, secondA, thirdA] = stA.map((s) => s.name);
  const [firstB, secondB, thirdB] = stB.map((s) => s.name);

  const prevA2B3 = getPrev(qA2B3Id);
  const prevB2A3 = getPrev(qB2A3Id);

  result = upsertGame(result, {
    id: qA2B3Id,
    category,
    round: 'qualifier',
    teamA: secondA,
    teamB: thirdB,
    scoreA: prevA2B3?.scoreA ?? null,
    scoreB: prevA2B3?.scoreB ?? null,
    label: 'Плей-ин: 2-е (гр. А) vs 3-е (гр. Б)',
  });

  result = upsertGame(result, {
    id: qB2A3Id,
    category,
    round: 'qualifier',
    teamA: secondB,
    teamB: thirdA,
    scoreA: prevB2A3?.scoreA ?? null,
    scoreB: prevB2A3?.scoreB ?? null,
    label: 'Плей-ин: 2-е (гр. Б) vs 3-е (гр. А)',
  });

  const qA2B3 = result.find((g) => g.id === qA2B3Id)!;
  const qB2A3 = result.find((g) => g.id === qB2A3Id)!;
  const qualifiersDone = isPlayed(qA2B3) && isPlayed(qB2A3);

  const wA2B3 = qualifiersDone ? getWinner(qA2B3) : null;
  const wB2A3 = qualifiersDone ? getWinner(qB2A3) : null;

  const prevSf1 = getPrev(sf1Id);
  const prevSf2 = getPrev(sf2Id);

  result = upsertGame(result, {
    id: sf1Id,
    category,
    round: 'semifinal',
    teamA: firstA,
    teamB: wB2A3,
    scoreA: qualifiersDone ? (prevSf1?.scoreA ?? null) : null,
    scoreB: qualifiersDone ? (prevSf1?.scoreB ?? null) : null,
    label: 'Полуфинал: 1-е (гр. А) vs победитель (Б2–А3)',
  });

  result = upsertGame(result, {
    id: sf2Id,
    category,
    round: 'semifinal',
    teamA: firstB,
    teamB: wA2B3,
    scoreA: qualifiersDone ? (prevSf2?.scoreA ?? null) : null,
    scoreB: qualifiersDone ? (prevSf2?.scoreB ?? null) : null,
    label: 'Полуфинал: 1-е (гр. Б) vs победитель (А2–Б3)',
  });

  const sf1 = result.find((g) => g.id === sf1Id)!;
  const sf2 = result.find((g) => g.id === sf2Id)!;
  const semisDone = qualifiersDone && isPlayed(sf1) && isPlayed(sf2);

  const prevThird = getPrev(thirdId);
  const prevFinal = getPrev(finalId);

  result = upsertGame(result, {
    id: thirdId,
    category,
    round: 'third',
    teamA: semisDone ? getLoser(sf1) : null,
    teamB: semisDone ? getLoser(sf2) : null,
    scoreA: semisDone ? (prevThird?.scoreA ?? null) : null,
    scoreB: semisDone ? (prevThird?.scoreB ?? null) : null,
    label: 'Матч за 3-е место',
  });

  result = upsertGame(result, {
    id: finalId,
    category,
    round: 'final',
    teamA: semisDone ? getWinner(sf1) : null,
    teamB: semisDone ? getWinner(sf2) : null,
    scoreA: semisDone ? (prevFinal?.scoreA ?? null) : null,
    scoreB: semisDone ? (prevFinal?.scoreB ?? null) : null,
    label: 'Финал за 1-е место',
  });

  return result;
}
