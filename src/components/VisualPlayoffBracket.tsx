import type { CategoryState, Game } from '../types';
import {
  computeStandings,
  getWinner,
  isPlayed,
} from '../tournament/standings';

interface Props {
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
}

function MatchBox({ game, teamA, teamB, title }: MatchBoxProps) {
  const played = game && isPlayed(game);
  const wA = played && game!.scoreA! > game!.scoreB!;
  const wB = played && game!.scoreB! > game!.scoreA!;
  const score = scoreLine(game);

  return (
    <div className={`vb-match${played ? ' vb-match-done' : ''}`}>
      <span className="vb-match-title">{title}</span>
      <TeamSlot name={teamA ?? game?.teamA} winner={wA} />
      <TeamSlot name={teamB ?? game?.teamB} winner={wB} />
      {score && <span className="vb-match-score">{score}</span>}
    </div>
  );
}

/** Графическая турнирная сетка плей-офф с переходами */
export function VisualPlayoffBracket({ cat }: Props) {
  if (!cat.drawn) return null;

  const stA = computeStandings(cat.groups.A, cat.games, 'A');
  const stB = computeStandings(cat.groups.B, cat.games, 'B');

  const firstA = stA[0]?.name ?? null;
  const secondA = stA[1]?.name ?? null;
  const thirdA = stA[2]?.name ?? null;
  const firstB = stB[0]?.name ?? null;
  const secondB = stB[1]?.name ?? null;
  const thirdB = stB[2]?.name ?? null;

  const qA2B3 = cat.games.find((g) => g.id.endsWith('-q-ab'));
  const qB2A3 = cat.games.find((g) => g.id.endsWith('-q-ba'));
  const sf1 = cat.games.find((g) => g.id.endsWith('-sf1'));
  const sf2 = cat.games.find((g) => g.id.endsWith('-sf2'));
  const fin = cat.games.find((g) => g.id.endsWith('-final'));
  const third = cat.games.find((g) => g.id.endsWith('-third'));

  const wQ1 = qB2A3 && isPlayed(qB2A3) ? getWinner(qB2A3) : null;
  const wQ2 = qA2B3 && isPlayed(qA2B3) ? getWinner(qA2B3) : null;
  const wSf1 = sf1 && isPlayed(sf1) ? getWinner(sf1) : null;
  const wSf2 = sf2 && isPlayed(sf2) ? getWinner(sf2) : null;

  return (
    <section className="visual-bracket" aria-label="Графическая сетка плей-офф">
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
            />
          </div>
          <div className="vb-cell vb-q2">
            <MatchBox
              game={qA2B3}
              teamA={secondA}
              teamB={thirdB}
              title="А2 – Б3"
            />
          </div>
          <div className="vb-cell vb-1b">
            <TeamSlot name={firstB} meta="1Б" direct />
          </div>

          {/* Столбец 2 */}
          <div className="vb-cell vb-sf1">
            <MatchBox
              game={sf1}
              teamA={firstA ?? sf1?.teamA}
              teamB={wQ1 ?? sf1?.teamB}
              title="ПФ 1"
            />
          </div>
          <div className="vb-cell vb-sf2">
            <MatchBox
              game={sf2}
              teamA={firstB ?? sf2?.teamA}
              teamB={wQ2 ?? sf2?.teamB}
              title="ПФ 2"
            />
          </div>

          {/* Столбец 3 */}
          <div className="vb-cell vb-final">
            <MatchBox
              game={fin}
              teamA={wSf1 ?? fin?.teamA}
              teamB={wSf2 ?? fin?.teamB}
              title="🏆 Финал"
            />
          </div>
          <div className="vb-cell vb-third">
            <MatchBox
              game={third}
              teamA={third?.teamA}
              teamB={third?.teamB}
              title="🥉 За 3-е"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
