import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  PORTFOLIO_SOURCE_REPO_SHORT,
  PORTFOLIO_SOURCE_REPO_URL,
  SOURCE_REPO_SHORT,
  SOURCE_REPO_URL,
} from '../data/presets';
import {
  generateCustomPythonScript,
  generateGitHubProfileReadme,
  generateGitHubWorkflowYaml,
  generateReadmeEmbedSnippet,
} from '../engine/repoGenerator';
import type { PortfolioData, StudioConfig } from '../types/studio';

interface RepoFilesPanelProps {
  portfolio: PortfolioData;
  config: StudioConfig;
  onDownloadFile: (filename: string, content: string, mimeType: string) => void;
  onOpenStage?: () => void;
}

type FileTabId = 'profile-readme' | 'python' | 'workflow' | 'embed';

export function RepoFilesPanel({
  portfolio,
  config,
  onDownloadFile,
  onOpenStage,
}: RepoFilesPanelProps) {
  const [activeFile, setActiveFile] = useState<FileTabId>('profile-readme');
  const [readmeView, setReadmeView] = useState<'preview' | 'raw'>('preview');
  const [copiedId, setCopiedId] = useState<FileTabId | null>(null);

  const files = useMemo(
    () => ({
      'profile-readme': {
        id: 'profile-readme' as const,
        filename: 'README.md',
        path: `${portfolio.githubUsername}/${portfolio.githubUsername}/README.md`,
        mime: 'text/markdown',
        summary: `Full GitHub Profile README built from ${PORTFOLIO_SOURCE_REPO_SHORT} with animated terminal banner, projects, stack, awards, and credentials.`,
        content: generateGitHubProfileReadme(portfolio, config),
      },
      python: {
        id: 'python' as const,
        filename: 'generate_custom_profile.py',
        path: 'generate_custom_profile.py',
        mime: 'text/x-python',
        summary:
          'Drop-in Python script built for dbuzatto/gif-terminal using gifos and live GitHub API stats.',
        content: generateCustomPythonScript(portfolio, config),
      },
      workflow: {
        id: 'workflow' as const,
        filename: 'generate-custom.yml',
        path: '.github/workflows/generate-custom.yml',
        mime: 'text/yaml',
        summary:
          'Automated daily GitHub Actions workflow that runs your custom script and commits output.gif.',
        content: generateGitHubWorkflowYaml(portfolio, config),
      },
      embed: {
        id: 'embed' as const,
        filename: 'README_EMBED.md',
        path: 'README_EMBED.md',
        mime: 'text/markdown',
        summary:
          'Minimal gif-terminal embed snippet and 6-step fork setup checklist.',
        content: generateReadmeEmbedSnippet(portfolio, config),
      },
    }),
    [portfolio, config]
  );

  const current = files[activeFile];
  const lines = current.content.split('\n');
  const showVisualPreview =
    activeFile === 'profile-readme' && readmeView === 'preview';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopiedId(current.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onDownloadFile(current.filename, current.content, current.mime);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#475467]">
            <span>Synced from </span>
            <a
              href={PORTFOLIO_SOURCE_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[#2563EB] hover:underline"
            >
              {PORTFOLIO_SOURCE_REPO_SHORT}
            </a>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>Terminal powered by {SOURCE_REPO_SHORT}</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            GitHub Profile README.md &amp; Repo Files
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#475467]">
            Ready to display on{' '}
            <span className="font-mono text-xs text-[#101828]">
              github.com/{portfolio.githubUsername}
            </span>
            . Copy or download <span className="font-mono text-xs text-[#101828]">README.md</span>{' '}
            into your special{' '}
            <span className="font-mono text-xs text-[#101828]">
              {portfolio.githubUsername}/{portfolio.githubUsername}
            </span>{' '}
            repository, or inspect the matching{' '}
            <a
              href={SOURCE_REPO_URL.replace(/\.git$/, '')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#2563EB] hover:underline"
            >
              <span>gif-terminal</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>{' '}
            scripts.
          </p>
        </div>

        {/* File Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAECF0] p-1 self-start lg:self-auto">
          {(Object.keys(files) as FileTabId[]).map((key) => {
            const f = files[key];
            const active = activeFile === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveFile(key)}
                className={`h-9 rounded-md px-3 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#101828] shadow-xs'
                    : 'text-[#475467] hover:text-[#101828]'
                }`}
              >
                {f.filename}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Viewer Container */}
      <div className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#0D1117]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#161B22] px-5 py-3.5">
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-medium text-white">
              {current.path}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              <span>{current.summary}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {lines.length} lines
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeFile === 'profile-readme' && (
              <div className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5">
                <button
                  type="button"
                  onClick={() => setReadmeView('preview')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    readmeView === 'preview'
                      ? 'bg-white text-[#0D1117]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GitHub Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReadmeView('raw')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    readmeView === 'raw'
                      ? 'bg-white text-[#0D1117]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Raw Markdown</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/12 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === current.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy {activeFile === 'profile-readme' ? 'Markdown' : 'Code'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onDownloadFile(current.filename, current.content, current.mime)
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download {current.filename}</span>
            </button>
          </div>
        </div>

        {showVisualPreview ? (
          <div className="bg-[#0D1117] px-6 py-8 text-[#E6EDF3] sm:px-10">
            <div className="mx-auto max-w-4xl space-y-8">
              {/* Animated Terminal Banner Slot */}
              <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-5 text-center">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30363D] pb-3.5 text-left">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#8B949E]">
                    <Terminal className="h-4 w-4 text-[#58A6FF]" aria-hidden="true" />
                    <span>
                      output.gif · {portfolio.githubUsername}/gif-terminal ({config.theme})
                    </span>
                  </div>
                  {onOpenStage && (
                    <button
                      type="button"
                      onClick={onOpenStage}
                      className="text-xs font-medium text-[#58A6FF] hover:underline cursor-pointer"
                    >
                      Preview &amp; Export Live GIF →
                    </button>
                  )}
                </div>
                <div className="mt-4 space-y-1.5 font-mono text-xs text-slate-300">
                  <p className="text-[#58A6FF]">
                    {portfolio.handle}@{config.customPromptHost}:~$ fastfetch --profile
                  </p>
                  <p className="text-white font-semibold">
                    {portfolio.fullName} — {portfolio.role}
                  </p>
                  <p className="text-slate-400">
                    {portfolio.education} · {portfolio.location}
                  </p>
                </div>
              </div>

              {/* Centered Profile Header */}
              <div className="space-y-3 text-center">
                <h2 className="text-3xl font-bold tracking-tight text-white">
                  {portfolio.fullName}
                </h2>
                <p className="text-sm font-medium text-slate-200">
                  {portfolio.role}
                </p>
                <p className="text-xs text-[#8B949E]">
                  {portfolio.education} · {portfolio.location}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <a
                    href={portfolio.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    <span>Portfolio Live Site</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  {portfolio.linkedinUrl && (
                    <a
                      href={portfolio.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0A66C2] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href={`mailto:${portfolio.email}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#30363D] bg-[#161B22] px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-slate-500"
                  >
                    {portfolio.email}
                  </a>
                  <a
                    href={`https://github.com/${portfolio.githubUsername}/portfolio`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#30363D] bg-[#161B22] px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-slate-500"
                  >
                    <span>github.com/{portfolio.githubUsername}/portfolio</span>
                  </a>
                </div>
              </div>

              <hr className="border-[#21262D]" />

              {/* About Me */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-white">About Me</h3>
                <blockquote className="border-l-4 border-[#30363D] pl-4 text-sm italic text-slate-300">
                  {portfolio.tagline}
                </blockquote>
                <ul className="space-y-1.5 text-sm text-slate-300 list-disc pl-5">
                  <li>
                    <strong className="text-white">Academic Standing:</strong>{' '}
                    {portfolio.education}
                  </li>
                  <li>
                    <strong className="text-white">Core Focus:</strong>{' '}
                    {portfolio.focusAreas.map((area, i) => (
                      <span key={area}>
                        <code className="rounded bg-[#161B22] px-1.5 py-0.5 font-mono text-xs text-[#79C0FF]">
                          {area}
                        </code>
                        {i < portfolio.focusAreas.length - 1 ? ' · ' : ''}
                      </span>
                    ))}
                  </li>
                  <li>
                    <strong className="text-white">Current Status:</strong> Open to{' '}
                    <strong className="text-white">AI/ML Internships</strong>,{' '}
                    <strong className="text-white">Full-Stack Roles</strong>, and{' '}
                    <strong className="text-white">Applied Research Collaborations</strong>
                  </li>
                </ul>
              </div>

              <hr className="border-[#21262D]" />

              {/* Featured Projects Table */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-white">
                  Featured Systems &amp; Projects
                </h3>
                <div className="overflow-x-auto rounded-lg border border-[#30363D]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#30363D] bg-[#161B22] text-slate-200">
                        <th className="px-3 py-2.5 font-semibold">#</th>
                        <th className="px-3 py-2.5 font-semibold">Project</th>
                        <th className="px-3 py-2.5 font-semibold">Overview</th>
                        <th className="px-3 py-2.5 font-semibold">Tech Stack</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#21262D]">
                      {portfolio.projects.map((proj, idx) => (
                        <tr key={proj.id} className="hover:bg-[#161B22]/60">
                          <td className="px-3 py-3 font-mono text-slate-400 tabular-nums align-top">
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="px-3 py-3 font-semibold text-[#58A6FF] align-top whitespace-nowrap">
                            <a
                              href={proj.url}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:underline"
                            >
                              {proj.name}
                            </a>
                          </td>
                          <td className="px-3 py-3 leading-relaxed text-slate-300 align-top">
                            {proj.summary}
                          </td>
                          <td className="px-3 py-3 font-mono text-[11px] text-[#79C0FF] align-top">
                            {proj.stack}
                          </td>
                          <td className="px-3 py-3 text-right align-top whitespace-nowrap">
                            <a
                              href={proj.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#58A6FF] hover:underline"
                            >
                              Open ↗
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <hr className="border-[#21262D]" />

              {/* Technical Stack Table */}
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-white">
                  Capabilities &amp; Technical Stack
                </h3>
                <div className="overflow-x-auto rounded-lg border border-[#30363D]">
                  <table className="w-full border-collapse text-left text-xs">
                    <tbody className="divide-y divide-[#21262D]">
                      {portfolio.skills.map((group) => (
                        <tr key={group.id}>
                          <td className="w-40 bg-[#161B22] px-3.5 py-3 font-semibold text-white whitespace-nowrap">
                            {group.category}
                          </td>
                          <td className="px-3.5 py-3">
                            <div className="flex flex-wrap gap-1.5">
                              {group.items.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded border border-[#30363D] bg-[#1E293B] px-2 py-0.5 font-mono text-[11px] text-slate-200"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Honours & Credentials */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3 rounded-lg border border-[#30363D] bg-[#161B22]/50 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Award className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
                    <span>Honours &amp; Recognition</span>
                  </h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                    {portfolio.awards.map((award, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono text-[#58A6FF]">0{idx + 1}.</span>
                        <span>{award}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 rounded-lg border border-[#30363D] bg-[#161B22]/50 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-[#3FB950]" aria-hidden="true" />
                    <span>Verified Credentials</span>
                  </h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                    {portfolio.certifications.map((cert, idx) => {
                      const [label, url] = cert.split('|').map((s) => s.trim());
                      return (
                        <li key={idx} className="flex items-start justify-between gap-2">
                          <span>{label}</span>
                          {url && (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="shrink-0 text-[#58A6FF] hover:underline"
                            >
                              Verify ↗
                            </a>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* GitHub Stats Cards Preview Notice */}
              <div className="rounded-lg border border-[#30363D] bg-[#161B22] p-4 text-center text-xs text-[#8B949E]">
                Live GitHub Stats, Top Languages, and Streak cards are wired to{' '}
                <span className="font-mono text-[#58A6FF]">@{portfolio.githubUsername}</span>{' '}
                in the exported Markdown and render automatically on GitHub.
              </div>
            </div>
          </div>
        ) : (
          <div className="max-h-[560px] overflow-auto p-5">
            <pre className="font-mono text-xs leading-6 text-slate-200">
              {lines.map((line, i) => (
                <div key={i} className="flex gap-5 hover:bg-white/4">
                  <span className="w-8 shrink-0 select-none text-right text-slate-500 tabular-nums">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre">{line || ' '}</span>
                </div>
              ))}
            </pre>
          </div>
        )}
      </div>

      {/* 3-column GitHub Profile Setup Checklist */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            01. Upload Profile README.md
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Open your special profile repo{' '}
            <span className="font-mono text-[#101828]">
              github.com/{portfolio.githubUsername}/{portfolio.githubUsername}
            </span>{' '}
            and paste or upload the generated{' '}
            <span className="font-mono text-[#101828]">README.md</span> at the root.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            02. Wire Animated Terminal Banner
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Fork <span className="font-mono text-[#101828]">dbuzatto/gif-terminal</span> to{' '}
            <span className="font-mono text-[#101828]">
              {portfolio.githubUsername}/gif-terminal
            </span>
            , add <span className="font-mono text-[#101828]">generate_custom_profile.py</span>{' '}
            and the workflow YAML, or upload <span className="font-mono text-[#101828]">output.gif</span> directly.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            03. Keep Details Synced
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Edit any project, award, certification, or theme inside the{' '}
            <span className="font-mono text-[#101828]">Portfolio</span> tab and re-download
            both <span className="font-mono text-[#101828]">README.md</span> and your terminal GIF.
          </p>
        </div>
      </div>
    </section>
  );
}
