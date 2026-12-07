import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Film,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { TERMINAL_THEMES } from '../data/presets';
import { exportTerminalGif } from '../engine/gifExporter';
import {
  buildTimeline,
  getActiveSegment,
  renderTerminalFrame,
} from '../engine/terminalRenderer';
import type {
  AnimationId,
  PortfolioData,
  StudioConfig,
  TerminalThemeId,
} from '../types/studio';

interface TerminalStageProps {
  portfolio: PortfolioData;
  config: StudioConfig;
  jumpToScene: { id: AnimationId; nonce: number } | null;
  onChangeTheme: (theme: TerminalThemeId) => void;
  onChangeFps: (fps: number) => void;
}

export function TerminalStage({
  portfolio,
  config,
  jumpToScene,
  onChangeTheme,
  onChangeFps,
}: TerminalStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wallpaperCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const timeRef = useRef<number>(0);
  const lastFrameTsRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [displayTime, setDisplayTime] = useState(0);
  const [isExportingGif, setIsExportingGif] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [wallpaperReadyTick, setWallpaperReadyTick] = useState(0);

  const { segments, totalDurationSec } = useMemo(
    () => buildTimeline(config.selectedAnimations),
    [config.selectedAnimations]
  );

  const activeTheme = useMemo(
    () => TERMINAL_THEMES.find((t) => t.id === config.theme) ?? TERMINAL_THEMES[0],
    [config.theme]
  );

  // Preload generated theme wallpapers cleanly
  useEffect(() => {
    const src = activeTheme.wallpaper;
    if (!src) return;
    if (wallpaperCacheRef.current[src]) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      wallpaperCacheRef.current[src] = img;
      setWallpaperReadyTick((n) => n + 1);
    };
    img.onerror = () => {
      // Graceful styled gradient fallback is built into terminalRenderer.ts
      setWallpaperReadyTick((n) => n + 1);
    };
    img.src = src;
  }, [activeTheme.wallpaper]);

  // Jump to requested scene when triggered from Animations catalog
  useEffect(() => {
    if (!jumpToScene) return;
    const target = segments.find((s) => s.id === jumpToScene.id);
    if (target) {
      timeRef.current = target.startSec + 0.05;
      setDisplayTime(timeRef.current);
      setIsPlaying(true);
    }
  }, [jumpToScene, segments]);

  // Main 60fps animation loop
  useEffect(() => {
    let rafId = 0;
    lastFrameTsRef.current = null;

    const tick = (now: number) => {
      if (lastFrameTsRef.current !== null && isPlaying) {
        const dt = Math.min(0.1, (now - lastFrameTsRef.current) / 1000);
        timeRef.current = (timeRef.current + dt) % totalDurationSec;
      }
      lastFrameTsRef.current = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const wp = activeTheme.wallpaper
            ? wallpaperCacheRef.current[activeTheme.wallpaper] ?? null
            : null;
          renderTerminalFrame(
            ctx,
            config.width,
            config.height,
            timeRef.current,
            portfolio,
            config,
            wp
          );
        }
      }

      // Throttle React state clock updates to ~10Hz to keep UI light
      setDisplayTime((prev) =>
        Math.abs(prev - timeRef.current) > 0.08 ? timeRef.current : prev
      );

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, portfolio, config, totalDurationSec, activeTheme, wallpaperReadyTick]);

  const activeInfo = getActiveSegment(segments, displayTime);

  const handleRestart = () => {
    timeRef.current = 0;
    setDisplayTime(0);
    setIsPlaying(true);
  };

  const handleNextScene = () => {
    if (segments.length <= 1) return;
    const nextIdx = (activeInfo.index + 1) % segments.length;
    timeRef.current = segments[nextIdx].startSec + 0.02;
    setDisplayTime(timeRef.current);
  };

  const handleSelectScene = (startSec: number) => {
    timeRef.current = startSec + 0.02;
    setDisplayTime(timeRef.current);
  };

  const handleExportGif = async () => {
    setExportError(null);
    setIsExportingGif(true);
    setExportProgress(0);
    try {
      const wp = activeTheme.wallpaper
        ? wallpaperCacheRef.current[activeTheme.wallpaper] ?? null
        : null;
      const blob = await exportTerminalGif(portfolio, config, wp, (pct) => {
        setExportProgress(pct);
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${portfolio.handle || 'profile'}-terminal.gif`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to encode GIF in this browser.'
      );
    } finally {
      setIsExportingGif(false);
    }
  };

  return (
    <section aria-label="Live Terminal Preview" className="space-y-5">
      {/* Recessed dark terminal presentation viewport */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-[#0B0F17] p-4 sm:p-6">
        <div className="mx-auto w-full max-w-[820px]">
          <canvas
            ref={canvasRef}
            width={config.width}
            height={config.height}
            className="block h-auto w-full rounded-xl shadow-2xl"
          />
        </div>

        {/* Interactive scene timeline bar */}
        <div className="mx-auto mt-5 max-w-[820px] space-y-3">
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: segments
                .map((s) => `${s.durationSec}fr`)
                .join(' '),
            }}
          >
            {segments.map((seg, idx) => {
              const isCurrent = idx === activeInfo.index;
              const isPast = idx < activeInfo.index;
              const fillPct = isCurrent
                ? Math.round(activeInfo.progress * 100)
                : isPast
                ? 100
                : 0;
              return (
                <button
                  key={`${seg.id}-${idx}`}
                  type="button"
                  onClick={() => handleSelectScene(seg.startSec)}
                  className="group flex flex-col gap-1.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                    <div
                      className="h-full rounded-full bg-[#3B82F6] transition-[width] duration-75"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  <span
                    className={`truncate text-xs font-medium transition-colors ${
                      isCurrent
                        ? 'text-white'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    {idx + 1}. {seg.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Transport and GIF Export Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/10 px-4 text-xs font-medium text-white transition-colors hover:bg-white/16 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/12 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/8 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restart</span>
              </button>

              <button
                type="button"
                onClick={handleNextScene}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/12 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/8 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Next Scene</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                {displayTime.toFixed(1)}s / {totalDurationSec.toFixed(1)}s
              </span>

              <button
                type="button"
                onClick={handleExportGif}
                disabled={isExportingGif}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isExportingGif
                    ? `Encoding GIF (${exportProgress}%)`
                    : 'Export Animated GIF'}
                </span>
              </button>
            </div>
          </div>

          {exportError && (
            <p className="text-xs text-rose-400" role="alert">
              {exportError}
            </p>
          )}
        </div>
      </div>

      {/* Theme & Frame-Rate Selector Strip */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E4E7EC] bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#475467]">
            <span>Terminal Theme</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#101828]">THEME={activeTheme.repoVar}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F2F4F7] p-1">
            {TERMINAL_THEMES.map((t) => {
              const selected = t.id === config.theme;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTheme(t.id)}
                  className={`h-9 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-[#101828] shadow-xs'
                      : 'text-[#475467] hover:text-[#101828]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-[#F2F4F7] pt-3 lg:border-t-0 lg:pt-0">
          <label
            htmlFor="fps-select"
            className="text-xs font-medium text-[#475467] whitespace-nowrap"
          >
            Frame Rate
          </label>
          <select
            id="fps-select"
            value={config.fps}
            onChange={(e) => onChangeFps(Number(e.target.value))}
            className="h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 font-mono text-xs text-[#101828] tabular-nums cursor-pointer"
          >
            <option value={10}>10 FPS (Compact)</option>
            <option value={12}>12 FPS (Balanced)</option>
            <option value={15}>15 FPS (Smooth)</option>
            <option value={20}>20 FPS (Fluid)</option>
          </select>
        </div>
      </div>

      {/* Quiet unboxed specification line */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475467]">
        <span className="font-mono tabular-nums">
          {config.width} × {config.height} px
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{segments.length} active scenes</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{totalDurationSec.toFixed(1)}s loop</span>
        <span aria-hidden="true">·</span>
        <span>{activeTheme.subtitle}</span>
      </div>
    </section>
  );
}
