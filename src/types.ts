/** Категория турнира */
export type CategoryId = 'youth' | 'men';

/** Группа внутри категории */
export type GroupId = 'A' | 'B';

/** Этап турнира */
export type RoundType =
  | 'group'
  | 'qualifier'
  | 'semifinal'
  | 'third'
  | 'final';

/** Одна игра */
export interface Game {
  id: string;
  category: CategoryId;
  round: RoundType;
  /** Для группового этапа — в какой группе игра */
  group?: GroupId;
  teamA: string | null;
  teamB: string | null;
  scoreA: number | null;
  scoreB: number | null;
  /** Порядковый номер на площадке (сквозной для обеих категорий) */
  playOrder: number;
  /** Подпись этапа для UI */
  label: string;
}

/** Состояние одной категории */
export interface CategoryState {
  teamNames: string[];
  drawn: boolean;
  groups: { A: string[]; B: string[] };
  games: Game[];
}

/** Полное состояние приложения */
export interface AppState {
  youth: CategoryState;
  men: CategoryState;
  /** Сквозной порядок игр (номера playOrder) */
  scheduleBuilt: boolean;
  /** Время начала турнира, формат ЧЧ:ММ */
  tournamentStartTime: string;
  /** Длительность одной игры на площадке, минуты */
  gameDurationMinutes: number;
  /** Время начала плей-офф (после перерыва), формат ЧЧ:ММ */
  playoffStartTime: string;
  /** Дата турнира (YYYY-MM-DD), только для отображения */
  tournamentDate: string;
  /** Тема оформления */
  theme: 'dark' | 'light';
}

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  youth: 'Юноши 14–21',
  men: 'Мужчины 22+',
};

export const emptyCategory = (): CategoryState => ({
  teamNames: [],
  drawn: false,
  groups: { A: [], B: [] },
  games: [],
});

/** Максимальное значение счёта в выпадающем списке */
export const MAX_SCORE = 22;

export const DEFAULT_START_TIME = '14:00';
export const DEFAULT_PLAYOFF_START_TIME = '19:30';
export const DEFAULT_GAME_DURATION = 10;

export const initialAppState = (): AppState => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    youth: emptyCategory(),
    men: emptyCategory(),
    scheduleBuilt: false,
    tournamentStartTime: DEFAULT_START_TIME,
    playoffStartTime: DEFAULT_PLAYOFF_START_TIME,
    gameDurationMinutes: DEFAULT_GAME_DURATION,
    tournamentDate: today,
    theme: 'dark',
  };
};
