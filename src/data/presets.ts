import type {
  AnimationPreset,
  PortfolioData,
  StudioConfig,
  TerminalThemeConfig,
} from '../types/studio';

export const SOURCE_REPO_URL = 'https://github.com/dbuzatto/gif-terminal.git';
export const SOURCE_REPO_SHORT = 'dbuzatto/gif-terminal';
export const PORTFOLIO_SOURCE_REPO_URL = 'https://github.com/hayk015/portfolio';
export const PORTFOLIO_SOURCE_REPO_SHORT = 'hayk015/portfolio';

export const TERMINAL_THEMES: TerminalThemeConfig[] = [
  {
    id: 'macos',
    name: 'macOS Liquid Glass',
    repoVar: 'macos',
    subtitle: 'Frosted glass shell over sapphire crystal wallpaper',
    bg: 'rgba(13, 18, 30, 0.78)',
    surface: 'rgba(20, 28, 46, 0.86)',
    headerBg: 'rgba(255, 255, 255, 0.08)',
    border: 'rgba(255, 255, 255, 0.22)',
    text: '#F1F5F9',
    muted: '#94A3B8',
    accent: '#60A5FA',
    secondary: '#38BDF8',
    success: '#4ADE80',
    warning: '#FBBF24',
    wallpaper: '/src/assets/images/wallpaper_liquid_glass_1796664705723.jpg',
    windowStyle: 'macos',
  },
  {
    id: 'debian',
    name: 'Debian GNOME',
    repoVar: 'debian',
    subtitle: 'GNOME terminal chrome with Tango palette and alpine dusk wallpaper',
    bg: 'rgba(28, 29, 34, 0.92)',
    surface: '#24262B',
    headerBg: '#303238',
    border: 'rgba(255, 255, 255, 0.14)',
    text: '#EEEEEC',
    muted: '#9BA0A8',
    accent: '#729FCF',
    secondary: '#AD7FA8',
    success: '#8AE234',
    warning: '#FCE94F',
    wallpaper: '/src/assets/images/wallpaper_debian_dusk_1796664707377.jpg',
    windowStyle: 'debian',
  },
  {
    id: 'default',
    name: 'Classic Terminal',
    repoVar: 'default',
    subtitle: 'Official dbuzatto/gif-terminal crisp dark console without wallpaper',
    bg: '#0D1117',
    surface: '#161B22',
    headerBg: '#161B22',
    border: '#30363D',
    text: '#E6EDF3',
    muted: '#8B949E',
    accent: '#58A6FF',
    secondary: '#79C0FF',
    success: '#3FB950',
    warning: '#D29922',
    windowStyle: 'minimal',
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    repoVar: 'tokyo-night',
    subtitle: 'Deep indigo slate with high-contrast azure and mint syntax tones',
    bg: '#1A1B26',
    surface: '#24283B',
    headerBg: '#16161E',
    border: '#3B4261',
    text: '#C0CAF5',
    muted: '#7AA2F7',
    accent: '#7DCFFF',
    secondary: '#BB9AF7',
    success: '#9ECE6A',
    warning: '#E0AF68',
    windowStyle: 'macos',
  },
  {
    id: 'amber-crt',
    name: 'Amber Phosphor CRT',
    repoVar: 'amber-crt',
    subtitle: 'Warm vintage monochrome amber phosphor with subtle scanline texture',
    bg: '#120C04',
    surface: '#1A1106',
    headerBg: '#221608',
    border: '#6B4414',
    text: '#FFB84D',
    muted: '#B57B2A',
    accent: '#FFD27D',
    secondary: '#FF9E2C',
    success: '#FFE08A',
    warning: '#FF8C1A',
    windowStyle: 'crt',
  },
];

