import { ANIMATION_PRESETS, TERMINAL_THEMES } from '../data/presets';
import type {
  AnimationId,
  PortfolioData,
  StudioConfig,
  TerminalThemeConfig,
} from '../types/studio';

export interface TimelineSegment {
  id: AnimationId;
  name: string;
  startSec: number;
  endSec: number;
  durationSec: number;
}

export function buildTimeline(selectedAnimations: AnimationId[]): {
  segments: TimelineSegment[];
  totalDurationSec: number;
} {
  const list = selectedAnimations.length > 0 ? selectedAnimations : (['neofetch-card'] as AnimationId[]);
  let cursor = 0;
  const segments: TimelineSegment[] = list.map((id) => {
    const preset = ANIMATION_PRESETS.find((p) => p.id === id) ?? ANIMATION_PRESETS[0];
    const seg: TimelineSegment = {
      id,
      name: preset.name,
      startSec: cursor,
      endSec: cursor + preset.durationSec,
      durationSec: preset.durationSec,
    };
    cursor += preset.durationSec;
    return seg;
  });
  return { segments, totalDurationSec: Math.max(cursor, 1) };
}

export function getActiveSegment(
  segments: TimelineSegment[],
  timeSec: number
): { segment: TimelineSegment; localSec: number; progress: number; index: number } {
  if (segments.length === 0) {
    const fallback: TimelineSegment = {
      id: 'neofetch-card',
      name: 'Neofetch Identity Card',
      startSec: 0,
      endSec: 5,
      durationSec: 5,
    };
    return { segment: fallback, localSec: 0, progress: 0, index: 0 };
  }
  const total = segments[segments.length - 1].endSec;
  const wrapped = ((timeSec % total) + total) % total;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (wrapped >= seg.startSec && wrapped < seg.endSec) {
      const localSec = wrapped - seg.startSec;
      return {
        segment: seg,
        localSec,
        progress: Math.min(1, Math.max(0, localSec / seg.durationSec)),
        index: i,
      };
    }
  }
  const last = segments[segments.length - 1];
  return { segment: last, localSec: last.durationSec, progress: 1, index: segments.length - 1 };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function scrambleText(target: string, progress: number, seedOffset: number): string {
  const glyphSet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*@+=-~<>?';
  const revealCount = Math.floor(target.length * Math.min(1, Math.max(0, progress)));
  let out = '';
  for (let i = 0; i < target.length; i++) {
    if (target[i] === ' ') {
      out += ' ';
    } else if (i < revealCount) {
      out += target[i];
    } else {
      const idx = Math.floor(seededRand(seedOffset + i * 31 + Math.floor(progress * 28)) * glyphSet.length);
      out += glyphSet[idx];
    }
  }
  return out;
}

function getInitialsAscii(name: string): string[] {
  const clean = (name || 'SR').trim().toUpperCase();
  const initials = clean
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2) || 'SR';
  return [
    '   ╭───────────────────╮',
    '   │  ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄  │',
    '   │  █             █  │',
    `   │  █   [ ${initials.padEnd(2, ' ')} ]    █  │`,
    '   │  █  ─────────  █  │',
    '   │  █  > dev.sh   █  │',
    '   │  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  │',
    '   ╰────────┬┬─────────╯',
    '        ════╧╧════      ',
  ];
}

