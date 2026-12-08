import { useState } from 'react';
import {
  FileText,
  Github,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { PortfolioData, ProjectItem, SkillGroup } from '../types/studio';

interface PortfolioEditorProps {
  portfolio: PortfolioData;
  showLiveStats: boolean;
  customPromptHost: string;
  onChangePortfolio: (next: PortfolioData) => void;
  onToggleLiveStats: (value: boolean) => void;
  onChangePromptHost: (host: string) => void;
  onResetDefaults: () => void;
}

interface GitHubRepoLite {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  fork: boolean;
}

export function PortfolioEditor({
  portfolio,
  showLiveStats,
  customPromptHost,
  onChangePortfolio,
  onToggleLiveStats,
  onChangePromptHost,
  onResetDefaults,
}: PortfolioEditorProps) {
  const [ghInput, setGhInput] = useState(portfolio.githubUsername);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [pasteText, setPasteText] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);

  const updateField = <K extends keyof PortfolioData>(
    key: K,
    value: PortfolioData[K]
  ) => {
    onChangePortfolio({ ...portfolio, [key]: value });
  };

  const handleSyncGitHub = async () => {
    const username = ghInput.trim().replace(/^@/, '');
    if (!username) {
      setSyncMessage({
        type: 'error',
        text: 'Enter a GitHub username to fetch profile data.',
      });
      return;
    }

    setSyncLoading(true);
    setSyncMessage(null);

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(
            username
          )}/repos?sort=updated&per_page=30`,
          { headers: { Accept: 'application/vnd.github+json' } }
        ),
      ]);

      if (!userRes.ok) {
        throw new Error(
          userRes.status === 404
            ? `GitHub user "${username}" was not found.`
            : `GitHub API returned status ${userRes.status}.`
        );
      }

      const userData = await userRes.json();
      const reposData: GitHubRepoLite[] = reposRes.ok ? await reposRes.json() : [];
      const ownRepos = Array.isArray(reposData)
        ? reposData.filter((r) => !r.fork)
        : [];

      const totalStars = ownRepos.reduce(
        (sum, r) => sum + (Number(r.stargazers_count) || 0),
        0
      );

      const topLanguages = Array.from(
        new Set(
          ownRepos
            .map((r) => r.language)
            .filter((lang): lang is string => Boolean(lang))
        )
      ).slice(0, 6);

      const topProjects: ProjectItem[] = ownRepos
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, 3)
        .map((r, i) => ({
          id: `gh-${i}-${r.name}`,
          name: r.name,
          summary:
            r.description ||
            `Open-source ${r.language || 'software'} repository on GitHub.`,
          stack: r.language ? `${r.language} · GitHub` : 'GitHub Repository',
          url: r.html_url,
        }));

      const nextSkills: SkillGroup[] =
        topLanguages.length > 0
          ? [
              {
                id: 'sk-gh-langs',
                category: 'GitHub Languages',
                items: topLanguages,
                level: 92,
              },
              ...portfolio.skills.slice(1),
            ]
          : portfolio.skills;

      const blogUrl =
        typeof userData.blog === 'string' && userData.blog.trim()
          ? userData.blog.startsWith('http')
            ? userData.blog.trim()
            : `https://${userData.blog.trim()}`
          : portfolio.portfolioUrl;

      onChangePortfolio({
        ...portfolio,
        fullName: userData.name || portfolio.fullName,
        handle: userData.login || username,
        githubUsername: userData.login || username,
        tagline: userData.bio || portfolio.tagline,
        location: userData.location || portfolio.location,
        email: userData.email || portfolio.email,
        portfolioUrl: blogUrl,
        skills: nextSkills,
        projects: topProjects.length > 0 ? topProjects : portfolio.projects,
        stats: {
          ...portfolio.stats,
          stars: totalStars,
          repos: Number(userData.public_repos) || portfolio.stats.repos,
          followers: Number(userData.followers) || portfolio.stats.followers,
        },
      });

      setSyncMessage({
        type: 'success',
        text: `Synced @${userData.login}: ${userData.public_repos} repos and ${totalStars} stars imported.`,
      });
    } catch (err) {
      setSyncMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not connect to GitHub API.',
      });
    } finally {
      setSyncLoading(false);
    }
  };

  const handleParsePortfolioText = () => {
    const raw = pasteText.trim();
    if (!raw) return;

    // Try JSON first
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        onChangePortfolio({
          ...portfolio,
          fullName: parsed.name || parsed.fullName || portfolio.fullName,
          role: parsed.role || parsed.title || portfolio.role,
          tagline: parsed.tagline || parsed.bio || parsed.summary || portfolio.tagline,
          email: parsed.email || portfolio.email,
          location: parsed.location || portfolio.location,
          portfolioUrl: parsed.website || parsed.portfolioUrl || parsed.url || portfolio.portfolioUrl,
          githubUsername: parsed.github || parsed.githubUsername || portfolio.githubUsername,
        });
        setShowPasteBox(false);
        setPasteText('');
        return;
      }
    } catch {
      // Fallback to structured plain-text / markdown extraction
    }

    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.replace(/^#+\s*/, '').trim())
      .filter(Boolean);

    const emailMatch = raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const urlMatch = raw.match(/https?:\/\/[^\s)]+/);
    const ghMatch = raw.match(/github\.com\/([a-zA-Z0-9-]+)/i);

    onChangePortfolio({
      ...portfolio,
      fullName: lines[0]?.slice(0, 48) || portfolio.fullName,
      role: lines[1]?.slice(0, 64) || portfolio.role,
      tagline: lines[2]?.slice(0, 120) || portfolio.tagline,
      email: emailMatch ? emailMatch[0] : portfolio.email,
      portfolioUrl: urlMatch ? urlMatch[0] : portfolio.portfolioUrl,
      githubUsername: ghMatch ? ghMatch[1] : portfolio.githubUsername,
    });
    setShowPasteBox(false);
    setPasteText('');
  };

  const updateProject = (idx: number, patch: Partial<ProjectItem>) => {
    const next = portfolio.projects.map((p, i) =>
      i === idx ? { ...p, ...patch } : p
    );
    updateField('projects', next);
  };

  const addProject = () => {
    updateField('projects', [
      ...portfolio.projects,
      {
        id: `pr-${Date.now()}`,
        name: 'New Project',
        summary: 'Concise description of what this project builds and solves.',
        stack: 'TypeScript · React',
        url: portfolio.portfolioUrl,
      },
    ]);
  };

  const removeProject = (idx: number) => {
    if (portfolio.projects.length <= 1) return;
    updateField(
      'projects',
      portfolio.projects.filter((_, i) => i !== idx)
    );
  };

  const updateSkillGroup = (idx: number, patch: Partial<SkillGroup>) => {
    const next = portfolio.skills.map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    updateField('skills', next);
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-[#101828]">
            Portfolio Contents &amp; Profile Sync
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[#475467]">
            Update your identity, stack, projects, and GitHub handle below. Every
            change updates both the live terminal preview and the generated{' '}
            <code className="font-mono text-xs text-[#101828]">
              generate_custom_profile.py
            </code>{' '}
            file immediately.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-4 text-xs font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Paste Portfolio Text</span>
          </button>

          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-xs font-medium text-[#475467] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live GitHub Profile Importer */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#101828]">
              Import Real Profile &amp; Repositories from GitHub
            </h3>
            <p className="mt-0.5 text-xs text-[#475467]">
              Fetches public bio, portfolio link, top repositories, star count,
              and languages directly from the GitHub API.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-60">
              <Github
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#667085]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={ghInput}
                onChange={(e) => setGhInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSyncGitHub();
                }}
                placeholder="GitHub username"
                aria-label="GitHub username to import"
                className="h-10 w-full rounded-lg border border-[#D0D5DD] bg-white pr-3 pl-9 font-mono text-xs text-[#101828] focus:border-[#2563EB]"
              />
            </div>
            <button
              type="button"
              onClick={handleSyncGitHub}
              disabled={syncLoading}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#101828] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1D2939] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {syncLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Syncing</span>
                </>
              ) : (
                <span>Sync GitHub</span>
              )}
            </button>
          </div>
        </div>

        {syncMessage && (
          <p
            role="status"
            className={`text-xs font-medium ${
              syncMessage.type === 'success'
                ? 'text-[#027A48]'
                : 'text-[#B42318]'
            }`}
          >
            {syncMessage.text}
          </p>
        )}

        {showPasteBox && (
          <div className="space-y-3 border-t border-[#F2F4F7] pt-4">
            <label
              htmlFor="portfolio-paste-input"
              className="block text-xs font-medium text-[#344054]"
            >
              Paste your portfolio bio, resume text, or JSON object
            </label>
            <textarea
              id="portfolio-paste-input"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={'Hayakreev Raja\nAI & ML Systems Engineer\nBuilding traceable compliance engines and organizational memory graphs\nhttps://portfolio-blush-zeta-1ionlqkxm5.vercel.app\nhayakreevr.2007@gmail.com'}
              className="w-full rounded-lg border border-[#D0D5DD] p-3 font-mono text-xs text-[#101828]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleParsePortfolioText}
                className="h-9 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                Extract &amp; Apply
              </button>
              <button
                type="button"
                onClick={() => setShowPasteBox(false)}
                className="h-9 rounded-lg px-3 text-xs font-medium text-[#475467] hover:bg-[#F2F4F7] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Portfolio Form Grid */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Identity & Links */}
        <div className="space-y-5 rounded-xl border border-[#E4E7EC] bg-white p-6">
          <h3 className="text-base font-semibold text-[#101828]">
            01. Identity &amp; Links
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">Full Name</span>
              <input
                type="text"
                value={portfolio.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">
                Terminal Handle
              </span>
              <input
                type="text"
                value={portfolio.handle}
                onChange={(e) => updateField('handle', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-sm text-[#101828]"
              />
            </label>

            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-[#344054]">
                Role / Headline
              </span>
              <input
                type="text"
                value={portfolio.role}
                onChange={(e) => updateField('role', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#101828]"
              />
            </label>

            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-[#344054]">
                Short Portfolio Bio
              </span>
              <textarea
                rows={2}
                value={portfolio.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                className="w-full rounded-lg border border-[#D0D5DD] p-3 text-sm text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">
                Portfolio URL
              </span>
              <input
                type="url"
                value={portfolio.portfolioUrl}
                onChange={(e) => updateField('portfolioUrl', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">
                LinkedIn URL
              </span>
              <input
                type="url"
                value={portfolio.linkedinUrl}
                onChange={(e) => updateField('linkedinUrl', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">Email</span>
              <input
                type="email"
                value={portfolio.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">
                GitHub Username
              </span>
              <input
                type="text"
                value={portfolio.githubUsername}
                onChange={(e) => updateField('githubUsername', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">Location</span>
              <input
                type="text"
                value={portfolio.location}
                onChange={(e) => updateField('location', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">
                Education / Background
              </span>
              <input
                type="text"
                value={portfolio.education}
                onChange={(e) => updateField('education', e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#101828]"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-[#344054]">
                Shell Prompt Hostname
              </span>
              <input
                type="text"
                value={customPromptHost}
                onChange={(e) => onChangePromptHost(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#101828]"
              />
            </label>
          </div>

          <div className="flex items-center justify-between border-t border-[#F2F4F7] pt-4">
            <div>
              <p className="text-xs font-medium text-[#101828]">
                Include Live GitHub Stats in Python Script
              </p>
              <p className="text-xs text-[#667085]">
                Auto-fetches commits, stars, and rank via GH_TOKEN daily
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showLiveStats}
              onClick={() => onToggleLiveStats(!showLiveStats)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                showLiveStats ? 'bg-[#2563EB]' : 'bg-[#D0D5DD]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow-xs transition-transform ${
                  showLiveStats ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Skills & Technical Stack */}
        <div className="space-y-5 rounded-xl border border-[#E4E7EC] bg-white p-6">
          <h3 className="text-base font-semibold text-[#101828]">
            02. Skills &amp; Proficiency Bars
          </h3>

          <div className="space-y-4">
            {portfolio.skills.map((group, idx) => (
              <div
                key={group.id}
                className="space-y-3 border-b border-[#F2F4F7] pb-4 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={group.category}
                    onChange={(e) =>
                      updateSkillGroup(idx, { category: e.target.value })
                    }
                    aria-label="Skill category"
                    className="h-9 flex-1 rounded-lg border border-[#D0D5DD] px-3 text-sm font-medium text-[#101828]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={group.level}
                      onChange={(e) =>
                        updateSkillGroup(idx, { level: Number(e.target.value) })
                      }
                      aria-label={`${group.category} proficiency`}
                      className="w-24 accent-[#2563EB] cursor-pointer"
                    />
                    <span className="w-10 text-right font-mono text-xs text-[#475467] tabular-nums">
                      {group.level}%
                    </span>
                  </div>
                </div>

                <input
                  type="text"
                  value={group.items.join(', ')}
                  onChange={(e) =>
                    updateSkillGroup(idx, {
                      items: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Comma-separated technologies"
                  aria-label={`${group.category} items`}
                  className="h-9 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#344054]"
                />
              </div>
            ))}
          </div>

          {/* Preview Fallback Stats */}
          <div className="border-t border-[#F2F4F7] pt-4">
            <p className="mb-3 text-xs font-medium text-[#344054]">
              Preview Stats (used as fallback when offline)
            </p>
            <div className="grid grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="text-[11px] text-[#667085]">Commits</span>
                <input
                  type="number"
                  value={portfolio.stats.commits}
                  onChange={(e) =>
                    updateField('stats', {
                      ...portfolio.stats,
                      commits: Number(e.target.value) || 0,
                    })
                  }
                  className="h-9 w-full rounded-lg border border-[#D0D5DD] px-2.5 font-mono text-xs tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#667085]">Stars</span>
                <input
                  type="number"
                  value={portfolio.stats.stars}
                  onChange={(e) =>
                    updateField('stats', {
                      ...portfolio.stats,
                      stars: Number(e.target.value) || 0,
                    })
                  }
                  className="h-9 w-full rounded-lg border border-[#D0D5DD] px-2.5 font-mono text-xs tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#667085]">Repos</span>
                <input
                  type="number"
                  value={portfolio.stats.repos}
                  onChange={(e) =>
                    updateField('stats', {
                      ...portfolio.stats,
                      repos: Number(e.target.value) || 0,
                    })
                  }
                  className="h-9 w-full rounded-lg border border-[#D0D5DD] px-2.5 font-mono text-xs tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#667085]">Rank</span>
                <input
                  type="text"
                  value={portfolio.stats.rank}
                  onChange={(e) =>
                    updateField('stats', {
                      ...portfolio.stats,
                      rank: e.target.value,
                    })
                  }
                  className="h-9 w-full rounded-lg border border-[#D0D5DD] px-2.5 font-mono text-xs"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Portfolio Projects */}
      <div className="space-y-5 rounded-xl border border-[#E4E7EC] bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#101828]">
            03. Featured Portfolio Projects
          </h3>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D0D5DD] px-3 text-xs font-medium text-[#344054] hover:bg-[#F9FAFB] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Project</span>
          </button>
        </div>

        <div className="divide-y divide-[#F2F4F7]">
          {portfolio.projects.map((proj, idx) => (
            <div
              key={proj.id}
              className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-12"
            >
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={proj.name}
                  onChange={(e) => updateProject(idx, { name: e.target.value })}
                  placeholder="Project name"
                  aria-label="Project name"
                  className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm font-medium text-[#101828]"
                />
              </div>
              <div className="md:col-span-5">
                <input
                  type="text"
                  value={proj.summary}
                  onChange={(e) => updateProject(idx, { summary: e.target.value })}
                  placeholder="One-line summary"
                  aria-label="Project summary"
                  className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 text-sm text-[#344054]"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={proj.stack}
                  onChange={(e) => updateProject(idx, { stack: e.target.value })}
                  placeholder="Tech stack"
                  aria-label="Project tech stack"
                  className="h-10 w-full rounded-lg border border-[#D0D5DD] px-3 font-mono text-xs text-[#475467]"
                />
              </div>
              <div className="flex items-center justify-end md:col-span-1">
                <button
                  type="button"
                  onClick={() => removeProject(idx)}
                  disabled={portfolio.projects.length <= 1}
                  aria-label={`Remove ${proj.name}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#667085] hover:bg-[#FEF3F2] hover:text-[#B42318] disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Honours & Verified Certifications */}
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[#E4E7EC] bg-white p-6">
          <h3 className="text-base font-semibold text-[#101828]">
            04. Honours &amp; Awards (one per line)
          </h3>
          <textarea
            rows={5}
            value={portfolio.awards.join('\n')}
            onChange={(e) =>
              updateField(
                'awards',
                e.target.value
                  .split(/\r?\n/)
                  .map((l) => l.trim())
                  .filter(Boolean)
              )
            }
            aria-label="Honours and awards"
            className="w-full rounded-lg border border-[#D0D5DD] p-3 font-mono text-xs leading-relaxed text-[#101828]"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-[#E4E7EC] bg-white p-6">
          <h3 className="text-base font-semibold text-[#101828]">
            05. Certifications (Title | Verify URL, one per line)
          </h3>
          <textarea
            rows={5}
            value={portfolio.certifications.join('\n')}
            onChange={(e) =>
              updateField(
                'certifications',
                e.target.value
                  .split(/\r?\n/)
                  .map((l) => l.trim())
                  .filter(Boolean)
              )
            }
            aria-label="Verified certifications"
            className="w-full rounded-lg border border-[#D0D5DD] p-3 font-mono text-xs leading-relaxed text-[#101828]"
          />
        </div>
      </div>
    </section>
  );
}
