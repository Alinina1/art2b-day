import type { Game, GroupId } from '../types';
import { computeStandings } from '../tournament/standings';

interface Props {
  teams: string[];
  games: Game[];
  group: GroupId;
}

export function StandingsTable({ teams, games, group }: Props) {
  if (teams.length === 0) return null;

  const rows = computeStandings(teams, games, group);

  return (
    <div className="standings">
      <h4>Группа {group}</h4>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Команда</th>
            <th title="Победы">П</th>
            <th title="Поражения">Пр</th>
            <th>Забито</th>
            <th>Пропущ.</th>
            <th>+/−</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} className={i < 3 ? `place-${i + 1}` : ''}>
              <td>{i + 1}</td>
              <td>{r.name}</td>
              <td>{r.wins}</td>
              <td>{r.losses}</td>
              <td>{r.pointsFor}</td>
              <td>{r.pointsAgainst}</td>
              <td>{r.diff > 0 ? `+${r.diff}` : r.diff}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
