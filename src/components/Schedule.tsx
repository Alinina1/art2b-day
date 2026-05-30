import { useRef, useState } from 'react';
import type { AppState, Game } from '../types';
import { getGlobalSchedule } from '../tournament/schedule';
import { CATEGORY_LABELS } from '../types';
import { isPlayed } from '../tournament/standings';
import { GameTimeLabel } from './GameTimeLabel';
import {
  downloadElementPng,
  schedulePngFilename,
} from '../utils/downloadBracketPng';
import { downloadSchedulePdf } from '../utils/downloadSchedulePdf';
import { formatTournamentDate } from '../utils/tournamentDate';

interface Props {
  state: AppState;
}

type ExportKind = 'png' | 'pdf' | null;

/** Подпись этапа в колонке sched-round (без дублирования команд в группе) */
function getScheduleRoundLabel(g: Game): string {
  if (g.round === 'group') {
    return g.group === 'B' ? 'Группа Б' : 'Группа А';
  }
  return g.label;
}

function formatMatch(g: Game, exportKind: ExportKind) {
  const forPdf = exportKind === 'pdf';
  const reserved = !g.teamA || !g.teamB;

  if (forPdf && reserved) {
    if (isPlayed(g)) {
      return (
        <span className="sched-match-pdf">
          {g.teamA ? <span className="team-name">{g.teamA}</span> : <span className="pdf-empty" />}
          <strong className="sched-score">{`${g.scoreA}:${g.scoreB}`}</strong>
          {g.teamB ? <span className="team-name">{g.teamB}</span> : <span className="pdf-empty" />}
        </span>
      );
    }
    return <span className="pdf-empty pdf-empty-wide" aria-hidden />;
  }

  if (!g.teamA && !g.teamB) {
    return <span className="sched-tbd">Участники определятся позже</span>;
  }

  const played = isPlayed(g);
  const winnerA = played && g.scoreA! > g.scoreB!;
  const winnerB = played && g.scoreB! > g.scoreA!;

  return (
    <>
      <span className={winnerA ? 'winner' : undefined}>{g.teamA ?? '—'}</span>{' '}
      <strong>{played ? `${g.scoreA}:${g.scoreB}` : '—'}</strong>{' '}
      <span className={winnerB ? 'winner' : undefined}>{g.teamB ?? '—'}</span>
    </>
  );
}

export function Schedule({ state }: Props) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [exportKind, setExportKind] = useState<ExportKind>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const games = getGlobalSchedule(state);
  const isExporting = exportKind !== null;

  const runExport = async (kind: 'png' | 'pdf') => {
    const el = captureRef.current;
    if (!el) return;

    setExportError(null);
    setExportKind(kind);

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });

    try {
      if (kind === 'png') {
        await downloadElementPng(el, schedulePngFilename());
      } else {
        await downloadSchedulePdf(el);
      }
    } catch {
      setExportError(
        kind === 'png'
          ? 'Не удалось создать изображение. Попробуйте ещё раз.'
          : 'Не удалось создать PDF. Попробуйте ещё раз.',
      );
    } finally {
      setExportKind(null);
    }
  };

  if (games.length === 0) {
    return (
      <p className="schedule-empty">
        Расписание появится после жеребьёвки хотя бы одной категории
      </p>
    );
  }

  return (
    <div className="schedule-wrapper">
      <div className="bracket-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => runExport('png')}
          disabled={isExporting}
        >
          {exportKind === 'png' ? 'Создание PNG…' : 'Скачать расписание (PNG)'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => runExport('pdf')}
          disabled={isExporting}
        >
          {exportKind === 'pdf' ? 'Создание PDF…' : 'Скачать расписание (PDF)'}
        </button>
        {exportError && (
          <p className="export-error" role="alert">
            {exportError}
          </p>
        )}
      </div>

      <div
        ref={captureRef}
        className={[
          'schedule-capture-root',
          isExporting ? 'is-exporting' : '',
          exportKind === 'pdf' ? 'is-export-pdf' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="capture-header">
          <p className="capture-tag">День рождения АРТ КВАДРАТА · Уфа</p>
          <h2 className="capture-title">Порядок игр на площадке</h2>
          <p className="capture-meta">
            Начало турнира: {state.tournamentStartTime} · Плей-офф:{' '}
            {state.playoffStartTime} · Игра: {state.gameDurationMinutes} мин
          </p>
          <p className="capture-date">
            {formatTournamentDate(state.tournamentDate)}
          </p>
        </div>

        <ol className="global-schedule">
          {games.map((g) => {
            const reserved = !g.teamA || !g.teamB;
            return (
              <li
                key={g.id}
                className={[
                  'schedule-row',
                  isPlayed(g) ? 'done' : 'pending',
                  reserved ? 'reserved' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="sched-num">{g.playOrder}</span>
                <GameTimeLabel game={g} state={state} />
                <span className="sched-cat">{CATEGORY_LABELS[g.category]}</span>
                <span className="sched-match">
                  {formatMatch(g, exportKind)}
                </span>
                <span className="sched-round">{getScheduleRoundLabel(g)}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
