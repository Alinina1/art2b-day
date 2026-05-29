import type { CategoryId, Game, GroupId } from '../types';

/** Перемешивает массив (Фишер–Йетс) */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Делит команды на две группы (при нечётном — в A на одну больше) */
export function splitIntoGroups(teams: string[]): { A: string[]; B: string[] } {
  const shuffled = shuffle(teams);
  const mid = Math.ceil(shuffled.length / 2);
  return {
    A: shuffled.slice(0, mid),
    B: shuffled.slice(mid),
  };
}

/**
 * Генерирует групповые игры: каждая команда играет ровно 2 матча
 * с разными соперниками (цикл по случайной перестановке).
 */
export function generateGroupGames(
  groupTeams: string[],
  group: GroupId,
  category: CategoryId,
  idPrefix: string,
): Omit<Game, 'playOrder'>[] {
  if (groupTeams.length < 3) {
    throw new Error(
      `В группе ${group} должно быть минимум 3 команды (сейчас ${groupTeams.length})`,
    );
  }

  const ordered = shuffle(groupTeams);
  const games: Omit<Game, 'playOrder'>[] = [];
  const n = ordered.length;

  for (let i = 0; i < n; i++) {
    const teamA = ordered[i];
    const teamB = ordered[(i + 1) % n];
    games.push({
      id: `${idPrefix}-g${group}-${i}`,
      category,
      round: 'group',
      group,
      teamA,
      teamB,
      scoreA: null,
      scoreB: null,
      label: `Группа ${group}: ${teamA} — ${teamB}`,
    });
  }

  return games;
}

let gameIdCounter = 0;

export function nextGameId(): string {
  gameIdCounter += 1;
  return `g-${Date.now()}-${gameIdCounter}`;
}
