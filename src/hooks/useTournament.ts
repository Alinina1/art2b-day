import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppState, CategoryId } from '../types';
import { initialAppState } from '../types';
import {
  fetchAppState,
  persistAppState,
  removeAppState,
} from '../stateApi';
import {
  runDrawAll,
  runDrawForCategory,
  runRedrawForCategory,
  clearGameScore,
  updateGameScore,
} from '../tournament/engine';
import { rebuildPlayoffs } from '../tournament/playoff';
import { loadPreRegisteredTeams } from '../tournament/preTeams';
import { buildInterleavedSchedule } from '../tournament/schedule';
import { applyTheme, type Theme } from '../utils/theme';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const POLL_MS = 10_000;

export function useTournament(isAdmin: boolean) {
  const [state, setState] = useState<AppState>(initialAppState);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const readyRef = useRef(false);
  const isAdminRef = useRef(isAdmin);

  isAdminRef.current = isAdmin;

  const reloadState = useCallback(async () => {
    const loaded = await fetchAppState();
    setState(loaded);
    if (isAdminRef.current) {
      applyTheme(loaded.theme);
    }
    return loaded;
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchAppState()
      .then((loaded) => {
        if (cancelled) return;
        setState(loaded);
        if (isAdminRef.current) {
          applyTheme(loaded.theme);
        }
        readyRef.current = true;
        setReady(true);
        setSaveStatus('saved');
      })
      .catch(() => {
        if (cancelled) return;
        setError(
          'Не удалось загрузить данные с сервера. Запустите npm run dev или npm run share.',
        );
        readyRef.current = true;
        setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!readyRef.current || !isAdmin) return;

    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      persistAppState(state)
        .then(() => setSaveStatus('saved'))
        .catch((err) => {
          setSaveStatus('error');
          if (err instanceof Error && err.message === 'UNAUTHORIZED') {
            setError('Сессия истекла — войдите снова как организатор');
          } else {
            setError('Не удалось сохранить данные на сервер');
          }
        });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [state, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      applyTheme(state.theme);
    }
  }, [state.theme, isAdmin]);

  useEffect(() => {
    if (!ready || isAdmin) return;

    const timer = window.setInterval(() => {
      reloadState().catch(() => {});
    }, POLL_MS);

    return () => window.clearInterval(timer);
  }, [ready, isAdmin, reloadState]);

  const setTeamNames = useCallback((category: CategoryId, names: string[]) => {
    setState((s) => ({
      ...s,
      [category]: {
        ...s[category],
        teamNames: names,
        drawn: false,
        groups: { A: [], B: [] },
        games: [],
      },
      scheduleBuilt: false,
    }));
    setError(null);
  }, []);

  const drawCategory = useCallback((category: CategoryId) => {
    setState((s) => {
      const result = runDrawForCategory(s, category);
      if (typeof result === 'string') {
        setError(result);
        return s;
      }
      setError(null);
      return result;
    });
  }, []);

  const redrawCategory = useCallback((category: CategoryId) => {
    setState((s) => {
      const result = runRedrawForCategory(s, category);
      if (typeof result === 'string') {
        setError(result);
        return s;
      }
      setError(null);
      return result;
    });
  }, []);

  const drawAll = useCallback(() => {
    setState((s) => {
      const result = runDrawAll(s);
      if (typeof result === 'string') {
        setError(result);
        return s;
      }
      setError(null);
      return result;
    });
  }, []);

  const clearScore = useCallback(
    (category: CategoryId, gameId: string) => {
      setState((s) => {
        const result = clearGameScore(s, category, gameId);
        if (typeof result === 'string') {
          setError(result);
          return s;
        }
        setError(null);
        return result;
      });
    },
    [],
  );

  const setScore = useCallback(
    (category: CategoryId, gameId: string, scoreA: number, scoreB: number) => {
      setState((s) => {
        const result = updateGameScore(s, category, gameId, scoreA, scoreB);
        if (typeof result === 'string') {
          setError(result);
          return s;
        }
        setError(null);
        return result;
      });
    },
    [],
  );

  const refreshPlayoffs = useCallback((category: CategoryId) => {
    setState((s) => {
      const cat = s[category];
      if (!cat.drawn) return s;
      const games = rebuildPlayoffs(category, cat.groups, cat.games);
      let next: AppState = {
        ...s,
        [category]: { ...cat, games },
        scheduleBuilt: false,
      };
      next = buildInterleavedSchedule(next);
      return next;
    });
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    setState((s) => ({ ...s, theme }));
  }, []);

  const setScheduleSettings = useCallback(
    (
      patch: Partial<
        Pick<
          AppState,
          | 'tournamentStartTime'
          | 'playoffStartTime'
          | 'gameDurationMinutes'
          | 'tournamentDate'
        >
      >,
    ) => {
      setState((s) => ({ ...s, ...patch }));
      setError(null);
    },
    [],
  );

  const loadPreTeams = useCallback(() => {
    setState((s) => {
      const result = loadPreRegisteredTeams(s);
      if (typeof result === 'string') {
        setError(result);
        return s;
      }
      setError(null);
      return result;
    });
  }, []);

  const resetAll = useCallback(() => {
    removeAppState()
      .then(() => {
        setState(initialAppState());
        setError(null);
        setSaveStatus('saved');
      })
      .catch((err) => {
        if (err instanceof Error && err.message === 'UNAUTHORIZED') {
          setError('Сессия истекла — войдите снова как организатор');
        } else {
          setError('Не удалось очистить данные на сервере');
        }
      });
  }, []);

  return {
    state,
    error,
    setError,
    ready,
    saveStatus,
    setTeamNames,
    drawCategory,
    redrawCategory,
    drawAll,
    setScore,
    clearScore,
    setScheduleSettings,
    setTheme,
    refreshPlayoffs,
    loadPreTeams,
    resetAll,
  };
}
