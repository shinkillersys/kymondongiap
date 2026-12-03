import { toPng } from 'html-to-image';

export async function exportChartElementToPng(
  element: HTMLElement,
  filename: string,
  backgroundColor: string
): Promise<void> {
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor,
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