export const ANIMATION_PRESETS: AnimationPreset[] = [
  {
    id: 'bios-boot',
    name: 'BIOS POST Boot',
    sourceInspiration: 'gifos / Retro PC BIOS',
    category: 'Intro',
    durationSec: 4.5,
    description:
      'Simulates a cold hardware POST sequence with rolling memory counters and kernel driver checks before dropping into your shell.',
    gifosTechnique: 'gen_text + clone_frame + delete_row counter loop',
  },
  {
    id: 'matrix-rain',
    name: 'Matrix Digital Rain',
    sourceInspiration: 'cmatrix (GitHub)',
    category: 'Intro',
    durationSec: 4.5,
    description:
      'Cascading Katakana and hex phosphor rain across terminal columns that clears into your developer monogram and headline.',
    gifosTechnique: 'Columnar ANSI trail generator over frame matrix',
  },
  {
    id: 'cipher-scramble',
    name: 'Sneakers Cipher Decode',
    sourceInspiration: 'no-more-secrets (nms) & gifos',
    category: 'Showcase',
    durationSec: 5.0,
    description:
      'Encrypted ASCII glyphs progressively lock character-by-character into your bio, role, and featured portfolio projects.',
    gifosTechnique: 'gifos.effects.text_scramble_effect_lines',
  },
  {
    id: 'neofetch-card',
    name: 'Neofetch Identity Card',
    sourceInspiration: 'neofetch / fastfetch',
    category: 'Showcase',
    durationSec: 5.5,
    description:
      'Renders a clean ASCII monogram beside structured portfolio specs, live GitHub metrics, and a calibrated ANSI palette bar.',
    gifosTechnique: 'Split-column ANSI formatting + GitHub API stats fetch',
  },
  {
    id: 'ascii-donut',
    name: 'Spinning 3D ASCII Torus',
    sourceInspiration: 'donut.c (Andy Sloane)',
    category: 'Visual',
    durationSec: 5.0,
    description:
      'Real-time shaded 3D rotating ASCII torus rendered beside your featured projects and engineering stack.',
    gifosTechnique: 'Parametric surface projection onto 2D luminance buffer',
  },
  {
    id: 'cava-bars',
    name: 'Spectrum Skill Visualizer',
    sourceInspiration: 'cava audio visualizer',
    category: 'Visual',
    durationSec: 4.5,
    description:
      'Animated Unicode block equalizer waves paired with your skill mastery bars and primary language distribution.',
    gifosTechnique: 'Unicode block-element (▁▂▃▄▅▆▇█) wave frame renderer',
  },
  {
    id: 'pipes-flow',
    name: 'Box-Drawing Pipes Outro',
    sourceInspiration: 'pipes.sh screensaver',
    category: 'Transition',
    durationSec: 4.5,
    description:
      'Multi-colored UTF-8 box pipes weave dynamically around the border to frame your contact links and portfolio URL.',
    gifosTechnique: 'Directional pipe cursor walker with UTF-8 box corners',
  },
];

