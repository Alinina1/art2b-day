/** Форматирует дату турнира (YYYY-MM-DD) для отображения */
export function formatTournamentDate(iso: string): string {
  if (!iso.trim()) return '';

  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;

  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Сегодня в формате для input[type=date] */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
