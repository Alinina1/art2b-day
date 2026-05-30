import { useRef, useState } from 'react';
import type { CategoryId, CategoryState, Game } from '../types';
import {
  downloadElementPng,
  visualBracketPngFilename,
} from '../utils/downloadBracketPng';
import {
  allGroupGamesPlayed,
  computeStandings,
  getWinner,
  isPlayed,
} from '../tournament/standings';

interface Props {
  category: CategoryId;
  cat: CategoryState;
}

function teamLabel(name: string | null | undefined): string {
  return name?.trim() || '—';
}

function scoreLine(g: Game | undefined): string | null {
  if (!g || !isPlayed(g)) return null;
  return `${g.scoreA}:${g.scoreB}`;
}

interface TeamSlotProps {
  name: string | null | undefined;
  meta?: string;
  winner?: boolean;
  direct?: boolean;
}

function TeamSlot({ name, meta, winner, direct }: TeamSlotProps) {
  return (
    <div
      className={[
        'vb-team',
        winner ? 'vb-team-winner' : '',
        direct ? 'vb-team-direct' : '',
        !name ? 'vb-team-empty' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {meta && <span className="vb-team-meta">{meta}</span>}
      <span className="vb-team-name">{teamLabel(name)}</span>
    </div>
  );
}

interface MatchBoxProps {
  game: Game | undefined;
  teamA: string | null | undefined;
  teamB: string | null | undefined;
  title: string;
  showNames?: boolean;
  metaA?: string;
  metaB?: string;
  directA?: boolean;
  directB?: boolean;
}

function MatchBox({
  game,
  teamA,
  teamB,
  title,
  showNames = true,
  metaA,
  metaB,
  directA,
  directB,
}: MatchBoxProps) {
  const played = game && isPlayed(game);
  const wA = played && game!.scoreA! > game!.scoreB!;
  const wB = played && game!.scoreB! > game!.scoreA!;
  const score = showNames ? scoreLine(game) : null;
  const nA = showNames ? (teamA ?? game?.teamA) : null;
  const nB = showNames ? (teamB ?? game?.teamB) : null;

  return (
    <div className={`vb-match${played && showNames ? ' vb-match-done' : ''}`}>
      <span className="vb-match-title">{title}</span>
      <TeamSlot
        name={nA}
        meta={metaA}
        direct={directA}
        winner={wA && showNames}
      />
      <TeamSlot
        name={nB}
        meta={metaB}
        direct={directB}
        winner={wB && showNames}
      />
      {score && <span className="vb-match-score">{score}</span>}
    </div>
  );
}

/** Графическая турнирная сетка плей-офф с переходами */
export function VisualPlayoffBracket({ category, cat }: Props) {
  const captureRef = useRef<HTMLElement>(null);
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
      await downloadElementPng(el, visualBracketPngFilename(category), {
        fitContent: true,
      });
    } catch {
      setExportError('Не удалось создать изображение. Попробуйте ещё раз.');
    } finally {
      setExporting(false);
    }
  };

  if (!cat.drawn) return null;

  const showTeamNames =
    allGroupGamesPlayed(cat.games, 'A') &&
    allGroupGamesPlayed(cat.games, 'B');

  const hide = (name: string | null | undefined) =>
    showTeamNames ? name : null;

  const stA = computeStandings(cat.groups.A, cat.games, 'A');
  const stB = computeStandings(cat.groups.B, cat.games, 'B');

  const firstA = hide(stA[0]?.name ?? null);
  const secondA = hide(stA[1]?.name ?? null);
  const thirdA = hide(stA[2]?.name ?? null);
  const firstB = hide(stB[0]?.name ?? null);
  const secondB = hide(stB[1]?.name ?? null);
  const thirdB = hide(stB[2]?.name ?? null);

  const qA2B3 = cat.games.find((g) => g.id.endsWith('-q-ab'));
  const qB2A3 = cat.games.find((g) => g.id.endsWith('-q-ba'));
  const sf1 = cat.games.find((g) => g.id.endsWith('-sf1'));
  const sf2 = cat.games.find((g) => g.id.endsWith('-sf2'));
  const fin = cat.games.find((g) => g.id.endsWith('-final'));
  const third = cat.games.find((g) => g.id.endsWith('-third'));

  const wQ1 = hide(qB2A3 && isPlayed(qB2A3) ? getWinner(qB2A3) : null);
  const wQ2 = hide(qA2B3 && isPlayed(qA2B3) ? getWinner(qA2B3) : null);
  const wSf1 = hide(sf1 && isPlayed(sf1) ? getWinner(sf1) : null);
  const wSf2 = hide(sf2 && isPlayed(sf2) ? getWinner(sf2) : null);

  return (
    <div className="visual-bracket-wrapper">
      <div className="bracket-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExportPng}
          disabled={exporting}
        >
          {exporting ? 'Создание PNG…' : 'Скачать сетку в PNG'}
        </button>
        {exportError && (
          <p className="export-error" role="alert">
            {exportError}
          </p>
        )}
      </div>

      <section
        ref={captureRef}
        className={[
          'visual-bracket',
          exporting ? 'is-exporting' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="Графическая сетка плей-офф"
      >
        <h3 className="visual-bracket-heading">Сетка плей-офф</h3>

        <div className="visual-bracket-scroll">
        <div className="visual-bracket-tree">
          <div className="vb-col-label vb-col-label-1">Вход</div>
          <div className="vb-col-label vb-col-label-2">Полуфинал</div>
          <div className="vb-col-label vb-col-label-3">Финалы</div>

          {/* Столбец 1 */}
          <div className="vb-cell vb-1a">
            <TeamSlot name={firstA} meta="1А" direct />
          </div>
          <div className="vb-cell vb-q1">
            <MatchBox
              game={qB2A3}
              teamA={secondB}
              teamB={thirdA}
              title="Б2 – А3"
              showNames={showTeamNames}
            />
          </div>
          <div className="vb-cell vb-q2">
            <MatchBox
              game={qA2B3}
              teamA={secondA}
              teamB={thirdB}
              title="А2 – Б3"
              showNames={showTeamNames}
            />
          </div>
          <div className="vb-cell vb-1b">
            <TeamSlot name={firstB} meta="1Б" direct />
          </div>

          {/* Столбец 2 */}
          <div className="vb-cell vb-sf1">
            <MatchBox
              game={sf1}
              teamA={firstA ?? hide(sf1?.teamA)}
              teamB={wQ1 ?? hide(sf1?.teamB)}
              title="ПФ 1"
              metaA="1А"
              directA
              showNames={showTeamNames}
            />
          </div>
          <div className="vb-cell vb-sf2">
            <MatchBox
              game={sf2}
              teamA={firstB ?? hide(sf2?.teamA)}
              teamB={wQ2 ?? hide(sf2?.teamB)}
              title="ПФ 2"
              metaA="1Б"
              directA
              showNames={showTeamNames}
            />
          </div>

          {/* Столбец 3 */}
          <div className="vb-cell vb-final">
            <MatchBox
              game={fin}
              teamA={wSf1 ?? hide(fin?.teamA)}
              teamB={wSf2 ?? hide(fin?.teamB)}
              title="🏆 Финал"
              showNames={showTeamNames}
            />
          </div>
          <div className="vb-cell vb-third">
            <MatchBox
              game={third}
              teamA={hide(third?.teamA)}
              teamB={hide(third?.teamB)}
              title="🥉 За 3-е"
              showNames={showTeamNames}
            />
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
