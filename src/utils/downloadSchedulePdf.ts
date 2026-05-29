import { getThemeBackgroundColor } from './theme';

export function schedulePdfFilename(): string {
  const date = new Date().toISOString().slice(0, 10);
  return `art2b-day-raspisanie-${date}.pdf`;
}

/**
 * Генерирует PDF из блока расписания (с учётом текущей темы).
 */
export async function downloadSchedulePdf(element: HTMLElement): Promise<void> {
  const html2pdf = (await import('html2pdf.js')).default;

  const options = {
    margin: [8, 8, 8, 8] as const,
    filename: schedulePdfFilename(),
    image: { type: 'jpeg' as const, quality: 0.95 },
    html2canvas: {
      scale: 2,
      backgroundColor: getThemeBackgroundColor(),
      useCORS: true,
      logging: false,
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' as const },
    pagebreak: {
      mode: ['css', 'legacy'] as const,
      avoid: '.schedule-row',
    },
  };

  await html2pdf()
    // pagebreak есть в runtime, но не описан в типах пакета
    .set(options as never)
    .from(element)
    .save();
}
