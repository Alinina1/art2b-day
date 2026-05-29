import type { AppState } from '../types';
import {
  DEFAULT_GAME_DURATION,
  DEFAULT_PLAYOFF_START_TIME,
  DEFAULT_START_TIME,
} from '../types';
import { formatTournamentDate } from '../utils/tournamentDate';

interface Props {
  readOnly?: boolean;
  tournamentDate: string;
  startTime: string;
  playoffStartTime: string;
  durationMinutes: number;
  onChange: (
    patch: Partial<
      Pick<
        AppState,
        | 'tournamentDate'
        | 'tournamentStartTime'
        | 'playoffStartTime'
        | 'gameDurationMinutes'
      >
    >,
  ) => void;
}

export function ScheduleSettings({
  readOnly = false,
  tournamentDate,
  startTime,
  playoffStartTime,
  durationMinutes,
  onChange,
}: Props) {
  const dateLabel = formatTournamentDate(tournamentDate);

  if (readOnly) {
    return (
      <section className="schedule-settings schedule-settings--readonly">
        <h2>Расписание на площадке</h2>
        <dl className="schedule-settings-readonly">
          <div>
            <dt>Дата турнира</dt>
            <dd>{dateLabel || '—'}</dd>
          </div>
          <div>
            <dt>Начало турнира</dt>
            <dd>{startTime}</dd>
          </div>
          <div>
            <dt>Начало плей-офф</dt>
            <dd>{playoffStartTime}</dd>
          </div>
          <div>
            <dt>Длительность игры</dt>
            <dd>{durationMinutes} мин</dd>
          </div>
        </dl>
      </section>
    );
  }

  return (
    <section className="schedule-settings">
      <h2>Расписание на площадке</h2>
      <p className="hint">
        Групповые игры идут подряд от начала турнира. Плей-офф (плей-ин,
        полуфинал, финал) — с указанного времени, после перерыва, тоже подряд.
      </p>
      <div className="schedule-settings-grid">
        <label className="field">
          <span>Дата турнира</span>
          <input
            type="date"
            value={tournamentDate}
            onChange={(e) =>
              onChange({ tournamentDate: e.target.value })
            }
          />
          {dateLabel && (
            <span className="field-preview">{dateLabel}</span>
          )}
        </label>
        <label className="field">
          <span>Время начала турнира</span>
          <input
            type="time"
            value={startTime}
            onChange={(e) =>
              onChange({
                tournamentStartTime: e.target.value || DEFAULT_START_TIME,
              })
            }
          />
        </label>
        <label className="field">
          <span>Время начала плей-офф</span>
          <input
            type="time"
            value={playoffStartTime}
            onChange={(e) =>
              onChange({
                playoffStartTime:
                  e.target.value || DEFAULT_PLAYOFF_START_TIME,
              })
            }
          />
        </label>
        <label className="field">
          <span>Длительность 1 игры (мин)</span>
          <input
            type="number"
            min={1}
            max={180}
            step={1}
            value={durationMinutes}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              onChange({
                gameDurationMinutes: Number.isNaN(v) || v < 1
                  ? DEFAULT_GAME_DURATION
                  : Math.min(180, v),
              });
            }}
          />
        </label>
      </div>
    </section>
  );
}
