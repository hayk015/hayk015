import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import type { PortfolioData, StudioConfig } from '../types/studio';
import { buildTimeline, renderTerminalFrame } from './terminalRenderer';

export async function exportTerminalGif(
  portfolio: PortfolioData,
  config: StudioConfig,
  wallpaperImg: HTMLImageElement | null,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const width = config.width;
  const height = config.height;
  const exportFps = Math.min(12, Math.max(6, config.fps));
  const { totalDurationSec } = buildTimeline(config.selectedAnimations);
  const totalFrames = Math.max(12, Math.round(totalDurationSec * exportFps));
  const delayMs = Math.round(1000 / exportFps);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas for GIF export.');
  }

  const gif = GIFEncoder();

  for (let i = 0; i < totalFrames; i++) {
    const t = (i / totalFrames) * totalDurationSec;
    renderTerminalFrame(ctx, width, height, t, portfolio, config, wallpaperImg);
    const { data } = ctx.getImageData(0, 0, width, height);
    const palette = quantize(data, 128);
    const index = applyPalette(data, palette);

    gif.writeFrame(index, width, height, {
      palette,
      delay: delayMs,
      repeat: config.loopForever ? 0 : -1,
    });

    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalFrames) * 100));
    }

    // Yield to browser event loop periodically so UI stays responsive
    if (i % 6 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  gif.finish();
  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: 'image/gif' });
}
