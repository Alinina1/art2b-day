const GUEST_THEME_KEY = 'art2b-guest-theme';

export function loadGuestTheme(): 'dark' | 'light' | null {
  const saved = localStorage.getItem(GUEST_THEME_KEY);
  return saved === 'light' || saved === 'dark' ? saved : null;
}

export function saveGuestTheme(theme: 'dark' | 'light'): void {
  localStorage.setItem(GUEST_THEME_KEY, theme);
}
