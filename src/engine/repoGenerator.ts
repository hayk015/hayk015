import { ANIMATION_PRESETS, SOURCE_REPO_URL, TERMINAL_THEMES } from '../data/presets';
import type { PortfolioData, StudioConfig } from '../types/studio';

function pyStr(value: string): string {
  return JSON.stringify(value ?? '');
}

export function generateCustomPythonScript(
  portfolio: PortfolioData,
  config: StudioConfig
): string {
  const theme = TERMINAL_THEMES.find((t) => t.id === config.theme) ?? TERMINAL_THEMES[0];
  const selectedNames = config.selectedAnimations.map((id) => {
    const found = ANIMATION_PRESETS.find((p) => p.id === id);
    return found ? `${found.name} (${found.sourceInspiration})` : id;
  });

  const skillsPy = portfolio.skills
    .map(
      (s) =>
        `    {"category": ${pyStr(s.category)}, "level": ${s.level}, "items": [${s.items
          .map(pyStr)
          .join(', ')}]},`
    )
    .join('\n');

  const projectsPy = portfolio.projects
    .map(
      (p) =>
        `    {"name": ${pyStr(p.name)}, "summary": ${pyStr(p.summary)}, "stack": ${pyStr(
          p.stack
        )}, "url": ${pyStr(p.url)}},`
    )
    .join('\n');

  const sceneCalls = config.selectedAnimations
    .map((id) => {
      switch (id) {
        case 'bios-boot':
          return '    scene_bios_boot(t, stats)';
        case 'matrix-rain':
          return '    scene_matrix_rain(t)';
        case 'cipher-scramble':
          return '    scene_cipher_scramble(t)';
        case 'neofetch-card':
          return '    scene_neofetch_card(t, stats)';
        case 'ascii-donut':
          return '    scene_ascii_donut(t)';
        case 'cava-bars':
          return '    scene_cava_bars(t)';
        case 'pipes-flow':
          return '    scene_pipes_outro(t)';
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n');

  return `#!/usr/bin/env python3
"""
Custom Profile Terminal GIF Generator for ${SOURCE_REPO_URL}
Owner     : ${portfolio.fullName} (@${portfolio.githubUsername})
Theme     : ${theme.name} (THEME=${theme.repoVar})
Animations: ${selectedNames.join(', ')}

Drop this file into the root of your fork of dbuzatto/gif-terminal and run:
    pip install github-readme-terminal requests pillow
    python generate_custom_profile.py
"""

import math
import os
import random
import requests
import gifos

# ---------------------------------------------------------------------------
# Portfolio Configuration (Auto-synced from your Portfolio Studio)
# ---------------------------------------------------------------------------
GITHUB_USERNAME = os.getenv("GITHUB_REPOSITORY_OWNER") or ${pyStr(portfolio.githubUsername)}
GH_TOKEN = os.getenv("GH_TOKEN", "")
THEME = os.getenv("THEME", ${pyStr(theme.repoVar)})
WALLPAPER = os.getenv("WALLPAPER", "")

PROFILE = {
    "full_name": ${pyStr(portfolio.fullName)},
    "handle": ${pyStr(portfolio.handle)},
    "role": ${pyStr(portfolio.role)},
    "tagline": ${pyStr(portfolio.tagline)},
    "location": ${pyStr(portfolio.location)},
    "email": ${pyStr(portfolio.email)},
    "portfolio_url": ${pyStr(portfolio.portfolioUrl)},
    "education": ${pyStr(portfolio.education)},
    "focus_areas": [${portfolio.focusAreas.map(pyStr).join(', ')}],
    "prompt_host": ${pyStr(config.customPromptHost)},
}

SKILLS = [
${skillsPy}
]

PROJECTS = [
${projectsPy}
]

FALLBACK_STATS = {
    "commits": ${portfolio.stats.commits},
    "stars": ${portfolio.stats.stars},
    "repos": ${portfolio.stats.repos},
    "followers": ${portfolio.stats.followers},
    "rank": ${pyStr(portfolio.stats.rank)},
}

SHOW_LIVE_STATS = ${config.showLiveStats ? 'True' : 'False'}
FPS = ${config.fps}
WIDTH = ${config.width}
HEIGHT = ${config.height}


def fetch_live_github_stats(username: str) -> dict:
    """Fetches live GitHub profile statistics with graceful fallback."""
    if not SHOW_LIVE_STATS or not username:
        return FALLBACK_STATS.copy()

    headers = {"Accept": "application/vnd.github+json"}
    if GH_TOKEN:
        headers["Authorization"] = f"Bearer {GH_TOKEN}"

    try:
        user_resp = requests.get(
            f"https://api.github.com/users/{username}", headers=headers, timeout=10
        )
        repos_resp = requests.get(
            f"https://api.github.com/users/{username}/repos?per_page=100",
            headers=headers,
            timeout=10,
        )
        if user_resp.status_code != 200:
            return FALLBACK_STATS.copy()

        user_data = user_resp.json()
        repos_data = repos_resp.json() if repos_resp.status_code == 200 else []
        total_stars = sum(int(r.get("stargazers_count", 0)) for r in repos_data if isinstance(r, dict))

        # Use gifos built-in stats utility when token is configured
        try:
            g_stats = gifos.utils.fetch_github_stats(user_name=username)
            commits = getattr(g_stats, "total_commits_last_year", FALLBACK_STATS["commits"])
            rank = getattr(getattr(g_stats, "user_rank", None), "level", FALLBACK_STATS["rank"])
        except Exception:
            commits = FALLBACK_STATS["commits"]
            rank = FALLBACK_STATS["rank"]

        return {
            "commits": commits,
            "stars": total_stars or FALLBACK_STATS["stars"],
            "repos": int(user_data.get("public_repos", FALLBACK_STATS["repos"])),
            "followers": int(user_data.get("followers", FALLBACK_STATS["followers"])),
            "rank": str(rank),
        }
    except Exception:
        return FALLBACK_STATS.copy()


def scene_bios_boot(t: gifos.Terminal, stats: dict) -> None:
    """Scene: Retro BIOS POST Boot (inspired by gifos & IBM BIOS)."""
    t.clear_frame()
    t.gen_text("\\x1b[96mGIFOS-BIOS v4.2 (C) 2026 Custom Profile Firmware\\x1b[0m", row_num=1)
    t.gen_text(f"\\x1b[90mTarget Repo : dbuzatto/gif-terminal (THEME={THEME})\\x1b[0m", row_num=2)

    for mem in (640, 8192, 32768, 65536):
        t.delete_row(row_num=4)
        t.gen_text(f"Memory Test : {mem:>5}K OK", row_num=4)
        t.clone_frame(2)

    boot_lines = [
        f"\\x1b[92m[ OK ]\\x1b[0m Identity  -> {PROFILE['full_name']} (@{PROFILE['handle']})",
        f"\\x1b[92m[ OK ]\\x1b[0m Role      -> {PROFILE['role']}",
        f"\\x1b[92m[ OK ]\\x1b[0m Projects  -> {len(PROJECTS)} featured repositories indexed",
        f"\\x1b[92m[ OK ]\\x1b[0m GitHub    -> {stats['commits']} commits | {stats['stars']} stars | Rank {stats['rank']}",
    ]
    for idx, line in enumerate(boot_lines, start=6):
        t.gen_text(line, row_num=idx)
        t.clone_frame(3)

    t.gen_prompt(row_num=12)
    t.gen_typing_text(f"./launch_portfolio.sh --user={PROFILE['handle']}", row_num=12, contin=True)
    t.clone_frame(10)


def scene_matrix_rain(t: gifos.Terminal) -> None:
    """Scene: Matrix Digital Rain (inspired by cmatrix)."""
    t.clear_frame()
    glyphs = "0123456789ABCDEF#$%&@*"
    cols = 68
    drops = [random.randint(0, 14) for _ in range(cols)]

    for frame in range(18):
        t.clear_frame()
        for row in range(1, 15):
            chars = []
            for col in range(cols):
                dist = (drops[col] + frame) % 18 - row
                if dist == 0:
                    chars.append(f"\\x1b[97m{random.choice(glyphs)}\\x1b[0m")
                elif 0 < dist < 5:
                    chars.append(f"\\x1b[92m{random.choice(glyphs)}\\x1b[0m")
                else:
                    chars.append(" ")
            t.gen_text("".join(chars), row_num=row)
        t.clone_frame(1)

    t.gen_text(f"\\x1b[1;96m    >>> {PROFILE['full_name'].upper()} — {PROFILE['role']} <<<\\x1b[0m", row_num=7)
    t.gen_text(f"\\x1b[97m    {PROFILE['portfolio_url']}  |  {PROFILE['email']}\\x1b[0m", row_num=9)
    t.clone_frame(16)


def scene_cipher_scramble(t: gifos.Terminal) -> None:
    """Scene: Sneakers Cipher Decode (inspired by no-more-secrets & gifos.effects)."""
    t.clear_frame()
    t.gen_prompt(row_num=1)
    t.gen_typing_text("cat portfolio.manifest | nms -a", row_num=1, contin=True)

    manifest_lines = [
        f"IDENTITY   : {PROFILE['full_name']} ({PROFILE['location']})",
        f"DISCIPLINE : {PROFILE['role']}",
        f"MISSION    : {PROFILE['tagline'][:64]}",
        f"EDUCATION  : {PROFILE['education']}",
        f"FOCUS      : {' | '.join(PROFILE['focus_areas'])}",
    ]
    for i, proj in enumerate(PROJECTS[:3], start=1):
        manifest_lines.append(f"PROJECT 0{i} : {proj['name']} — {proj['stack']}")

    try:
        gifos.effects.text_scramble_effect_lines(
            t,
            "\n".join(manifest_lines),
            3,
            include_symbols=True,
        )
    except Exception:
        for idx, line in enumerate(manifest_lines, start=3):
            t.gen_text(f"\\x1b[96m{line}\\x1b[0m", row_num=idx)
            t.clone_frame(2)

    t.clone_frame(18)


def scene_neofetch_card(t: gifos.Terminal, stats: dict) -> None:
    """Scene: Neofetch Identity Card (inspired by neofetch / fastfetch)."""
    t.clear_frame()
    t.gen_prompt(row_num=1)
    t.gen_typing_text("fastfetch --profile", row_num=1, contin=True)

    initials = "".join(p[0] for p in PROFILE["full_name"].split()[:2]).upper() or "SR"
    top_stack = ", ".join(item for g in SKILLS for item in g["items"])[:42]

    rows = [
        (f"  +-----------------+   ", f"\\x1b[1;96m{PROFILE['handle']}@github\\x1b[0m"),
        (f"  |   ___________   |   ", "-------------------------------"),
        (f"  |  |           |  |   ", f"\\x1b[94mName     :\\x1b[0m {PROFILE['full_name']}"),
        (f"  |  |  [ {initials:<2} ]   |  |   ", f"\\x1b[94mRole     :\\x1b[0m {PROFILE['role'][:38]}"),
        (f"  |  |  > dev.sh |  |   ", f"\\x1b[94mLocation :\\x1b[0m {PROFILE['location']}"),
        (f"  |  |___________|  |   ", f"\\x1b[94mEmail    :\\x1b[0m {PROFILE['email']}"),
        (f"  +--------+--------+   ", f"\\x1b[94mPortfolio:\\x1b[0m {PROFILE['portfolio_url']}"),
        (f"       ====+====        ", f"\\x1b[94mStack    :\\x1b[0m {top_stack}"),
        (f"                        ", f"\\x1b[94mGitHub   :\\x1b[0m {stats['commits']} commits | {stats['stars']} stars | Rank {stats['rank']}"),
    ]

    for idx, (art, spec) in enumerate(rows, start=3):
        t.gen_text(f"\\x1b[96m{art}\\x1b[0m{spec}", row_num=idx)
        t.clone_frame(2)

    t.clone_frame(24)


def scene_ascii_donut(t: gifos.Terminal) -> None:
    """Scene: Spinning 3D ASCII Torus (inspired by Andy Sloane's donut.c)."""
    lum = ".,-~:;=!*#$@"
    cols, rows = 34, 14

    for step in range(18):
        t.clear_frame()
        t.gen_text("\\x1b[90m./donut.c --render-ascii | Featured Engineering Works\\x1b[0m", row_num=1)
        A = step * 0.28
        B = step * 0.16
        zbuf = [0.0] * (cols * rows)
        buf = [" "] * (cols * rows)
        cosA, sinA, cosB, sinB = math.cos(A), math.sin(A), math.cos(B), math.sin(B)

        theta = 0.0
        while theta < 6.28:
            cost, sint = math.cos(theta), math.sin(theta)
            phi = 0.0
            while phi < 6.28:
                cosp, sinp = math.cos(phi), math.sin(phi)
                cx, cy = 2.0 + cost, sint
                x = cx * (cosB * cosp + sinA * sinB * sinp) - cy * cosA * sinB
                y = cx * (sinB * cosp - sinA * cosB * sinp) + cy * cosA * cosB
                z = 5.0 + cosA * cx * sinp + cy * sinA
                ooz = 1.0 / z
                xp = int(cols / 2 + 15 * ooz * x)
                yp = int(rows / 2 - 7 * ooz * y)
                L = cosp * cost * sinB - cosA * cost * sinp - sinA * sint + cosB * (cosA * sint - cost * sinA * sinp)
                if 0 <= xp < cols and 0 <= yp < rows and L > 0:
                    idx = xp + cols * yp
                    if ooz > zbuf[idx]:
                        zbuf[idx] = ooz
                        buf[idx] = lum[min(len(lum) - 1, int(L * 8))]
                phi += 0.12
            theta += 0.25

        for r in range(rows):
            donut_line = "".join(buf[r * cols : (r + 1) * cols])
            proj_note = ""
            if r == 2:
                proj_note = "  SELECTED PROJECTS"
            elif r in (4, 7, 10):
                p_idx = (r - 4) // 3
                if p_idx < len(PROJECTS):
                    proj_note = f"  0{p_idx + 1}. {PROJECTS[p_idx]['name'][:28]}"
            elif r in (5, 8, 11):
                p_idx = (r - 5) // 3
                if p_idx < len(PROJECTS):
                    proj_note = f"      {PROJECTS[p_idx]['stack'][:28]}"
            t.gen_text(f"\\x1b[96m{donut_line}\\x1b[0m\\x1b[97m{proj_note}\\x1b[0m", row_num=r + 2)
        t.clone_frame(1)


def scene_cava_bars(t: gifos.Terminal) -> None:
    """Scene: Spectrum Skill Visualizer (inspired by cava audio visualizer)."""
    blocks = " .:-=+*#%@"
    for frame in range(16):
        t.clear_frame()
        t.gen_text(f"\\x1b[96mcava --profile-stack | {PROFILE['full_name']}\\x1b[0m", row_num=1)
        for idx, skill in enumerate(SKILLS[:4], start=3):
            filled = int(skill["level"] / 5)
            bar = "#" * filled + "-" * (20 - filled)
            t.gen_text(
                f"\\x1b[97m{skill['category']:<15}\\x1b[0m \\x1b[92m[{bar}]\\x1b[0m {skill['level']}%",
                row_num=idx,
            )

        wave_line = "".join(
            blocks[int((math.sin(frame * 0.55 + i * 0.35) * 0.5 + 0.5) * (len(blocks) - 1))]
            for i in range(60)
        )
        t.gen_text(f"\\x1b[94m{wave_line}\\x1b[0m", row_num=11)
        t.gen_text(f"\\x1b[96m{wave_line[::-1]}\\x1b[0m", row_num=12)
        t.clone_frame(2)


def scene_pipes_outro(t: gifos.Terminal) -> None:
    """Scene: Box-Drawing Pipes Outro (inspired by pipes.sh)."""
    t.clear_frame()
    border = "=" * 62
    t.gen_text(f"\\x1b[96m+{border}+\\x1b[0m", row_num=2)
    t.gen_text(f"\\x1b[96m|\\x1b[0m{'OPEN FOR COLLABORATION & ENGINEERING ROLES':^62}\\x1b[96m|\\x1b[0m", row_num=4)
    t.gen_text(f"\\x1b[96m|\\x1b[0m\\x1b[1;97m{PROFILE['full_name']:^62}\\x1b[0m\\x1b[96m|\\x1b[0m", row_num=6)
    t.gen_text(f"\\x1b[96m|\\x1b[0m\\x1b[94m{('Portfolio : ' + PROFILE['portfolio_url']):^62}\\x1b[0m\\x1b[96m|\\x1b[0m", row_num=8)
    t.gen_text(f"\\x1b[96m|\\x1b[0m\\x1b[92m{('Email     : ' + PROFILE['email']):^62}\\x1b[0m\\x1b[96m|\\x1b[0m", row_num=9)
    t.gen_text(f"\\x1b[96m|\\x1b[0m\\x1b[95m{('GitHub    : github.com/' + GITHUB_USERNAME):^62}\\x1b[0m\\x1b[96m|\\x1b[0m", row_num=10)
    t.gen_text(f"\\x1b[96m+{border}+\\x1b[0m", row_num=12)
    t.clone_frame(26)


def main() -> None:
    stats = fetch_live_github_stats(GITHUB_USERNAME)
    t = gifos.Terminal(width=WIDTH, height=HEIGHT, xpad=18, ypad=18)
    t.set_fps(FPS)
    t.set_prompt(f"\\x1b[96m{PROFILE['handle']}@{PROFILE['prompt_host']}\\x1b[0m:\\x1b[94m~\\x1b[0m$ ")
    t.toggle_show_cursor(${config.showCursor ? 'True' : 'False'})

${sceneCalls}

    t.gen_gif()
    print(f"Generated output.gif for @{GITHUB_USERNAME} (theme={THEME})")


if __name__ == "__main__":
    main()
`;
}

export function generateGitHubWorkflowYaml(
  portfolio: PortfolioData,
  config: StudioConfig
): string {
  const theme = TERMINAL_THEMES.find((t) => t.id === config.theme) ?? TERMINAL_THEMES[0];
  return `name: Generate Custom Portfolio Terminal GIF

on:
  schedule:
    # Runs automatically every day at 06:00 UTC to refresh GitHub stats
    - cron: "0 6 * * *"
  workflow_dispatch:
  push:
    branches:
      - main
    paths:
      - "generate_custom_profile.py"

permissions:
  contents: write

jobs:
  build-terminal-gif:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.11"

      - name: Install gif-terminal dependencies
        run: |
          python -m pip install --upgrade pip
          pip install github-readme-terminal requests pillow

      - name: Generate custom animated terminal GIF
        env:
          GH_TOKEN: \${{ secrets.GH_TOKEN || github.token }}
          THEME: \${{ vars.THEME || '${theme.repoVar}' }}
          WALLPAPER: \${{ vars.WALLPAPER || '' }}
          GITHUB_REPOSITORY_OWNER: \${{ github.repository_owner }}
        run: |
          python generate_custom_profile.py

      - name: Commit updated output.gif
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add output.gif
          git diff --cached --quiet || git commit -m "chore: refresh ${portfolio.handle} terminal profile GIF"
          git push
`;
}

export function generateReadmeEmbedSnippet(
  portfolio: PortfolioData,
  config: StudioConfig
): string {
  const theme = TERMINAL_THEMES.find((t) => t.id === config.theme) ?? TERMINAL_THEMES[0];
  return `<!-- Animated Terminal Profile powered by ${SOURCE_REPO_URL} -->
<p align="center">
  <a href="${portfolio.portfolioUrl}">
    <img
      src="https://raw.githubusercontent.com/${portfolio.githubUsername}/gif-terminal/main/output.gif"
      alt="${portfolio.fullName} — Animated Terminal Profile (${theme.name})"
      width="820"
    />
  </a>
</p>

## Quick Setup in Your Fork of dbuzatto/gif-terminal

1. Fork **${SOURCE_REPO_URL}** to \`github.com/${portfolio.githubUsername}/gif-terminal\`.
2. Add \`generate_custom_profile.py\` to the root of your fork.
3. Add \`.github/workflows/generate-custom.yml\` inside \`.github/workflows/\`.
4. Go to **Settings -> Secrets and variables -> Actions**:
   - Add Secret \`GH_TOKEN\` (Personal Access Token with \`read:user\` scope).
   - Optionally add Variable \`THEME\` = \`${theme.repoVar}\`.
5. Open the **Actions** tab, select **Generate Custom Portfolio Terminal GIF**, and click **Run workflow**.
6. Copy the generated **README.md** into your \`${portfolio.githubUsername}/${portfolio.githubUsername}\` profile repository.
`;
}

function escapeBadgeText(value: string): string {
  return encodeURIComponent(value.replace(/-/g, '--').replace(/_/g, '__'));
}

const TECH_BADGE_MAP: Record<string, { color: string; logo?: string; logoColor?: string }> = {
  Python: { color: '1E293B', logo: 'python', logoColor: '3776AB' },
  'Llama 3.1': { color: '1E293B', logo: 'meta', logoColor: '0668E1' },
  'Gemini API': { color: '1E293B', logo: 'googlegemini', logoColor: '8E75B2' },
  Ollama: { color: '1E293B', logo: 'ollama', logoColor: 'FFFFFF' },
  SciPy: { color: '1E293B', logo: 'scipy', logoColor: '8CAAE6' },
  NumPy: { color: '1E293B', logo: 'numpy', logoColor: '4DABCF' },
  pandas: { color: '1E293B', logo: 'pandas', logoColor: 'E70488' },
  R: { color: '1E293B', logo: 'r', logoColor: '276DC3' },
  'Next.js': { color: '111827', logo: 'nextdotjs', logoColor: 'FFFFFF' },
  'React 19': { color: '1E293B', logo: 'react', logoColor: '61DAFB' },
  React: { color: '1E293B', logo: 'react', logoColor: '61DAFB' },
  TypeScript: { color: '1E293B', logo: 'typescript', logoColor: '3178C6' },
  JavaScript: { color: '1E293B', logo: 'javascript', logoColor: 'F7DF1E' },
  Java: { color: '1E293B', logo: 'openjdk', logoColor: 'ED8B00' },
  FastAPI: { color: '1E293B', logo: 'fastapi', logoColor: '009688' },
  'Node.js': { color: '1E293B', logo: 'nodedotjs', logoColor: '5FA04E' },
  Neo4j: { color: '1E293B', logo: 'neo4j', logoColor: '4581C3' },
  Cognee: { color: '1E293B', logo: 'graphql', logoColor: 'E10098' },
  PostgreSQL: { color: '1E293B', logo: 'postgresql', logoColor: '4169E1' },
  pgvector: { color: '1E293B', logo: 'postgresql', logoColor: '60A5FA' },
  'Graph RAG': { color: '1E293B', logo: 'neo4j', logoColor: '38BDF8' },
  SQL: { color: '1E293B', logo: 'sqlite', logoColor: '60A5FA' },
  Figma: { color: '1E293B', logo: 'figma', logoColor: 'F24E1E' },
  'Design Systems': { color: '1E293B', logo: 'storybook', logoColor: 'FF4785' },
  Prototyping: { color: '1E293B', logo: 'framer', logoColor: '0055FF' },
  Accessibility: { color: '1E293B', logo: 'w3c', logoColor: '005A9C' },
  Motion: { color: '1E293B', logo: 'greensock', logoColor: '88CE02' },
};

function makeTechBadge(item: string): string {
  const meta = TECH_BADGE_MAP[item] ?? { color: '1E293B' };
  const label = escapeBadgeText(item);
  const logoPart = meta.logo
    ? `&logo=${encodeURIComponent(meta.logo)}&logoColor=${meta.logoColor ?? 'FFFFFF'}`
    : '';
  return `![${item}](https://img.shields.io/badge/${label}-${meta.color}?style=flat-square${logoPart})`;
}

export interface HeroCoderGifOption {
  id: string;
  label: string;
  caption: string;
  url: string;
}

export const HERO_CODER_GIFS: HeroCoderGifOption[] = [
  {
    id: 'college-student',
    label: 'College Student Coder',
    caption: 'Simple, lean college student coding on a laptop',
    url: 'https://raw.githubusercontent.com/TheDudeThatCode/TheDudeThatCode/master/Assets/Developer.gif',
  },
  {
    id: 'student-desk',
    label: 'Lean Desk Student',
    caption: 'Minimal lean student working at a study desk with laptop',
    url: 'https://cdn.dribbble.com/users/1187836/screenshots/6539429/programer.gif',
  },
  {
    id: 'minimal-laptop',
    label: 'Minimal Laptop Guy',
    caption: 'Clean illustrated student typing on a laptop',
    url: 'https://cdn.dribbble.com/users/1162077/screenshots/3848914/programmer.gif',
  },
  {
    id: 'night-study',
    label: 'Night Study Coder',
    caption: 'Student coding late at night on a glowing laptop',
    url: 'https://user-images.githubusercontent.com/74038190/212748830-4c709398-a386-4761-84d7-9e10b98fbe6e.gif',
  },
];

export const README_MEDIA = {
  collegeStudentGif: HERO_CODER_GIFS[0].url,
  studentDeskGif: HERO_CODER_GIFS[1].url,
  minimalLaptopGif: HERO_CODER_GIFS[2].url,
  nightStudyGif: HERO_CODER_GIFS[3].url,
  laptopIllustrationGif:
    'https://user-images.githubusercontent.com/74038190/212900420-11d6daeb-4bcd-474f-ad58-86c47d25b541.gif',
  mindSphereGif:
    'https://user-images.githubusercontent.com/74038190/212749726-d36b8253-74bb-4509-870d-e29ed3b8ff4a.gif',
  techFloatingGif:
    'https://user-images.githubusercontent.com/74038190/219923809-b86dc415-a0c2-4a38-bc88-ad6cf06395a8.gif',
  stats3dGif:
    'https://user-images.githubusercontent.com/74038190/221352987-68da234d-4d62-4e9d-9d7f-098dc657c2dc.gif',
  multiScreenGif:
    'https://user-images.githubusercontent.com/74038190/212750147-854a394f-fee9-4080-9770-78a4b7ece53f.gif',
  neonDivider:
    'https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif',
  pulseDivider:
    'https://user-images.githubusercontent.com/74038190/212284115-f47cd8ff-2ffb-4b04-b5bf-4d1c14c0247f.gif',
  skillsEmblemGif:
    'https://user-images.githubusercontent.com/74038190/212284087-bbe7e430-757e-4901-90bf-4cd2ce3e1852.gif',
  rocketGif:
    'https://user-images.githubusercontent.com/74038190/212257467-871d32b7-e401-42e8-a166-fcfd7baa4c6b.gif',
  pacmanDividerGif:
    'https://user-images.githubusercontent.com/74038190/212284158-e840e285-664b-44d7-b79b-e264b5e54825.gif',
  waveEmoji:
    'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Hand%20gestures/Waving%20Hand.png',
  manTechEmoji:
    'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/People/Man%20Technologist.png',
  rocketEmoji:
    'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Rocket.png',
  trophyEmoji:
    'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Trophy.png',
  laptopEmoji:
    'https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Laptop.png',
  movingLogos: [
    'https://user-images.githubusercontent.com/74038190/212257454-16e3712e-945a-4ca2-b238-408ad0bf87e6.gif',
    'https://user-images.githubusercontent.com/74038190/212257472-08e52665-c503-4bd9-aa20-f5a4dae769b5.gif',
    'https://user-images.githubusercontent.com/74038190/212257468-1e9a91f1-b626-4baa-b15d-5c385dfa7ed2.gif',
    'https://user-images.githubusercontent.com/74038190/212257460-738ff738-247f-4445-a718-cdd0ca76e2db.gif',
    'https://user-images.githubusercontent.com/74038190/212257467-871d32b7-e401-42e8-a166-fcfd7baa4c6b.gif',
    'https://user-images.githubusercontent.com/74038190/212281763-e6ecd7ef-c4aa-45b6-a97c-f33f6bb592bd.gif',
  ],
} as const;

function sanitizeSvgText(value: string): string {
  // capsule-render and some SVG generators interpolate decoded query params directly
  // into XML <text> nodes without escaping '&', '<', or '>', causing xmlParseEntityRef errors.
  return value
    .replace(/&/g, '+')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildProfileSvgUrls(portfolio: PortfolioData) {
  const ghUser = portfolio.githubUsername || 'hayk015';
  const nameEnc = encodeURIComponent(sanitizeSvgText(portfolio.fullName));
  const roleEnc = encodeURIComponent(
    sanitizeSvgText(portfolio.role.replace(/·/g, '|'))
  );

  const typingLines = [
    sanitizeSvgText(portfolio.education),
    'Building Traceable AI Engines + Knowledge Graphs',
    portfolio.projects[0]
      ? sanitizeSvgText(
          `Creator of ${portfolio.projects[0].name.split('—')[0].trim()}${
            portfolio.projects[1]
              ? ` + ${portfolio.projects[1].name.split('—')[0].trim()}`
              : ''
          }`
        )
      : sanitizeSvgText(portfolio.role),
    'Open to AI/ML Internships + Research Collaborations',
  ]
    .map((line) => encodeURIComponent(line).replace(/%20/g, '+'))
    .join(';');

  return {
    capsuleHeader: `https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,50:1D4ED8,100:06B6D4&height=210&section=header&text=${nameEnc}&fontSize=52&fontColor=ffffff&animation=twinkling&fontAlignY=38&desc=${roleEnc}&descAlignY=62&descSize=17`,
    capsuleFooter: `https://capsule-render.vercel.app/api?type=waving&color=0:06B6D4,50:1D4ED8,100:0F172A&height=115&section=footer&animation=twinkling`,
    typingSvg: `https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=20&duration=2600&pause=850&color=38BDF8&center=true&vCenter=true&width=780&height=48&lines=${typingLines}`,
    profileViews: `https://komarev.com/ghpvc/?username=${encodeURIComponent(ghUser)}&label=PROFILE+VIEWS&color=2563EB&style=for-the-badge`,
    skillIcons: `https://skillicons.dev/icons?i=py,ts,nextjs,react,fastapi,nodejs,java,postgres,figma,git,github,linux&perline=12&theme=dark`,
    profileDetailsCard: `https://github-profile-summary-cards.vercel.app/api/cards/profile-details?username=${encodeURIComponent(ghUser)}&theme=tokyonight`,
    statsCard: `https://github-profile-summary-cards.vercel.app/api/cards/stats?username=${encodeURIComponent(ghUser)}&theme=tokyonight`,
    reposLangCard: `https://github-profile-summary-cards.vercel.app/api/cards/repos-per-language?username=${encodeURIComponent(ghUser)}&theme=tokyonight`,
    productiveTimeCard: `https://github-profile-summary-cards.vercel.app/api/cards/productive-time?username=${encodeURIComponent(ghUser)}&theme=tokyonight&utcOffset=5.5`,
    streakCard: `https://streak-stats.demolab.com?user=${encodeURIComponent(ghUser)}&theme=tokyonight&hide_border=true`,
    quoteCard: `https://quotes-github-readme.vercel.app/api?type=horizontal&theme=tokyonight`,
    snakeDark: `https://raw.githubusercontent.com/${ghUser}/${ghUser}/output/github-snake-dark.svg`,
    snakeLight: `https://raw.githubusercontent.com/${ghUser}/${ghUser}/output/github-snake.svg`,
  };
}

export function generateSnakeWorkflowYaml(portfolio: PortfolioData): string {
  return `name: Generate GitHub Contribution Snake

on:
  schedule:
    # Runs daily at 00:00 UTC to animate ${portfolio.githubUsername}'s commit grid
    - cron: "0 0 * * *"
  workflow_dispatch:
  push:
    branches:
      - main

permissions:
  contents: write

jobs:
  generate-snake:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - name: Generate github-contribution-grid-snake.svg
        uses: Platane/snk/svg-only@v3
        with:
          github_user_name: \${{ github.repository_owner }}
          outputs: |
            dist/github-snake.svg
            dist/github-snake-dark.svg?palette=github-dark

      - name: Push snake SVGs to output branch
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`;
}

export function generateGitHubProfileReadme(
  portfolio: PortfolioData,
  config: StudioConfig,
  heroCoderGifUrl: string = README_MEDIA.collegeStudentGif
): string {
  const theme = TERMINAL_THEMES.find((t) => t.id === config.theme) ?? TERMINAL_THEMES[0];
  const ghUser = portfolio.githubUsername || 'hayk015';
  const linkedinHref = portfolio.linkedinUrl?.trim();
  const svgs = buildProfileSvgUrls(portfolio);

  const socialBadges = [
    `<a href="${portfolio.portfolioUrl}"><img src="https://img.shields.io/badge/Portfolio-Live_Site-2563EB?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Portfolio" /></a>`,
    linkedinHref
      ? `<a href="${linkedinHref}"><img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>`
      : '',
    `<a href="mailto:${portfolio.email}"><img src="https://img.shields.io/badge/Email-${escapeBadgeText(
      portfolio.email
    )}-111827?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>`,
    `<a href="https://github.com/${ghUser}/portfolio"><img src="https://img.shields.io/badge/Source-Portfolio_Repo-181717?style=for-the-badge&logo=github&logoColor=white" alt="Portfolio Source Repo" /></a>`,
    `<img src="${svgs.profileViews}" alt="Profile Views" />`,
  ]
    .filter(Boolean)
    .join('\n  ');

  const projectRows = portfolio.projects
    .map((proj, index) => {
      const num = String(index + 1).padStart(2, '0');
      const linkLabel = proj.url.includes('github.com')
        ? 'Repository ↗'
        : proj.url.includes('drive.google.com')
        ? 'Certificate ↗'
        : 'Live App ↗';
      return `| **${num}** | **[${proj.name}](${proj.url})** | ${proj.summary} | \`${proj.stack}\` | [${linkLabel}](${proj.url}) |`;
    })
    .join('\n');

  const skillRows = portfolio.skills
    .map((group) => {
      const badges = group.items.map(makeTechBadge).join(' ');
      return `| **${group.category}** | ${badges} |`;
    })
    .join('\n');

  const awardsBlock =
    portfolio.awards && portfolio.awards.length > 0
      ? portfolio.awards
          .map(
            (award) =>
              `- 🏆 **${award.split('—')[0]?.trim()}**${
                award.includes('—')
                  ? ` — ${award.split('—').slice(1).join('—').trim()}`
                  : ''
              }`
          )
          .join('\n')
      : '- 🏆 Open to new engineering & research milestones.';

  const certsBlock =
    portfolio.certifications && portfolio.certifications.length > 0
      ? portfolio.certifications
          .map((cert) => {
            const [labelPart, urlPart] = cert.split('|').map((s) => s.trim());
            if (urlPart) {
              return `- 🎓 ${labelPart} — [Verify ↗](${urlPart})`;
            }
            return `- 🎓 ${labelPart}`;
          })
          .join('\n')
      : '';

  const focusList = portfolio.focusAreas.map((area) => `\`${area}\``).join(' · ');

  const movingLogoStrip = README_MEDIA.movingLogos
    .map((url) => `<img src="${url}" width="54" alt="Animated developer emblem" />`)
    .join('&nbsp;&nbsp;');

  const secondaryCoderGif =
    heroCoderGifUrl === README_MEDIA.nightStudyGif
      ? README_MEDIA.studentDeskGif
      : README_MEDIA.nightStudyGif;

  return `<!-- Ultra-Animated GitHub Profile README for ${portfolio.fullName} (@${ghUser}) -->
<!-- Portfolio Details Synced From: https://github.com/${ghUser}/portfolio -->

<!-- 1. Animated Waving Gradient Hero Header -->
<p align="center">
  <img src="${svgs.capsuleHeader}" width="100%" alt="${portfolio.fullName} Animated Header" />
</p>

<!-- 2. Opening College Student Coding Animation -->
<p align="center">
  <a href="${portfolio.portfolioUrl}">
    <img src="${heroCoderGifUrl}" width="420" alt="Simple lean college student coding on laptop" />
  </a>
</p>

<h2 align="center">
  <img src="${README_MEDIA.waveEmoji}" width="32" alt="Waving hand" />
  Hi there, I'm ${portfolio.fullName}!
  <img src="${README_MEDIA.manTechEmoji}" width="32" alt="Man technologist" />
</h2>

<!-- 3. Live Animated Typewriter Intro -->
<p align="center">
  <a href="${portfolio.portfolioUrl}">
    <img src="${svgs.typingSvg}" alt="Animated Typing Headline" />
  </a>
</p>

<!-- 4. Quick Action & Live Visitor Counter Badges -->
<p align="center">
  ${socialBadges}
</p>

<!-- Animated Neon Divider -->
<p align="center">
  <img src="${README_MEDIA.neonDivider}" width="100%" alt="Animated neon divider" />
</p>

<!-- 5. Animated Terminal Profile Reel (powered by ${SOURCE_REPO_URL}) -->
<p align="center">
  <a href="${portfolio.portfolioUrl}">
    <img
      src="https://raw.githubusercontent.com/${ghUser}/gif-terminal/main/output.gif"
      alt="${portfolio.fullName} — Animated Terminal Profile (${theme.name})"
      width="820"
    />
  </a>
</p>

<p align="center">
  <img src="${README_MEDIA.pulseDivider}" width="100%" alt="Animated gradient pulse divider" />
</p>

## <img src="${README_MEDIA.rocketEmoji}" width="30" /> About Me

<img align="right" width="340" src="${secondaryCoderGif}" alt="Animated coder working at computer" />

> *${portfolio.tagline}*

- 🎓 **Education:** ${portfolio.education}
- 📍 **Location:** ${portfolio.location}
- 🧠 **Core Focus:** ${focusList}
- 🚀 **Currently Building:** Traceable AI compliance engines, Neo4j/Cognee knowledge graphs & full-stack intelligent apps
- 🤝 **Availability:** Open to **AI/ML Internships**, **Full-Stack Roles**, and **Applied Research Collaborations**
- 🌐 **Live Portfolio:** [${portfolio.portfolioUrl.replace(/^https?:\/\//, '')}](${portfolio.portfolioUrl})
- 📬 **Reach Me:** [${portfolio.email}](mailto:${portfolio.email})

<br clear="right" />

<p align="center">
  <img src="${README_MEDIA.neonDivider}" width="100%" alt="Animated neon divider" />
</p>

## <img src="${README_MEDIA.laptopEmoji}" width="30" /> Featured Systems & Projects

<p align="center">
  <img src="${README_MEDIA.mindSphereGif}" width="340" alt="Animated AI MindSphere neural visualization" />
  &nbsp;&nbsp;
  <img src="${README_MEDIA.multiScreenGif}" width="340" alt="Animated multi-screen engineering analysis" />
</p>

| # | Project | Overview | Tech Stack | Link |
| :---: | :--- | :--- | :--- | :---: |
${projectRows}

<p align="center">
  <img src="${README_MEDIA.pulseDivider}" width="100%" alt="Animated gradient pulse divider" />
</p>

## <img src="${README_MEDIA.skillsEmblemGif}" width="32" /> Capabilities & Animated Tech Stack

<p align="center">
  <img src="${README_MEDIA.techFloatingGif}" width="360" alt="Animated floating tech stack" />
</p>

<p align="center">
  <a href="${portfolio.portfolioUrl}">
    <img src="${svgs.skillIcons}" alt="Core Technology Icons" />
  </a>
</p>

<p align="center">
  ${movingLogoStrip}
</p>

| Domain | Technologies |
| :--- | :--- |
${skillRows}

<p align="center">
  <img src="${README_MEDIA.neonDivider}" width="100%" alt="Animated neon divider" />
</p>

## <img src="${README_MEDIA.trophyEmoji}" width="30" /> Honours & Verified Credentials

<img align="right" width="290" src="${README_MEDIA.laptopIllustrationGif}" alt="Animated student coding on laptop" />

### Awards & Recognition

${awardsBlock}

${
  certsBlock
    ? `### Verified Certifications

${certsBlock}
`
    : ''
}
<br clear="right" />

<p align="center">
  <img src="${README_MEDIA.pacmanDividerGif}" width="460" alt="Animated Pac-Man divider" />
</p>

## <img src="${README_MEDIA.rocketGif}" width="30" /> Live GitHub Analytics & Contribution Activity

<p align="center">
  <img src="${README_MEDIA.stats3dGif}" width="300" alt="Animated 3D statistics visual" />
</p>

<p align="center">
  <img src="${svgs.profileDetailsCard}" width="100%" alt="${portfolio.fullName} GitHub Profile Summary & Activity" />
</p>

<p align="center">
  <img height="175" src="${svgs.statsCard}" alt="GitHub Stats" />
  <img height="175" src="${svgs.reposLangCard}" alt="Repos per Language" />
  <img height="175" src="${svgs.productiveTimeCard}" alt="Productive Time (IST)" />
</p>

<p align="center">
  <img src="${svgs.streakCard}" alt="${portfolio.fullName} GitHub Streak" />
</p>

<!-- Contribution Snake Animation (enable via .github/workflows/snake.yml) -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${svgs.snakeDark}" />
    <source media="(prefers-color-scheme: light)" srcset="${svgs.snakeLight}" />
    <img alt="GitHub Contribution Snake Animation" src="${svgs.snakeDark}" />
  </picture>
</p>

<!-- Dynamic Developer Quote -->
<p align="center">
  <img src="${svgs.quoteCard}" alt="Dynamic Developer Quote" />
</p>

<!-- Animated Waving Footer -->
<p align="center">
  <sub>Crafted with code &amp; curiosity by <strong>${portfolio.fullName}</strong> &middot; <a href="${portfolio.portfolioUrl}">Portfolio</a> &middot; <a href="https://github.com/${ghUser}">GitHub</a>${
    linkedinHref ? ` &middot; <a href="${linkedinHref}">LinkedIn</a>` : ''
  } &middot; <a href="mailto:${portfolio.email}">Email</a></sub>
</p>

<p align="center">
  <img src="${svgs.capsuleFooter}" width="100%" alt="Animated Footer Wave" />
</p>
`;
}



