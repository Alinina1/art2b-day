import type { Game, GroupId } from '../types';

/** Статистика команды в группе */
export interface TeamStanding {
  name: string;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  /** Разница очков (забито − пропущено) */
  diff: number;
}

/**
 * Собирает статистику команд по завершённым групповым играм.
 */
export function computeStandings(
  teams: string[],
  games: Game[],
  group: GroupId,
): TeamStanding[] {
  const stats = new Map<string, TeamStanding>();

  for (const t of teams) {
    stats.set(t, {
      name: t,
      wins: 0,
      losses: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      diff: 0,
    });
  }

  const groupGames = games.filter(
    (g) => g.round === 'group' && g.group === group && isPlayed(g),
  );

  for (const g of groupGames) {
    const a = g.teamA!;
    const b = g.teamB!;
    const sa = g.scoreA!;
    const sb = g.scoreB!;

    const stA = stats.get(a)!;
    const stB = stats.get(b)!;

    stA.pointsFor += sa;
    stA.pointsAgainst += sb;
    stB.pointsFor += sb;
    stB.pointsAgainst += sa;

    if (sa > sb) {
      stA.wins += 1;
      stB.losses += 1;
    } else if (sb > sa) {
      stB.wins += 1;
      stA.losses += 1;
    }
  }

  for (const st of stats.values()) {
    st.diff = st.pointsFor - st.pointsAgainst;
  }

  return [...stats.values()].sort(compareStandings);
}

/** Сравнение по правилам турнира: победы → разница → забито → меньше пропущено */
export function compareStandings(a: TeamStanding, b: TeamStanding): number {
  if (b.wins !== a.wins) return b.wins - a.wins;
  if (b.diff !== a.diff) return b.diff - a.diff;
  if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
  return a.pointsAgainst - b.pointsAgainst;
}

/** Есть ли хотя бы у одной игры сохранённый результат */
export function hasAnyGameResult(games: Game[]): boolean {
  return games.some(isPlayed);
}

export function isPlayed(g: Game): boolean {
  return (
    g.teamA !== null &&
    g.teamB !== null &&
    g.scoreA !== null &&
    g.scoreB !== null &&
    g.scoreA !== g.scoreB
  );
}

export function getWinner(g: Game): string | null {
  if (!isPlayed(g)) return null;
  return g.scoreA! > g.scoreB! ? g.teamA : g.teamB;
}

export function getLoser(g: Game): string | null {
  if (!isPlayed(g)) return null;
  return g.scoreA! > g.scoreB! ? g.teamB : g.teamA;
}

export function allGroupGamesPlayed(games: Game[], group: GroupId): boolean {
  const gg = games.filter((g) => g.round === 'group' && g.group === group);
  return gg.length > 0 && gg.every(isPlayed);
}
