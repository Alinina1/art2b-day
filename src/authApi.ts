const fetchOpts = { credentials: 'include' as RequestCredentials };

export async function fetchAuthStatus(): Promise<boolean> {
  const res = await fetch('/api/auth/me', { ...fetchOpts, cache: 'no-store' });
  if (!res.ok) return false;
  const data = (await res.json()) as { isAdmin?: boolean };
  return Boolean(data.isAdmin);
}

export async function loginAdmin(
  login: string,
  password: string,
): Promise<void> {
  const res = await fetch('/api/auth/login', {
    ...fetchOpts,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, password }),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? 'Не удалось войти');
  }
}

export async function logoutAdmin(): Promise<void> {
  const res = await fetch('/api/auth/logout', {
    ...fetchOpts,
    method: 'POST',
  });
  if (!res.ok) {
    throw new Error('Не удалось выйти');
  }
}
