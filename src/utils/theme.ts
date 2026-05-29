export type Theme = 'dark' | 'light';

/** Применяет тему к документу (сайт и скриншоты) */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
}

/** Фон для экспорта PNG — из CSS-переменной текущей темы */
export function getThemeBackgroundColor(): string {
  const bg = getComputedStyle(document.documentElement)
    .getPropertyValue('--bg')
    .trim();
  return bg || '#0d0d0f';
}