export const DEFAULT_PORTFOLIO: PortfolioData = {
  fullName: 'Hayakreev Raja',
  handle: 'hayk015',
  role: 'AI & ML Systems Engineer · Knowledge Graphs · UI/UX',
  tagline:
    'Building traceable compliance engines, organizational memory graphs, and deployed AI systems that reason with proof.',
  location: 'Coimbatore, Tamil Nadu, India',
  email: 'hayakreevr.2007@gmail.com',
  portfolioUrl: 'https://portfolio-blush-zeta-1ionlqkxm5.vercel.app',
  linkedinUrl: 'https://linkedin.com/in/hayakreev-raja-a54508395',
  githubUsername: 'hayk015',
  education: 'M.Sc AI & ML · CIT Coimbatore (9.2 CGPA)',
  focusAreas: [
    'Traceable AI & LLMs',
    'Knowledge Graphs (Neo4j / Cognee)',
    'Full-Stack Systems',
    'UI/UX Design Systems',
  ],
  awards: [
    '1st Prize — IGGNITRON 24-Hour Hackathon, KPR Institute of Technology (TRACE Compliance Engine, Sep 2026)',
    '2nd Prize — Paper Presentation, SNS College of Technology (Statistical Process Control, Mar 2026)',
    '3rd Prize — InnovatX 2026, Coimbatore Institute of Technology (SQC Analyzer, Apr 2026)',
  ],
  certifications: [
    'Supervised Machine Learning: Regression & Classification — Stanford Online / DeepLearning.AI (Aug 2026) | https://coursera.org/verify/NMD1S71PFRBO',
    'Programming in Java (Elite + Silver, 85%) — NPTEL · IIT Kharagpur (Jul–Oct 2026)',
    'Exploratory Data Analysis for Data Science with R (Elite, 67%) — NPTEL · IIT Kanpur (Apr 2026) | https://drive.google.com/file/d/1nedCwR-htSXOT5dK2lPTZacIQDbfLj9P/view?usp=sharing',
    'Artificial Intelligence Fundamentals — IBM SkillsBuild (Jan 2026) | https://www.credly.com/badges/69a96b55-9ee5-4b5a-a437-7433109b2986',
    'Getting Started with Artificial Intelligence — IBM SkillsBuild (Jan 2026) | https://www.credly.com/badges/3bf5cb6c-a135-4219-8d81-fc0b98d687bd',
    'AI Literacy — IBM SkillsBuild (Feb 2026) | https://www.credly.com/go/SZhRx6cC',
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'AI & LLMs',
      items: ['Python', 'Llama 3.1', 'Gemini API', 'Ollama', 'SciPy', 'NumPy', 'pandas', 'R'],
      level: 95,
    },
    {
      id: 'sk-2',
      category: 'Full-Stack',
      items: ['Next.js', 'React 19', 'TypeScript', 'Java', 'FastAPI', 'Node.js'],
      level: 92,
    },
    {
      id: 'sk-3',
      category: 'Graphs & DBs',
      items: ['Neo4j', 'Cognee', 'PostgreSQL', 'pgvector', 'Graph RAG', 'SQL'],
      level: 90,
    },
    {
      id: 'sk-4',
      category: 'UI/UX Craft',
      items: ['Figma', 'Design Systems', 'Prototyping', 'Accessibility', 'Motion'],
      level: 88,
    },
  ],
  projects: [
    {
      id: 'pr-1',
      name: 'TRACE — Compliance Engine',
      summary:
        '1st Prize @ IGGNITRON 24H. Enterprise AI for document intelligence, obligation extraction, Neo4j provenance, and local Llama 3.1 reasoning with pgvector citations.',
      stack: 'Next.js · TypeScript · FastAPI · Llama 3.1 · Neo4j · pgvector',
      url: 'https://trace-ten-bice.vercel.app/',
    },
    {
      id: 'pr-2',
      name: 'EchoHive — Org Memory AI',
      summary:
        'Citation-grounded organizational memory with pre-LLM RBAC/ACL enforcement, 3-lane git-style decision diffs, Echo precedent discovery, and Cognee graph.',
      stack: 'React 19 · TypeScript · Node.js · Gemini AI · pgvector · Cognee',
      url: 'https://echo-hive-five.vercel.app',
    },
    {
      id: 'pr-3',
      name: 'AEGIS-NIDS — Network Defense',
      summary:
        'Full-stack Network Intrusion Detection & Prevention System with deterministic rules, calibrated ML ensemble (RF, XGBoost, Extra Trees) on NetFlow v3, zero-day GMM/Isolation Forest detection, and TreeSHAP/LIME SOC explainability.',
      stack: 'Node.js 22 · TypeScript · Express · SQLite · XGBoost · Random Forest · TreeSHAP',
      url: 'https://aegis-nids-psi.vercel.app/',
    },
    {
      id: 'pr-4',
      name: 'Cricket Platform — UI/UX',
      summary:
        'Responsive Figma design system and web platform spanning match centers, fixtures, team rankings, and scorecards across desktop, tablet, and mobile.',
      stack: 'Figma · Design Systems · HTML/CSS · JavaScript',
      url: 'https://github.com/hayk015/Cricket-website-UI',
    },
  ],
  stats: {
    commits: 280,
    stars: 3,
    repos: 12,
    followers: 2,
    rank: 'A+',
  },
};

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  theme: 'macos',
  selectedAnimations: ['bios-boot', 'matrix-rain', 'neofetch-card', 'ascii-donut', 'pipes-flow'],
  fps: 15,
  width: 820,
  height: 490,
  showLiveStats: true,
  showCursor: true,
  loopForever: true,
  customPromptHost: 'cit-aiml',
};
