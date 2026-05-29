import { useEffect, useState } from 'react';
import { useTournament } from './hooks/useTournament';
import { useAuth } from './hooks/useAuth';
import { TeamInput } from './components/TeamInput';
import { Bracket } from './components/Bracket';
import { Schedule } from './components/Schedule';
import { ScheduleSettings } from './components/ScheduleSettings';
import { AdminBar } from './components/AdminBar';
import { CATEGORY_LABELS, type CategoryId } from './types';
import { canRedrawCategory } from './tournament/engine';
import { canLoadPreRegisteredTeams } from './tournament/preTeams';
import { formatTournamentDate } from './utils/tournamentDate';
import { ThemeToggle } from './components/ThemeToggle';
import { applyTheme, type Theme } from './utils/theme';
import { loadGuestTheme, saveGuestTheme } from './utils/guestTheme';

type Tab = 'youth' | 'men' | 'schedule';

export default function App() {
  const {
    isAdmin,
    authReady,
    authError,
    setAuthError,
    login,
    logout,
  } = useAuth();

  const {
    state,
    error,
    setError,
    setTeamNames,
    drawCategory,
    redrawCategory,
    drawAll,
    setScore,
    clearScore,
    setScheduleSettings,
    loadPreTeams,
    setTheme,
    resetAll,
    ready,
    saveStatus,
  } = useTournament(isAdmin);

  const [tab, setTab] = useState<Tab>('youth');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDrawAll, setConfirmDrawAll] = useState(false);
  const [guestTheme, setGuestTheme] = useState<Theme>(() => loadGuestTheme() ?? 'dark');

  useEffect(() => {
    if (!authReady || isAdmin) return;
    const saved = loadGuestTheme();
    if (saved) {
      setGuestTheme(saved);
      applyTheme(saved);
    }
  }, [authReady, isAdmin]);

  const handleThemeChange = (theme: Theme) => {
    if (isAdmin) {
      setTheme(theme);
    } else {
      setGuestTheme(theme);
      saveGuestTheme(theme);
      applyTheme(theme);
    }
  };

  const handleLogin = async (loginName: string, password: string) => {
    try {
      await login(loginName, password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Не удалось войти');
      throw err;
    }
  };

  if (!ready || !authReady) {
    return (
      <div className="app app-loading">
        <p>Загрузка данных турнира…</p>
      </div>
    );
  }

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    resetAll();
    setConfirmClear(false);
  };

  const displayTheme = isAdmin ? state.theme : guestTheme;

  return (
    <div className="app">
      <div className="app-topbar">
        <AdminBar
          isAdmin={isAdmin}
          authError={authError}
          onLogin={handleLogin}
          onLogout={logout}
          onClearError={() => setAuthError(null)}
        />
        <ThemeToggle theme={displayTheme} onChange={handleThemeChange} />
      </div>

      {!isAdmin && (
        <p className="view-only-banner" role="status">
          Режим просмотра — редактирование доступно только организатору
        </p>
      )}

      <header className="hero">
        <div className="hero-bg" />
        <div className="hero-content">
          <p className="hero-tag">Уфа · Арт-квадрат</p>
          <h1>День рождения АРТ КВАДРАТА</h1>
          <p className="hero-sub">
            Стритбол · турнирная сетка · две категории
          </p>
          {state.tournamentDate && (
            <p className="hero-date">
              {formatTournamentDate(state.tournamentDate)}
            </p>
          )}
        </div>
      </header>

      {error && (
        <div className="alert" role="alert">
          {error}
          <button
            type="button"
            className="btn-icon"
            style={{ float: 'right' }}
            onClick={() => setError(null)}
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>
      )}

      <ScheduleSettings
        readOnly={!isAdmin}
        tournamentDate={state.tournamentDate}
        startTime={state.tournamentStartTime}
        playoffStartTime={state.playoffStartTime}
        durationMinutes={state.gameDurationMinutes}
        onChange={setScheduleSettings}
      />

      <section className="teams-section">
        <h2>Команды</h2>
        {isAdmin && (
          <>
            <div className="pre-teams-load">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={loadPreTeams}
                disabled={!canLoadPreRegisteredTeams(state)}
              >
                Загрузить предзаполненные команды
              </button>
              <p className="hint pre-teams-hint">
                {canLoadPreRegisteredTeams(state)
                  ? 'Подставит 10 команд (юноши) и 8 команд (мужчины) из заявок. Доступно, если списки пустые и жеребьёвка не проводилась.'
                  : 'Кнопка активна только при пустых категориях. Очистите данные, если нужно загрузить заново.'}
              </p>
            </div>
            <div className="teams-grid">
              <TeamInput
                category="youth"
                teams={state.youth.teamNames}
                drawn={state.youth.drawn}
                canRedraw={canRedrawCategory(state.youth)}
                onChange={(t) => setTeamNames('youth', t)}
                onDraw={() => drawCategory('youth')}
                onRedraw={() => redrawCategory('youth')}
              />
              <TeamInput
                category="men"
                teams={state.men.teamNames}
                drawn={state.men.drawn}
                canRedraw={canRedrawCategory(state.men)}
                onChange={(t) => setTeamNames('men', t)}
                onDraw={() => drawCategory('men')}
                onRedraw={() => redrawCategory('men')}
              />
            </div>
            <button
              type="button"
              className={`btn btn-accent ${confirmDrawAll ? 'confirm' : ''}`}
              onClick={() => {
                if (!confirmDrawAll) {
                  setConfirmDrawAll(true);
                  return;
                }
                setConfirmDrawAll(false);
                drawAll();
              }}
              onBlur={() => setConfirmDrawAll(false)}
            >
              {confirmDrawAll
                ? 'Нажмите ещё раз — жеребьёвка обеих категорий'
                : 'Жеребьёвка обеих категорий'}
            </button>
          </>
        )}
        {!isAdmin && (
          <div className="teams-grid teams-grid--readonly">
            {(['youth', 'men'] as CategoryId[]).map((id) => (
              <section key={id} className="team-input team-input--readonly">
                <h3>{CATEGORY_LABELS[id]}</h3>
                <ul className="team-list">
                  {state[id].teamNames.map((t, i) => (
                    <li key={t}>
                      <span className="team-num">{i + 1}</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                <p className="team-count">Команд: {state[id].teamNames.length}</p>
              </section>
            ))}
          </div>
        )}
      </section>

      <nav className="tabs">
        {(['youth', 'men', 'schedule'] as Tab[]).map((id) => (
          <button
            key={id}
            type="button"
            className={tab === id ? 'active' : ''}
            onClick={() => setTab(id)}
          >
            {id === 'schedule' ? 'Порядок игр' : CATEGORY_LABELS[id as CategoryId]}
          </button>
        ))}
      </nav>

      <main className="main">
        {tab === 'schedule' ? (
          <section>
            <h2>Порядок игр на площадке</h2>
            <p className="hint">
              Сначала все групповые, затем плей-ин, полуфиналы, матчи за 3-е и
              финалы. Внутри этапа: юноши → мужчины → юноши…
            </p>
            <Schedule state={state} />
          </section>
        ) : (
          <section>
            <h2>Сетка — {CATEGORY_LABELS[tab]}</h2>
            <Bracket
              category={tab}
              cat={state[tab]}
              appState={state}
              readOnly={!isAdmin}
              onScore={(id, a, b) => setScore(tab, id, a, b)}
              onClearScore={(id) => clearScore(tab, id)}
            />
          </section>
        )}
      </main>

      {isAdmin && (
        <footer className="footer">
          <button
            type="button"
            className={`btn btn-danger ${confirmClear ? 'confirm' : ''}`}
            onClick={handleClear}
            onBlur={() => setConfirmClear(false)}
          >
            {confirmClear
              ? 'Нажмите ещё раз для удаления всех данных'
              : 'Очистить все данные'}
          </button>
          <p className="storage-note">
            {saveStatus === 'saving' && 'Сохранение на сервер…'}
            {saveStatus === 'saved' &&
              'Общая база на сервере — у всех одинаковые данные'}
            {saveStatus === 'error' && 'Ошибка сохранения — проверьте, что сервер запущен'}
          </p>
        </footer>
      )}
    </div>
  );
}
