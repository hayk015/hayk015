#!/usr/bin/env python3
"""
Custom Profile Terminal GIF Generator for https://github.com/dbuzatto/gif-terminal.git
Owner     : Hayakreev Raja (@hayk015)
Theme     : macOS Liquid Glass (THEME=macos)
Animations: BIOS POST Boot (gifos), Matrix Digital Rain (cmatrix),
            Neofetch Identity Card (neofetch), Spinning 3D ASCII Torus (donut.c),
            Box-Drawing Pipes Outro (pipes.sh)

Drop this file into the root of your fork of dbuzatto/gif-terminal and run:
    pip install github-readme-terminal requests pillow
    python generate_custom_profile.py
"""

import math
import os
import random
import requests
import gifos

GITHUB_USERNAME = os.getenv("GITHUB_REPOSITORY_OWNER") or "hayk015"
GH_TOKEN = os.getenv("GH_TOKEN", "")
THEME = os.getenv("THEME", "macos")
WALLPAPER = os.getenv("WALLPAPER", "")

PROFILE = {
    "full_name": "Hayakreev Raja",
    "handle": "hayk015",
    "role": "AI & ML Systems Engineer · Knowledge Graphs · UI/UX",
    "tagline": "Building traceable compliance engines, organizational memory graphs, and deployed AI systems that reason with proof.",
    "location": "Coimbatore, Tamil Nadu, India",
    "email": "hayakreevr.2007@gmail.com",
    "portfolio_url": "https://portfolio-blush-zeta-1ionlqkxm5.vercel.app",
    "education": "M.Sc AI & ML · CIT Coimbatore (9.2 CGPA)",
    "focus_areas": ["Traceable AI & LLMs", "Knowledge Graphs (Neo4j / Cognee)", "Full-Stack Systems", "UI/UX Design Systems"],
    "prompt_host": "cit-aiml",
}

SKILLS = [
    {"category": "AI & LLMs", "level": 95, "items": ["Python", "Llama 3.1", "Gemini API", "Ollama", "SciPy", "NumPy", "pandas", "R"]},
    {"category": "Full-Stack", "level": 92, "items": ["Next.js", "React 19", "TypeScript", "Java", "FastAPI", "Node.js"]},
    {"category": "Graphs & DBs", "level": 90, "items": ["Neo4j", "Cognee", "PostgreSQL", "pgvector", "Graph RAG", "SQL"]},
    {"category": "UI/UX Craft", "level": 88, "items": ["Figma", "Design Systems", "Prototyping", "Accessibility", "Motion"]},
]

PROJECTS = [
    {
        "name": "TRACE — Compliance Engine",
        "summary": "1st Prize @ IGGNITRON 24H. Enterprise AI for document intelligence, Neo4j provenance, and local Llama 3.1 reasoning.",
        "stack": "Next.js · TypeScript · FastAPI · Llama 3.1 · Neo4j · pgvector",
        "url": "https://trace-ten-bice.vercel.app/",
    },
    {
        "name": "EchoHive — Org Memory AI",
        "summary": "Citation-grounded organizational memory with pre-LLM RBAC/ACL enforcement, 3-lane git-style diffs, and Cognee graph.",
        "stack": "React 19 · TypeScript · Node.js · Gemini AI · pgvector · Cognee",
        "url": "https://echo-hive-five.vercel.app",
    },
    {
        "name": "AEGIS-NIDS — Network Defense",
        "summary": "Full-stack NIDS/IPS with deterministic rules, calibrated RF/XGBoost/Extra Trees ensemble on NetFlow v3, zero-day anomaly detection, and TreeSHAP/LIME explainability.",
        "stack": "Node.js 22 · TypeScript · Express · SQLite · XGBoost · Random Forest · TreeSHAP",
        "url": "https://aegis-nids-psi.vercel.app/",
    },
    {
        "name": "Cricket Platform — UI/UX",
        "summary": "Responsive Figma design system and web platform across match centers, fixtures, team rankings, and scorecards.",
        "stack": "Figma · Design Systems · HTML/CSS · JavaScript",
        "url": "https://github.com/hayk015/Cricket-website-UI",
    },
]

