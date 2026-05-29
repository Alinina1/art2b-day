import { useState } from 'react';
import type { CategoryId } from '../types';
import { CATEGORY_LABELS } from '../types';

interface Props {
  category: CategoryId;
  teams: string[];
  drawn: boolean;
  canRedraw: boolean;
  onChange: (teams: string[]) => void;
  onDraw: () => void;
  onRedraw: () => void;
}

export function TeamInput({
  category,
  teams,
  drawn,
  canRedraw,
  onChange,
  onDraw,
  onRedraw,
}: Props) {
  const [input, setInput] = useState('');
  const [confirmDraw, setConfirmDraw] = useState(false);
  const [confirmRedraw, setConfirmRedraw] = useState(false);

  const add = () => {
    const name = input.trim();
    if (!name) return;
    if (teams.includes(name)) return;
    onChange([...teams, name]);
    setInput('');
  };

  const remove = (name: string) => {
    onChange(teams.filter((t) => t !== name));
  };

  const handleDrawClick = () => {
    if (!confirmDraw) {
      setConfirmDraw(true);
      setConfirmRedraw(false);
      return;
    }
    setConfirmDraw(false);
    onDraw();
  };

  const handleRedrawClick = () => {
    if (!confirmRedraw) {
      setConfirmRedraw(true);
      setConfirmDraw(false);
      return;
    }
    setConfirmRedraw(false);
    onRedraw();
  };

  const resetConfirm = () => {
    setConfirmDraw(false);
    setConfirmRedraw(false);
  };

  return (
    <section className="team-input">
      <h3>{CATEGORY_LABELS[category]}</h3>
      <p className="hint">
        Минимум 6 команд. После жеребьёвки список заблокирован. Повторная жеребьёвка
        возможна, пока не введён счёт ни одной игры.
      </p>
      {!drawn && (
        <div className="add-row">
          <input
            type="text"
            placeholder="Название команды"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
          />
          <button type="button" className="btn btn-secondary" onClick={add}>
            Добавить
          </button>
        </div>
      )}
      <ul className="team-list">
        {teams.map((t, i) => (
          <li key={t}>
            <span className="team-num">{i + 1}</span>
            <span>{t}</span>
            {!drawn && (
              <button
                type="button"
                className="btn-icon"
                onClick={() => remove(t)}
                aria-label={`Удалить ${t}`}
              >
                ×
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="team-count">Команд: {teams.length}</p>

      {!drawn && (
        <button
          type="button"
          className={`btn btn-primary ${confirmDraw ? 'confirm' : ''}`}
          onClick={handleDrawClick}
          onBlur={resetConfirm}
          disabled={teams.length < 6}
        >
          {confirmDraw
            ? 'Нажмите ещё раз — провести жеребьёвку'
            : 'Жеребьёвка категории'}
        </button>
      )}

      {drawn && canRedraw && (
        <button
          type="button"
          className={`btn btn-warning ${confirmRedraw ? 'confirm' : ''}`}
          onClick={handleRedrawClick}
          onBlur={resetConfirm}
        >
          {confirmRedraw
            ? 'Нажмите ещё раз — перетасовать группы'
            : 'Повторная жеребьёвка'}
        </button>
      )}

      {drawn && !canRedraw && (
        <p className="draw-locked">Жеребьёвка зафиксирована (есть результаты игр)</p>
      )}
    </section>
  );
}
