import { useRef, useState } from 'react';
import type { AppState, CategoryId, CategoryState, Game } from '../types';
import { CATEGORY_LABELS } from '../types';
import { ScoreInput } from './ScoreInput';
import { StandingsTable } from './StandingsTable';
import { canEnterScore } from '../tournament/engine';
import { isPlayed } from '../tournament/standings';
import { VisualPlayoffBracket } from './VisualPlayoffBracket';
import {
  bracketPngFilename,
  downloadElementPng,
} from '../utils/downloadBracketPng';
import { GameTimeLabel } from './GameTimeLabel';
import { formatTournamentDate } from '../utils/tournamentDate';

interface Props {
  category: CategoryId;
  cat: CategoryState;
  appState: AppState;
  readOnly?: boolean;
  onScore: (gameId: string, a: number, b: number) => void;
  onClearScore: (gameId: string) => void;
}

const ROUND_TITLES: Record<string, string> = {
  group: 'Групповой этап',
  qualifier: 'Плей-ин',
  semifinal: 'Полуфинал',
  third: 'За 3-е место',
  final: 'Финал',
};

/** Короткая подпись этапа для карточки игры */
function getGameStageBadge(g: Game): string | null {
  if (g.round === 'group' && g.group) {
    return g.group === 'A' ? 'Группа А' : 'Группа Б';
  }
  return ROUND_TITLES[g.round] ?? null;
}

export function Bracket({ category, cat, appState, readOnly = false, onScore, onClearScore }: Props) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExportPng = async () => {
    const el = captureRef.current;
    if (!el) return;

    setExportError(null);
    setExporting(true);

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });

    try {
      await downloadElementPng(el, bracketPngFilename(category));
    } catch {
      setExportError('Не удалось создать изображение. Попробуйте ещё раз.');
    } finally {
      setExporting(false);
    }
  };

  if (!cat.drawn) {
    return (
      <p className="empty-bracket">
        Проведите жеребьёвку для категории «{CATEGORY_LABELS[category]}»
      </p>
    );
  }

  const byRound = (round: string) =>
    cat.games.filter((g) => g.round === round);

  const groupA = byRound('group').filter((g) => g.group === 'A');
  const groupB = byRound('group').filter((g) => g.group === 'B');

  const renderGames = (games: typeof cat.games, title: string) => (
    <div className="bracket-round">
      <h4>{title}</h4>
      <div className="games-grid">
        {games.map((g) => (
          <div
            key={g.id}
            className={`game-card ${isPlayed(g) ? 'done' : ''}`}
          >
            <div className="game-meta">
              {(() => {
                const stage = getGameStageBadge(g);
                return stage ? (
                  <span className="game-stage">{stage}</span>
                ) : null;
              })()}
              <span className="game-order">
                {g.playOrder > 0 ? `Игра №${g.playOrder}` : '—'}
              </span>
              {g.playOrder > 0 && (
                <GameTimeLabel game={g} state={appState} />
              )}
            </div>
            <ScoreInput
              game={g}
              disabled={readOnly || !canEnterScore(appState, g)}
              onSave={(a, b) => onScore(g.id, a, b)}
              onClear={
                !readOnly && isPlayed(g) ? () => onClearScore(g.id) : undefined
              }
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bracket-wrapper">
      <div className="bracket-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExportPng}
          disabled={exporting}
        >
          {exporting ? 'Создание PNG…' : 'Скачать сетку (PNG)'}
        </button>
        {exportError && (
          <p className="export-error" role="alert">
            {exportError}
          </p>
        )}
      </div>

      <div
        ref={captureRef}
        className={`bracket bracket-capture-root${exporting ? ' is-exporting' : ''}`}
      >
        <div className="capture-header" aria-hidden={!exporting}>
          <p className="capture-tag">День рождения АРТ КВАДРАТА · Уфа</p>
          <h2 className="capture-title">{CATEGORY_LABELS[category]}</h2>
          <p className="capture-date">
            {formatTournamentDate(appState.tournamentDate)}
          </p>
        </div>

        <div className="groups-block">
          <div className="group-col">
            <StandingsTable teams={cat.groups.A} games={cat.games} group="A" />
            {renderGames(groupA, 'Группа А — матчи')}
          </div>
          <div className="group-col">
            <StandingsTable teams={cat.groups.B} games={cat.games} group="B" />
            {renderGames(groupB, 'Группа Б — матчи')}
          </div>
        </div>

        <div className="playoff-block">
          {renderGames(byRound('qualifier'), ROUND_TITLES.qualifier)}
          {renderGames(byRound('semifinal'), ROUND_TITLES.semifinal)}
          <div className="finals-row">
            {renderGames(byRound('third'), ROUND_TITLES.third)}
            {renderGames(byRound('final'), ROUND_TITLES.final)}
          </div>
        </div>

        <VisualPlayoffBracket category={category} cat={cat} />
      </div>
    </div>
  );
}
