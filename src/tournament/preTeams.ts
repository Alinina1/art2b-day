import { PRE_REGISTERED_TEAMS } from '../data/preRegisteredTeams';
import type { AppState } from '../types';
import { hasAnyGameResult } from './standings';

/** Можно загрузить заявки, если категории пустые и жеребьёвка не проводилась */
export function canLoadPreRegisteredTeams(state: AppState): boolean {
  const isEmpty = (cat: AppState['youth']) =>
    !cat.drawn &&
    cat.teamNames.length === 0 &&
    cat.games.length === 0;

  return isEmpty(state.youth) && isEmpty(state.men);
}

/** Заполняет списки команд из заявок */
export function loadPreRegisteredTeams(state: AppState): AppState | string {
  if (!canLoadPreRegisteredTeams(state)) {
    return 'Загрузка доступна только при пустых категориях (без команд и жеребьёвки)';
  }

  if (
    hasAnyGameResult(state.youth.games) ||
    hasAnyGameResult(state.men.games)
  ) {
    return 'Сначала очистите все данные турнира';
  }

  return {
    ...state,
    youth: {
      ...state.youth,
      teamNames: [...PRE_REGISTERED_TEAMS.youth],
    },
    men: {
      ...state.men,
      teamNames: [...PRE_REGISTERED_TEAMS.men],
    },
    scheduleBuilt: false,
  };
}