FALLBACK_STATS = {
    "commits": 280,
    "stars": 3,
    "repos": 12,
    "followers": 2,
    "rank": "A+",
}

FPS = 15
WIDTH = 820
HEIGHT = 490


def fetch_live_github_stats(username: str) -> dict:
    """Fetches live GitHub profile statistics with graceful fallback."""
    if not username:
        return FALLBACK_STATS.copy()

    headers = {"Accept": "application/vnd.github+json"}
    if GH_TOKEN:
        headers["Authorization"] = f"Bearer {GH_TOKEN}"

    try:
        user_resp = requests.get(f"https://api.github.com/users/{username}", headers=headers, timeout=10)
        repos_resp = requests.get(
            f"https://api.github.com/users/{username}/repos?per_page=100", headers=headers, timeout=10
        )
        if user_resp.status_code != 200:
            return FALLBACK_STATS.copy()

        user_data = user_resp.json()
        repos_data = repos_resp.json() if repos_resp.status_code == 200 else []
        total_stars = sum(int(r.get("stargazers_count", 0)) for r in repos_data if isinstance(r, dict))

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
    """Scene: Retro BIOS POST Boot."""
    t.clear_frame()
    t.gen_text("\x1b[96mGIFOS-BIOS v4.2 (C) 2026 Custom Profile Firmware\x1b[0m", row_num=1)
    t.gen_text(f"\x1b[90mTarget Repo : dbuzatto/gif-terminal (THEME={THEME})\x1b[0m", row_num=2)

    for mem in (640, 8192, 32768, 65536):
        t.delete_row(row_num=4)
        t.gen_text(f"Memory Test : {mem:>5}K OK", row_num=4)
        t.clone_frame(2)

    boot_lines = [
        f"\x1b[92m[ OK ]\x1b[0m Identity  -> {PROFILE['full_name']} (@{PROFILE['handle']})",
        f"\x1b[92m[ OK ]\x1b[0m Role      -> {PROFILE['role']}",
        f"\x1b[92m[ OK ]\x1b[0m Projects  -> {len(PROJECTS)} featured repositories indexed",
        f"\x1b[92m[ OK ]\x1b[0m GitHub    -> {stats['commits']} commits | {stats['stars']} stars | Rank {stats['rank']}",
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
                    chars.append(f"\x1b[97m{random.choice(glyphs)}\x1b[0m")
                elif 0 < dist < 5:
                    chars.append(f"\x1b[92m{random.choice(glyphs)}\x1b[0m")
                else:
                    chars.append(" ")
            t.gen_text("".join(chars), row_num=row)
        t.clone_frame(1)

    t.gen_text(f"\x1b[1;96m    >>> {PROFILE['full_name'].upper()} — {PROFILE['role']} <<<\x1b[0m", row_num=7)
    t.gen_text(f"\x1b[97m    {PROFILE['portfolio_url']}  |  {PROFILE['email']}\x1b[0m", row_num=9)
    t.clone_frame(16)


def scene_neofetch_card(t: gifos.Terminal, stats: dict) -> None:
    """Scene: Neofetch Identity Card."""
    t.clear_frame()
    t.gen_prompt(row_num=1)
    t.gen_typing_text("fastfetch --profile", row_num=1, contin=True)

    initials = "".join(p[0] for p in PROFILE["full_name"].split()[:2]).upper() or "SR"
    top_stack = ", ".join(item for g in SKILLS for item in g["items"])[:42]

    rows = [
        ("  +-----------------+   ", f"\x1b[1;96m{PROFILE['handle']}@github\x1b[0m"),
        ("  |   ___________   |   ", "-------------------------------"),
        ("  |  |           |  |   ", f"\x1b[94mName     :\x1b[0m {PROFILE['full_name']}"),
        (f"  |  |  [ {initials:<2} ]   |  |   ", f"\x1b[94mRole     :\x1b[0m {PROFILE['role'][:38]}"),
        ("  |  |  > dev.sh |  |   ", f"\x1b[94mLocation :\x1b[0m {PROFILE['location']}"),
        ("  |  |___________|  |   ", f"\x1b[94mEmail    :\x1b[0m {PROFILE['email']}"),
        ("  +--------+--------+   ", f"\x1b[94mPortfolio:\x1b[0m {PROFILE['portfolio_url']}"),
        ("       ====+====        ", f"\x1b[94mStack    :\x1b[0m {top_stack}"),
        ("                        ", f"\x1b[94mGitHub   :\x1b[0m {stats['commits']} commits | {stats['stars']} stars | Rank {stats['rank']}"),
    ]

    for idx, (art, spec) in enumerate(rows, start=3):
        t.gen_text(f"\x1b[96m{art}\x1b[0m{spec}", row_num=idx)
        t.clone_frame(2)

    t.clone_frame(24)


def scene_ascii_donut(t: gifos.Terminal) -> None:
    """Scene: Spinning 3D ASCII Torus (inspired by Andy Sloane's donut.c)."""
    lum = ".,-~:;=!*#$@"
    cols, rows = 34, 14

    for step in range(18):
        t.clear_frame()
        t.gen_text("\x1b[90m./donut.c --render-ascii | Featured Engineering Works\x1b[0m", row_num=1)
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
            t.gen_text(f"\x1b[96m{donut_line}\x1b[0m\x1b[97m{proj_note}\x1b[0m", row_num=r + 2)
        t.clone_frame(1)


def scene_pipes_outro(t: gifos.Terminal) -> None:
    """Scene: Box-Drawing Pipes Outro (inspired by pipes.sh)."""
    t.clear_frame()
    border = "=" * 62
    t.gen_text(f"\x1b[96m+{border}+\x1b[0m", row_num=2)
    t.gen_text(f"\x1b[96m|\x1b[0m{'OPEN FOR COLLABORATION & ENGINEERING ROLES':^62}\x1b[96m|\x1b[0m", row_num=4)
    t.gen_text(f"\x1b[96m|\x1b[0m\x1b[1;97m{PROFILE['full_name']:^62}\x1b[0m\x1b[96m|\x1b[0m", row_num=6)
    t.gen_text(f"\x1b[96m|\x1b[0m\x1b[94m{('Portfolio : ' + PROFILE['portfolio_url']):^62}\x1b[0m\x1b[96m|\x1b[0m", row_num=8)
    t.gen_text(f"\x1b[96m|\x1b[0m\x1b[92m{('Email     : ' + PROFILE['email']):^62}\x1b[0m\x1b[96m|\x1b[0m", row_num=9)
    t.gen_text(f"\x1b[96m|\x1b[0m\x1b[95m{('GitHub    : github.com/' + GITHUB_USERNAME):^62}\x1b[0m\x1b[96m|\x1b[0m", row_num=10)
    t.gen_text(f"\x1b[96m+{border}+\x1b[0m", row_num=12)
    t.clone_frame(26)


def main() -> None:
    stats = fetch_live_github_stats(GITHUB_USERNAME)
    t = gifos.Terminal(width=WIDTH, height=HEIGHT, xpad=18, ypad=18)
    t.set_fps(FPS)
    t.set_prompt(f"\x1b[96m{PROFILE['handle']}@{PROFILE['prompt_host']}\x1b[0m:\x1b[94m~\x1b[0m$ ")
    t.toggle_show_cursor(True)

    scene_bios_boot(t, stats)
    scene_matrix_rain(t)
    scene_neofetch_card(t, stats)
    scene_ascii_donut(t)
    scene_pipes_outro(t)

    t.gen_gif()
    print(f"Generated output.gif for @{GITHUB_USERNAME} (theme={THEME})")


if __name__ == "__main__":
    main()
