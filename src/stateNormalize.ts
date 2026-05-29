import { initialAppState, type AppState, type CategoryId } from './types';
import { rebuildPlayoffs } from './tournament/playoff';
import { buildInterleavedSchedule } from './tournament/schedule';

/** Приводит сохранённый JSON к актуальному AppState */
export function normalizeAppState(raw: unknown): AppState {
  if (!raw || typeof raw !== 'object') {
    return initialAppState();
  }

  const parsed = raw as Partial<AppState>;
  const defaults = initialAppState();

  let loaded: AppState = {
    youth: { ...defaults.youth, ...parsed.youth },
    men: { ...defaults.men, ...parsed.men },
    scheduleBuilt: parsed.scheduleBuilt ?? false,
    tournamentStartTime:
      parsed.tournamentStartTime ?? defaults.tournamentStartTime,
    gameDurationMinutes:
      typeof parsed.gameDurationMinutes === 'number' &&
      parsed.gameDurationMinutes >= 1
        ? parsed.gameDurationMinutes
        : defaults.gameDurationMinutes,
    playoffStartTime:
      parsed.playoffStartTime ?? defaults.playoffStartTime,
    tournamentDate: parsed.tournamentDate ?? defaults.tournamentDate,
    theme:
      parsed.theme === 'light' || parsed.theme === 'dark'
        ? parsed.theme
        : defaults.theme,
  };

  for (const category of ['youth', 'men'] as CategoryId[]) {
    const cat = loaded[category];
    if (cat.drawn) {
      loaded = {
        ...loaded,
        [category]: {
          ...cat,
          games: rebuildPlayoffs(category, cat.groups, cat.games),
        },
      };
    }
  }

  if (loaded.youth.drawn || loaded.men.drawn) {
    loaded = buildInterleavedSchedule(loaded);
  }

  return loaded;
}
