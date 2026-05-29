import type { AppState, Game } from '../types';
import { getGameStartTime, isPlayoffRound } from '../tournament/gameTime';

interface Props {
  game: Game;
  state: AppState;
}

/** Время начала игры на площадке */
export function GameTimeLabel({ game, state }: Props) {
  const time = getGameStartTime(game, state);

  if (!time) return null;

  return (
    <span
      className={`game-time${isPlayoffRound(game.round) ? ' game-time-playoff' : ''}`}
    >
      Начало: {time}
    </span>
  );
}
