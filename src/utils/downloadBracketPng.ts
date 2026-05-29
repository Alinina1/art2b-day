import { toPng } from 'html-to-image';
import { getThemeBackgroundColor } from './theme';

/**
 * Создаёт PNG из DOM-элемента и скачивает файл на устройство.
 */
export async function downloadElementPng(
  element: HTMLElement,
  filename: string,
): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: getThemeBackgroundColor(),
    pixelRatio: 2,
    cacheBust: true,
    skipFonts: false,
  });

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

/** @deprecated Используйте downloadElementPng */
export const downloadBracketPng = downloadElementPng;

export function bracketPngFilename(category: 'youth' | 'men'): string {
  const suffix = category === 'youth' ? 'yunoshi' : 'muzhchiny';
  const date = new Date().toISOString().slice(0, 10);
  return `art2b-day-${suffix}-${date}.png`;
}

export function schedulePngFilename(): string {
  const date = new Date().toISOString().slice(0, 10);
  return `art2b-day-raspisanie-${date}.png`;
}