function drawTerminalFrameChrome(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  config: StudioConfig,
  wallpaperImg: HTMLImageElement | null
): { innerX: number; innerY: number; innerW: number; innerH: number } {
  const hasWallpaper = Boolean(theme.wallpaper);
  const pad = hasWallpaper ? 34 : 0;

  // Canvas background or wallpaper
  if (hasWallpaper && wallpaperImg && wallpaperImg.complete && wallpaperImg.naturalWidth > 0) {
    const scale = Math.max(width / wallpaperImg.naturalWidth, height / wallpaperImg.naturalHeight);
    const dw = wallpaperImg.naturalWidth * scale;
    const dh = wallpaperImg.naturalHeight * scale;
    const dx = (width - dw) / 2;
    const dy = (height - dh) / 2;
    ctx.drawImage(wallpaperImg, dx, dy, dw, dh);
    // Subtle contrast vignette
    const grad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      width * 0.15,
      width / 2,
      height / 2,
      width * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0.08)');
    grad.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (hasWallpaper) {
    // Styled fallback gradient matching theme
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (theme.id === 'macos') {
      grad.addColorStop(0, '#0B1E3D');
      grad.addColorStop(0.5, '#1B3B6F');
      grad.addColorStop(1, '#0F172A');
    } else {
      grad.addColorStop(0, '#1B2432');
      grad.addColorStop(0.6, '#2D3A4F');
      grad.addColorStop(1, '#4A2B33');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, width, height);
  }

  const winX = pad;
  const winY = pad;
  const winW = width - pad * 2;
  const winH = height - pad * 2;
  const radius = hasWallpaper ? 14 : 0;

  // Window shadow when floating on wallpaper
  if (hasWallpaper) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    drawRoundedRect(ctx, winX, winY, winW, winH, radius);
    ctx.fillStyle = theme.bg;
    ctx.fill();
    ctx.restore();
  }

  // Clip window region
  ctx.save();
  drawRoundedRect(ctx, winX, winY, winW, winH, radius);
  ctx.fillStyle = theme.bg;
  ctx.fill();

  // Header bar
  const headerH = theme.windowStyle === 'debian' ? 54 : 36;
  ctx.save();
  drawRoundedRect(ctx, winX, winY, winW, winH, radius);
  ctx.clip();

  ctx.fillStyle = theme.headerBg;
  ctx.fillRect(winX, winY, winW, headerH);

  // Header divider
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(winX, winY + headerH);
  ctx.lineTo(winX + winW, winY + headerH);
  ctx.stroke();

  const titleText = `${portfolio.handle}@${config.customPromptHost}: ~`;

  if (theme.windowStyle === 'macos') {
    const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
    dots.forEach((color, i) => {
      ctx.beginPath();
      ctx.arc(winX + 20 + i * 20, winY + 18, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'center';
    ctx.fillText(titleText, winX + winW / 2, winY + 22);
    ctx.textAlign = 'left';
  } else if (theme.windowStyle === 'debian') {
    // GNOME title row
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = theme.text;
    ctx.textAlign = 'center';
    ctx.fillText(titleText, winX + winW / 2, winY + 19);
    ctx.textAlign = 'left';

    // Window controls on right
    const ctrlX = winX + winW - 22;
    ctx.fillStyle = theme.muted;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('×', ctrlX, winY + 19);
    ctx.fillText('□', ctrlX - 20, winY + 19);
    ctx.fillText('—', ctrlX - 40, winY + 19);

    // GNOME menu bar
    ctx.fillStyle = '#25272C';
    ctx.fillRect(winX, winY + 28, winW, 26);
    ctx.font = '400 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#B8BDC6';
    ['File', 'Edit', 'View', 'Search', 'Terminal', 'Help'].forEach((menu, i) => {
      ctx.fillText(menu, winX + 14 + i * 52, winY + 45);
    });
  } else {
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText(`TERMINAL · ${titleText}`, winX + 16, winY + 22);
  }

  ctx.restore();

  // Outer crisp border
  drawRoundedRect(ctx, winX + 0.5, winY + 0.5, winW - 1, winH - 1, radius);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  return {
    innerX: winX + 20,
    innerY: winY + headerH + 18,
    innerW: winW - 40,
    innerH: winH - headerH - 34,
  };
}

function renderBiosBoot(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  config: StudioConfig,
  progress: number
) {
  const lh = 21;
  let y = box.innerY + 12;
  ctx.font = '500 13px "JetBrains Mono", monospace';

  ctx.fillStyle = theme.accent;
  ctx.fillText('GIFOS-BIOS v4.2  (C) 2026 Custom Profile Firmware', box.innerX, y);
  y += lh;
  ctx.fillStyle = theme.muted;
  ctx.fillText(`Target Repo : dbuzatto/gif-terminal (${theme.repoVar})`, box.innerX, y);
  y += lh * 1.4;

  const memVal = Math.min(65536, Math.floor(progress * 1.9 * 65536));
  ctx.fillStyle = theme.text;
  ctx.fillText(`Memory Test : ${String(memVal).padStart(5, ' ')}K OK`, box.innerX, y);
  y += lh * 1.3;

  const checks = [
    `[ OK ] Mounting identity -> ${portfolio.fullName} (@${portfolio.handle})`,
    `[ OK ] Loading role profile -> ${portfolio.role}`,
    `[ OK ] Binding stack -> ${portfolio.skills.flatMap((s) => s.items).slice(0, 6).join(', ')}`,
    `[ OK ] Indexed ${portfolio.projects.length} featured portfolio projects`,
    config.showLiveStats
      ? `[ OK ] Synced GitHub metrics -> ${portfolio.stats.commits} commits · ${portfolio.stats.stars} stars · Rank ${portfolio.stats.rank}`
      : `[ OK ] Offline portfolio mode verified`,
    `[ OK ] Launching interactive shell session...`,
  ];

  const visibleCount = Math.floor(progress * (checks.length + 1.4));
  checks.slice(0, visibleCount).forEach((line) => {
    ctx.fillStyle = theme.success;
    ctx.fillText(line.slice(0, 6), box.innerX, y);
    ctx.fillStyle = theme.text;
    ctx.fillText(line.slice(6), box.innerX + 48, y);
    y += lh;
  });

  if (progress > 0.72) {
    y += lh * 0.6;
    const cmd = `./launch_portfolio.sh --user=${portfolio.handle}`;
    const typed = cmd.slice(0, Math.floor(((progress - 0.72) / 0.25) * cmd.length));
    ctx.fillStyle = theme.accent;
    const prompt = `${portfolio.handle}@${config.customPromptHost}:~$ `;
    ctx.fillText(prompt, box.innerX, y);
    const pw = ctx.measureText(prompt).width;
    ctx.fillStyle = theme.text;
    ctx.fillText(typed, box.innerX + pw, y);
    if (config.showCursor && Math.floor(progress * 16) % 2 === 0) {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(box.innerX + pw + ctx.measureText(typed).width + 2, y - 11, 8, 14);
    }
  }
}

function renderMatrixRain(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  progress: number,
  localSec: number
) {
  const cols = Math.floor(box.innerW / 14);
  const rows = Math.floor(box.innerH / 18);
  const chars = 'アイウエオカキクケコサシスセソタチツテト0123456789ABCDEF';
  ctx.font = '500 13px "JetBrains Mono", monospace';

  const rainAlpha = progress > 0.65 ? Math.max(0.22, 1 - (progress - 0.65) * 2.2) : 0.92;

  for (let c = 0; c < cols; c++) {
    const speed = 7 + (c % 5) * 2.4;
    const offset = seededRand(c * 19.3) * rows;
    const headRow = Math.floor((localSec * speed + offset) % (rows + 12));

    for (let r = 0; r < rows; r++) {
      const dist = headRow - r;
      if (dist >= 0 && dist < 11) {
        const ch =
          chars[Math.floor(seededRand(c * 131 + r * 17 + Math.floor(localSec * 12)) * chars.length)];
        const fade = (1 - dist / 11) * rainAlpha;
        ctx.fillStyle = dist === 0 ? theme.text : theme.success;
        ctx.globalAlpha = dist === 0 ? Math.min(1, fade + 0.15) : fade * 0.72;
        ctx.fillText(ch, box.innerX + c * 14, box.innerY + 14 + r * 18);
      }
    }
  }
  ctx.globalAlpha = 1;

  // Center reveal card emerges smoothly from the rain
  if (progress > 0.3) {
    const cardAlpha = Math.min(1, (progress - 0.3) / 0.25);
    ctx.save();
    ctx.globalAlpha = cardAlpha;
    const cardW = Math.min(box.innerW - 40, 540);
    const cardH = 136;
    const cx = box.innerX + (box.innerW - cardW) / 2;
    const cy = box.innerY + (box.innerH - cardH) / 2 - 4;

    drawRoundedRect(ctx, cx, cy, cardW, cardH, 10);
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.text;
    ctx.fillText(
      scrambleText(portfolio.fullName.toUpperCase(), (progress - 0.3) / 0.4, 11),
      cx + cardW / 2,
      cy + 46
    );

    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.fillText(portfolio.role, cx + cardW / 2, cy + 76);

    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText(
      `${portfolio.portfolioUrl}  ·  @${portfolio.githubUsername}`,
      cx + cardW / 2,
      cy + 106
    );
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function renderCipherScramble(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  config: StudioConfig,
  progress: number
) {
  const lh = 22;
  let y = box.innerY + 14;
  ctx.font = '500 13px "JetBrains Mono", monospace';

  ctx.fillStyle = theme.accent;
  ctx.fillText(`${portfolio.handle}@${config.customPromptHost}:~$ cat portfolio.manifest | nms -a`, box.innerX, y);
  y += lh * 1.4;

  const lines: Array<{ label: string; value: string; color: string }> = [
    { label: 'IDENTITY   ', value: `${portfolio.fullName} (${portfolio.location})`, color: theme.text },
    { label: 'DISCIPLINE ', value: portfolio.role, color: theme.secondary },
    { label: 'MISSION    ', value: portfolio.tagline.slice(0, 62), color: theme.text },
    { label: 'EDUCATION  ', value: portfolio.education, color: theme.muted },
    { label: 'FOCUS      ', value: portfolio.focusAreas.join(' · '), color: theme.accent },
  ];

  lines.forEach((row, idx) => {
    const rowProg = Math.min(1, Math.max(0, (progress * 1.45) - idx * 0.12));
    ctx.fillStyle = theme.muted;
    ctx.fillText(row.label, box.innerX, y);
    ctx.fillStyle = row.color;
    ctx.fillText(scrambleText(row.value, rowProg, idx * 47 + 9), box.innerX + 94, y);
    y += lh;
  });

  y += lh * 0.6;
  ctx.fillStyle = theme.accent;
  ctx.fillText('FEATURED PROJECTS', box.innerX, y);
  y += lh;

  portfolio.projects.slice(0, 3).forEach((proj, idx) => {
    const rowProg = Math.min(1, Math.max(0, (progress * 1.4) - 0.35 - idx * 0.12));
    ctx.fillStyle = theme.success;
    ctx.fillText(`0${idx + 1}.`, box.innerX, y);
    ctx.fillStyle = theme.text;
    ctx.fillText(scrambleText(proj.name, rowProg, 200 + idx * 13), box.innerX + 30, y);
    ctx.fillStyle = theme.muted;
    ctx.fillText(
      scrambleText(`— ${proj.stack}`, rowProg, 300 + idx * 17),
      box.innerX + 270,
      y
    );
    y += lh;
  });
}

function renderNeofetchCard(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  config: StudioConfig,
  progress: number
) {
  const lh = 20;
  let y = box.innerY + 12;
  ctx.font = '500 13px "JetBrains Mono", monospace';

  const prompt = `${portfolio.handle}@${config.customPromptHost}:~$ `;
  const cmd = 'fastfetch --profile';
  const typedLen = Math.min(cmd.length, Math.floor(progress * 4.5 * cmd.length));
  ctx.fillStyle = theme.accent;
  ctx.fillText(prompt, box.innerX, y);
  ctx.fillStyle = theme.text;
  ctx.fillText(cmd.slice(0, typedLen), box.innerX + ctx.measureText(prompt).width, y);

  if (progress < 0.18) return;

  const reveal = Math.min(1, (progress - 0.18) / 0.55);
  y += lh * 1.5;

  const art = getInitialsAscii(portfolio.fullName);
  ctx.fillStyle = theme.accent;
  art.forEach((line, i) => {
    if (i / art.length <= reveal) {
      ctx.fillText(line, box.innerX, y + i * lh);
    }
  });

  const infoX = box.innerX + 228;
  const specs: Array<[string, string]> = [
    ['Name', portfolio.fullName],
    ['Role', portfolio.role.slice(0, 42)],
    ['Location', portfolio.location],
    ['Email', portfolio.email],
    ['Portfolio', portfolio.portfolioUrl],
    ['Top Stack', portfolio.skills.flatMap((s) => s.items).slice(0, 5).join(', ')],
    ...(config.showLiveStats
      ? ([
          [
            'GitHub',
            `@${portfolio.githubUsername} · ${portfolio.stats.commits} commits · ${portfolio.stats.stars} ★`,
          ],
          ['Rank', `${portfolio.stats.rank} (${portfolio.stats.repos} public repos)`],
        ] as Array<[string, string]>)
      : []),
  ];

  // Header line in right column
  ctx.fillStyle = theme.secondary;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(`${portfolio.handle}@github`, infoX, y);
  ctx.fillStyle = theme.muted;
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('──────────────────────────────', infoX, y + lh * 0.85);

  specs.forEach(([k, v], idx) => {
    if ((idx + 1) / specs.length <= reveal + 0.15) {
      const rowY = y + (idx + 1.8) * lh;
      ctx.fillStyle = theme.accent;
      ctx.fillText(`${k}:`, infoX, rowY);
      ctx.fillStyle = theme.text;
      ctx.fillText(v, infoX + 86, rowY);
    }
  });

  // ANSI color palette strip at bottom
  if (reveal > 0.7) {
    const stripY = y + (specs.length + 2.6) * lh;
    const swatches = [
      '#1F2937',
      '#EF4444',
      '#22C55E',
      '#F59E0B',
      '#3B82F6',
      '#A855F7',
      '#06B6D4',
      '#F8FAFC',
    ];
    swatches.forEach((sw, i) => {
      ctx.fillStyle = sw;
      ctx.fillRect(infoX + i * 24, stripY - 12, 20, 14);
    });
  }
}

function renderAsciiDonut(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  localSec: number
) {
  const A = localSec * 1.45;
  const B = localSec * 0.85;
  const cols = 38;
  const rows = 18;
  const zbuf = new Float32Array(cols * rows);
  const out = new Array<string>(cols * rows).fill(' ');
  const luminanceChars = '.,-~:;=!*#$@';

  const cosA = Math.cos(A);
  const sinA = Math.sin(A);
  const cosB = Math.cos(B);
  const sinB = Math.sin(B);

  for (let theta = 0; theta < 6.28; theta += 0.14) {
    const cost = Math.cos(theta);
    const sint = Math.sin(theta);
    for (let phi = 0; phi < 6.28; phi += 0.06) {
      const cosp = Math.cos(phi);
      const sinp = Math.sin(phi);

      const circleX = 2 + 1 * cost;
      const circleY = 1 * sint;

      const x = circleX * (cosB * cosp + sinA * sinB * sinp) - circleY * cosA * sinB;
      const y = circleX * (sinB * cosp - sinA * cosB * sinp) + circleY * cosA * cosB;
      const z = 5 + cosA * circleX * sinp + circleY * sinA;
      const ooz = 1 / z;

      const xp = Math.floor(cols / 2 + 18 * ooz * x);
      const yp = Math.floor(rows / 2 - 9 * ooz * y);

      const L =
        cosp * cost * sinB -
        cosA * cost * sinp -
        sinA * sint +
        cosB * (cosA * sint - cost * sinA * sinp);

      if (xp >= 0 && xp < cols && yp >= 0 && yp < rows && L > 0) {
        const idx = xp + cols * yp;
        if (ooz > zbuf[idx]) {
          zbuf[idx] = ooz;
          const lumIdx = Math.min(luminanceChars.length - 1, Math.floor(L * 8));
          out[idx] = luminanceChars[lumIdx];
        }
      }
    }
  }

  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillStyle = theme.muted;
  ctx.fillText('./donut.c --render-ascii  |  Featured Engineering Works', box.innerX, box.innerY + 10);

  // Left half: rotating torus
  ctx.font = '600 11.5px "JetBrains Mono", monospace';
  for (let r = 0; r < rows; r++) {
    const rowStr = out.slice(r * cols, (r + 1) * cols).join('');
    ctx.fillStyle = r % 2 === 0 ? theme.accent : theme.secondary;
    ctx.fillText(rowStr, box.innerX, box.innerY + 38 + r * 16);
  }

  // Right half: portfolio highlights
  const rightX = box.innerX + 290;
  let ry = box.innerY + 46;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = theme.text;
  ctx.fillText('SELECTED PROJECTS', rightX, ry);
  ry += 24;

  portfolio.projects.slice(0, 3).forEach((proj, idx) => {
    ctx.font = '600 12.5px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.success;
    ctx.fillText(`0${idx + 1}. ${proj.name.slice(0, 34)}`, rightX, ry);
    ry += 17;
    ctx.font = '400 11.5px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText(proj.summary.slice(0, 44), rightX + 18, ry);
    ry += 16;
    ctx.fillStyle = theme.accent;
    ctx.fillText(proj.stack, rightX + 18, ry);
    ry += 28;
  });
}

function renderCavaBars(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  localSec: number
) {
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillStyle = theme.accent;
  ctx.fillText(`cava --profile-stack  ·  ${portfolio.fullName}`, box.innerX, box.innerY + 12);

  // Skill mastery rows
  let y = box.innerY + 46;
  portfolio.skills.slice(0, 4).forEach((group, idx) => {
    ctx.fillStyle = theme.text;
    ctx.font = '600 12.5px "JetBrains Mono", monospace';
    ctx.fillText(group.category.padEnd(16, ' '), box.innerX, y);

    const barWidth = 220;
    const filled = Math.round((group.level / 100) * 20);
    const barStr = '█'.repeat(filled) + '░'.repeat(20 - filled);
    ctx.fillStyle = idx % 2 === 0 ? theme.accent : theme.success;
    ctx.fillText(barStr, box.innerX + 145, y);

    ctx.fillStyle = theme.muted;
    ctx.fillText(`${group.level}%`, box.innerX + 145 + barWidth - 36, y);

    ctx.font = '400 11.5px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText(group.items.join(' · '), box.innerX + 380, y);
    y += 30;
  });

  // Animated CAVA-style equalizer bars along bottom half
  const numBars = Math.min(44, Math.floor(box.innerW / 15));
  const maxBarH = 126;
  const baseY = box.innerY + box.innerH - 12;

  for (let i = 0; i < numBars; i++) {
    const wave =
      Math.sin(localSec * 4.4 + i * 0.36) * 0.45 +
      Math.cos(localSec * 2.8 - i * 0.22) * 0.3 +
      0.55;
    const norm = Math.max(0.12, Math.min(1, wave * 0.85));
    const h = Math.round(norm * maxBarH);
    const x = box.innerX + i * 15;

    const grad = ctx.createLinearGradient(x, baseY, x, baseY - h);
    grad.addColorStop(0, theme.accent);
    grad.addColorStop(0.65, theme.secondary);
    grad.addColorStop(1, theme.success);
    ctx.fillStyle = grad;

    // Segmented LED-style blocks inside each bar
    const blockH = 7;
    const gap = 3;
    const blocks = Math.floor(h / (blockH + gap));
    for (let b = 0; b < blocks; b++) {
      ctx.fillRect(x, baseY - (b + 1) * (blockH + gap), 10, blockH);
    }
  }
}

function renderPipesFlow(
  ctx: CanvasRenderingContext2D,
  box: { innerX: number; innerY: number; innerW: number; innerH: number },
  theme: TerminalThemeConfig,
  portfolio: PortfolioData,
  progress: number
) {
  ctx.font = '500 14px "JetBrains Mono", monospace';
  const cols = Math.floor(box.innerW / 12);
  const rows = Math.floor(box.innerH / 18);

  // Perimeter animated pipes inspired by pipes.sh
  const totalSteps = (cols * 2 + rows * 2);
  const drawnSteps = Math.floor(Math.min(1, progress * 1.45) * totalSteps);

  const pipeColors = [theme.accent, theme.secondary, theme.success, theme.warning];

  for (let s = 0; s < drawnSteps; s++) {
    let cx = 0;
    let cy = 0;
    let glyph = '═';
    if (s < cols) {
      cx = s;
      cy = 0;
      glyph = s === 0 ? '╔' : s === cols - 1 ? '╗' : '═';
    } else if (s < cols + rows) {
      cx = cols - 1;
      cy = s - cols;
      glyph = cy === rows - 1 ? '╝' : '║';
    } else if (s < cols * 2 + rows) {
      cx = cols - 1 - (s - cols - rows);
      cy = rows - 1;
      glyph = cx === 0 ? '╚' : '═';
    } else {
      cx = 0;
      cy = rows - 1 - (s - cols * 2 - rows);
      glyph = '║';
    }
    ctx.fillStyle = pipeColors[Math.floor((s / 18) % pipeColors.length)];
    ctx.fillText(glyph, box.innerX + cx * 12, box.innerY + 14 + cy * 18);
  }

  // Inner contact & portfolio CTA card
  const cx = box.innerX + box.innerW / 2;
  const cy = box.innerY + box.innerH / 2;

  ctx.textAlign = 'center';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = theme.muted;
  ctx.fillText('OPEN FOR COLLABORATION & ENGINEERING ROLES', cx, cy - 52);

  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = theme.text;
  ctx.fillText(portfolio.fullName, cx, cy - 16);

  ctx.font = '500 13.5px "JetBrains Mono", monospace';
  ctx.fillStyle = theme.accent;
  ctx.fillText(`Web   : ${portfolio.portfolioUrl}`, cx, cy + 20);
  ctx.fillStyle = theme.success;
  ctx.fillText(`Email : ${portfolio.email}`, cx, cy + 44);
  ctx.fillStyle = theme.secondary;
  ctx.fillText(`GitHub: github.com/${portfolio.githubUsername}`, cx, cy + 68);
  ctx.textAlign = 'left';
}

export function renderTerminalFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  portfolio: PortfolioData,
  config: StudioConfig,
  wallpaperImg: HTMLImageElement | null
) {
  const theme = TERMINAL_THEMES.find((t) => t.id === config.theme) ?? TERMINAL_THEMES[0];
  const { segments } = buildTimeline(config.selectedAnimations);
  const { segment, localSec, progress } = getActiveSegment(segments, timeSec);

  ctx.clearRect(0, 0, width, height);

  const box = drawTerminalFrameChrome(ctx, width, height, theme, portfolio, config, wallpaperImg);

  ctx.save();
  ctx.beginPath();
  ctx.rect(box.innerX - 6, box.innerY - 12, box.innerW + 12, box.innerH + 18);
  ctx.clip();

  switch (segment.id) {
    case 'bios-boot':
      renderBiosBoot(ctx, box, theme, portfolio, config, progress);
      break;
    case 'matrix-rain':
      renderMatrixRain(ctx, box, theme, portfolio, progress, localSec);
      break;
    case 'cipher-scramble':
      renderCipherScramble(ctx, box, theme, portfolio, config, progress);
      break;
    case 'neofetch-card':
      renderNeofetchCard(ctx, box, theme, portfolio, config, progress);
      break;
    case 'ascii-donut':
      renderAsciiDonut(ctx, box, theme, portfolio, localSec);
      break;
    case 'cava-bars':
      renderCavaBars(ctx, box, theme, portfolio, localSec);
      break;
    case 'pipes-flow':
      renderPipesFlow(ctx, box, theme, portfolio, progress);
      break;
  }

  ctx.restore();

  // CRT scanlines strictly for Amber CRT theme
  if (theme.windowStyle === 'crt') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let y = 0; y < height; y += 3) {
      ctx.fillRect(0, y, width, 1);
    }
    ctx.restore();
  }
}
