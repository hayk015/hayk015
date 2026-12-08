export type TerminalThemeId =
  | 'macos'
  | 'debian'
  | 'default'
  | 'tokyo-night'
  | 'amber-crt';

export type AnimationId =
  | 'matrix-rain'
  | 'bios-boot'
  | 'cipher-scramble'
  | 'neofetch-card'
  | 'ascii-donut'
  | 'cava-bars'
  | 'pipes-flow';

export interface ProjectItem {
  id: string;
  name: string;
  summary: string;
  stack: string;
  url: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
  level: number; // 1-100
}

export interface PortfolioData {
  fullName: string;
  handle: string;
  role: string;
  tagline: string;
  location: string;
  email: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUsername: string;
  education: string;
  focusAreas: string[];
  awards: string[];
  certifications: string[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  stats: {
    commits: number;
    stars: number;
    repos: number;
    followers: number;
    rank: string;
  };
}

export interface AnimationPreset {
  id: AnimationId;
  name: string;
  sourceInspiration: string;
  category: 'Intro' | 'Showcase' | 'Visual' | 'Transition';
  durationSec: number;
  description: string;
  gifosTechnique: string;
}

export interface TerminalThemeConfig {
  id: TerminalThemeId;
  name: string;
  repoVar: string;
  subtitle: string;
  bg: string;
  surface: string;
  headerBg: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  secondary: string;
  success: string;
  warning: string;
  wallpaper?: string;
  windowStyle: 'macos' | 'debian' | 'minimal' | 'crt';
}

export interface StudioConfig {
  theme: TerminalThemeId;
  selectedAnimations: AnimationId[];
  fps: number;
  width: number;
  height: number;
  showLiveStats: boolean;
  showCursor: boolean;
  loopForever: boolean;
  customPromptHost: string;
}
