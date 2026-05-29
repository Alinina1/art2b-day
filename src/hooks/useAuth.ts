import { useCallback, useEffect, useState } from 'react';
import {
  fetchAuthStatus,
  loginAdmin,
  logoutAdmin,
} from '../authApi';

export function useAuth() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchAuthStatus()
      .then((admin) => {
        if (!cancelled) {
          setIsAdmin(admin);
          setReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (login: string, password: string) => {
    setAuthError(null);
    await loginAdmin(login, password);
    setIsAdmin(true);
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await logoutAdmin();
    setIsAdmin(false);
  }, []);

  return {
    isAdmin,
    authReady: ready,
    authError,
    setAuthError,
    login,
    logout,
  };
}
