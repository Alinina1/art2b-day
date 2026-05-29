import { useState, useEffect } from 'react';
import type { Game } from '../types';
import { MAX_SCORE } from '../types';
import { isPlayed } from '../tournament/standings';

const SCORE_OPTIONS = Array.from({ length: MAX_SCORE + 1 }, (_, i) => i);

interface Props {
  game: Game;
  disabled: boolean;
  onSave: (scoreA: number, scoreB: number) => void;
  onClear?: () => void;
}

export function ScoreInput({ game, disabled, onSave, onClear }: Props) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  useEffect(() => {
    setA(game.scoreA !== null ? String(game.scoreA) : '');
    setB(game.scoreB !== null ? String(game.scoreB) : '');
  }, [game.scoreA, game.scoreB, game.id]);

  const played = isPlayed(game);
  const teamsReady = Boolean(game.teamA && game.teamB);

  const save = () => {
    if (a === '' || b === '') return;
    const scoreA = Number(a);
    const scoreB = Number(b);
    if (scoreA === scoreB) return;
    onSave(scoreA, scoreB);
  };

  const teamName = (name: string | null) => name ?? 'Определится позже';

  return (
    <div className={`score-input ${played ? 'played' : ''} ${disabled ? 'locked' : ''}`}>
      <div className="score-teams">
        <span
          className={`${played && game.scoreA! > game.scoreB! ? 'winner' : ''}${!game.teamA ? ' tbd' : ''}`}
        >
          {teamName(game.teamA)}
        </span>
        <span className="vs">vs</span>
        <span
          className={`${played && game.scoreB! > game.scoreA! ? 'winner' : ''}${!game.teamB ? ' tbd' : ''}`}
        >
          {teamName(game.teamB)}
        </span>
      </div>

      {!teamsReady && (
        <p className="locked-msg">Участники определятся по итогам предыдущих игр</p>
      )}

      {teamsReady && !disabled && (
        <div className="score-fields">
          <select
            value={a}
            onChange={(e) => setA(e.target.value)}
            aria-label={`Счёт ${game.teamA}`}
          >
            <option value="">—</option>
            {SCORE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span>:</span>
          <select
            value={b}
            onChange={(e) => setB(e.target.value)}
            aria-label={`Счёт ${game.teamB}`}
          >
            <option value="">—</option>
            {SCORE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-small"
            onClick={save}
            disabled={a === '' || b === '' || a === b}
          >
            Сохранить
          </button>
          {played && onClear && (
            <button
              type="button"
              className="btn btn-small btn-clear-score"
              onClick={onClear}
            >
              Очистить
            </button>
          )}
        </div>
      )}

      {teamsReady && disabled && !played && (
        <p className="locked-msg">Дождитесь предыдущих игр этапа</p>
      )}

      {played && (
        <p className="final-score">
          {game.scoreA} : {game.scoreB}
        </p>
      )}
    </div>
  );
}
