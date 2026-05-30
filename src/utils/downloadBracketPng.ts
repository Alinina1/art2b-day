import { toPng } from 'html-to-image';
import { getThemeBackgroundColor } from './theme';

export interface DownloadPngOptions {
  /** Захватить всё содержимое, включая скрытое за overflow (мобильный скролл) */
  fitContent?: boolean;
}

/**
 * Полный размер блока для PNG: учитывает контент шире/выше видимой области.
 */
function measureFitContentSize(element: HTMLElement): { width: number; height: number } {
  const tree = element.querySelector('.visual-bracket-tree') as HTMLElement | null;
  if (tree) {
    const cs = getComputedStyle(element);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);

    let height = padY;
    const heading = element.querySelector('.visual-bracket-heading') as HTMLElement | null;
    if (heading) {
      const headingCs = getComputedStyle(heading);
      height +=
        heading.getBoundingClientRect().height +
        parseFloat(headingCs.marginBottom);
    }

    const scroll = element.querySelector('.visual-bracket-scroll') as HTMLElement | null;
    if (scroll) {
      const scrollCs = getComputedStyle(scroll);
      height += parseFloat(scrollCs.paddingBottom);
    }

    height += tree.scrollHeight;

    return {
      width: Math.ceil(tree.scrollWidth + padX),
      height: Math.ceil(height),
    };
  }

  let width = element.scrollWidth;
  let height = element.scrollHeight;

  element.querySelectorAll('*').forEach((node) => {
    const el = node as HTMLElement;
    width = Math.max(width, el.scrollWidth);
    height = Math.max(height, el.scrollHeight);
  });

  return { width: Math.ceil(width), height: Math.ceil(height) };
}

/**
 * Создаёт PNG из DOM-элемента и скачивает файл на устройство.
 */
export async function downloadElementPng(
  element: HTMLElement,
  filename: string,
  options?: DownloadPngOptions,
): Promise<void> {
  const baseOptions = {
    backgroundColor: getThemeBackgroundColor(),
    pixelRatio: 2,
    cacheBust: true,
    skipFonts: false,
  };

  const captureOptions = options?.fitContent
    ? {
        ...baseOptions,
        ...measureFitContentSize(element),
        style: {
          overflow: 'visible',
          maxWidth: 'none',
        } as Partial<CSSStyleDeclaration>,
      }
    : baseOptions;

  const dataUrl = await toPng(element, captureOptions);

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

export function visualBracketPngFilename(category: 'youth' | 'men'): string {
  const suffix = category === 'youth' ? 'yunoshi' : 'muzhchiny';
  const date = new Date().toISOString().slice(0, 10);
  return `art2b-day-setka-ploff-${suffix}-${date}.png`;
}
