import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Terminal,
} from 'lucide-react';
import {
  PORTFOLIO_SOURCE_REPO_SHORT,
  PORTFOLIO_SOURCE_REPO_URL,
  SOURCE_REPO_SHORT,
  SOURCE_REPO_URL,
} from '../data/presets';
import {
  buildProfileSvgUrls,
  generateCustomPythonScript,
  generateGitHubProfileReadme,
  generateGitHubWorkflowYaml,
  generateSnakeWorkflowYaml,
  HERO_CODER_GIFS,
  README_MEDIA,
} from '../engine/repoGenerator';
import type { PortfolioData, StudioConfig } from '../types/studio';

interface RepoFilesPanelProps {
  portfolio: PortfolioData;
  config: StudioConfig;
  onDownloadFile: (filename: string, content: string, mimeType: string) => void;
  onOpenStage?: () => void;
}

type FileTabId = 'profile-readme' | 'snake' | 'python' | 'workflow';

export function RepoFilesPanel({
  portfolio,
  config,
  onDownloadFile,
  onOpenStage,
}: RepoFilesPanelProps) {
  const [activeFile, setActiveFile] = useState<FileTabId>('profile-readme');
  const [readmeView, setReadmeView] = useState<'preview' | 'raw'>('preview');
  const [heroGifId, setHeroGifId] = useState<string>(HERO_CODER_GIFS[0].id);
  const [copiedId, setCopiedId] = useState<FileTabId | null>(null);

  const selectedHeroGif = useMemo(
    () => HERO_CODER_GIFS.find((g) => g.id === heroGifId) ?? HERO_CODER_GIFS[0],
    [heroGifId]
  );

  const secondaryCoderGif =
    selectedHeroGif.url === README_MEDIA.nightStudyGif
      ? README_MEDIA.studentDeskGif
      : README_MEDIA.nightStudyGif;

  const svgs = useMemo(() => buildProfileSvgUrls(portfolio), [portfolio]);

  const files = useMemo(
    () => ({
      'profile-readme': {
        id: 'profile-readme' as const,
        filename: 'README.md',
        path: `${portfolio.githubUsername}/${portfolio.githubUsername}/README.md`,
        mime: 'text/markdown',
        summary: `Ultra-animated GitHub Profile README built from ${PORTFOLIO_SOURCE_REPO_SHORT} opening with a moving coder at PC + animated sections.`,
        content: generateGitHubProfileReadme(
          portfolio,
          config,
          selectedHeroGif.url
        ),
      },
      snake: {
        id: 'snake' as const,
        filename: 'snake.yml',
        path: '.github/workflows/snake.yml',
        mime: 'text/yaml',
        summary:
          'Platane/snk GitHub Action that generates the animated snake eating your commit squares daily.',
        content: generateSnakeWorkflowYaml(portfolio),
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
          'Automated daily GitHub Actions workflow that runs your custom terminal GIF script and commits output.gif.',
        content: generateGitHubWorkflowYaml(portfolio, config),
      },
    }),
    [portfolio, config, selectedHeroGif.url]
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
            <span>Animated GIFs + 3D Emojis + {SOURCE_REPO_SHORT}</span>
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            Animated GitHub Profile README.md
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#475467]">
            Opens with a moving developer-at-computer animation, 3D waving hand,
            animated typewriter banner, AI neural visuals, floating tech stack,
            live <span className="font-mono text-xs text-[#101828]">@{portfolio.githubUsername}</span>{' '}
            analytics, and Platane contribution snake.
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

      {/* Opening Coder Animation Picker */}
      {activeFile === 'profile-readme' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white px-5 py-3.5">
          <div>
            <p className="text-xs font-semibold text-[#101828]">
              Opening College Student Coding Animation
            </p>
            <p className="text-xs text-[#475467]">
              {selectedHeroGif.caption} — updates both preview and downloaded README.md.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {HERO_CODER_GIFS.map((gif) => {
              const active = gif.id === heroGifId;
              return (
                <button
                  key={gif.id}
                  type="button"
                  onClick={() => setHeroGifId(gif.id)}
                  className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-[#D0D5DD] bg-white text-[#344054] hover:bg-[#F9FAFB]'
                  }`}
                >
                  {gif.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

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
                  <span>Live Animated Preview</span>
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
          <div className="bg-[#0D1117] px-5 py-7 text-[#E6EDF3] sm:px-9">
            <div className="mx-auto max-w-4xl space-y-7">
              {/* 1. Live Animated Capsule Render Hero Wave */}
              <div className="overflow-hidden rounded-lg">
                <img
                  src={svgs.capsuleHeader}
                  alt={`${portfolio.fullName} Animated Header`}
                  className="w-full h-auto block"
                />
              </div>

              {/* 2. Opening Moving Coder at Computer GIF */}
              <div className="flex flex-col items-center gap-4">
                <a
                  href={portfolio.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block overflow-hidden rounded-2xl border border-[#30363D] bg-[#161B22]"
                >
                  <img
                    src={selectedHeroGif.url}
                    alt="Animated developer working on computer"
                    className="w-full max-w-[460px] h-auto block"
                  />
                </a>

                <h2 className="flex flex-wrap items-center justify-center gap-2.5 text-2xl font-bold tracking-tight text-white">
                  <img
                    src={README_MEDIA.waveEmoji}
                    alt="Waving hand"
                    className="h-8 w-8 object-contain"
                  />
                  <span>Hi there, I&apos;m {portfolio.fullName}!</span>
                  <img
                    src={README_MEDIA.manTechEmoji}
                    alt="Man technologist"
                    className="h-8 w-8 object-contain"
                  />
                </h2>
              </div>

              {/* 3. Live Animated Typewriter SVG */}
              <div className="flex justify-center">
                <img
                  src={svgs.typingSvg}
                  alt="Animated Typing Headline"
                  className="max-w-full h-auto"
                />
              </div>

              {/* 4. Social Action Badges + Live Profile Views */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <a
                  href={portfolio.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src="https://img.shields.io/badge/Portfolio-Live_Site-2563EB?style=for-the-badge&logo=vercel&logoColor=white"
                    alt="Live Portfolio"
                    className="h-7"
                  />
                </a>
                {portfolio.linkedinUrl && (
                  <a
                    href={portfolio.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white"
                      alt="LinkedIn"
                      className="h-7"
                    />
                  </a>
                )}
                <a href={`mailto:${portfolio.email}`}>
                  <img
                    src={`https://img.shields.io/badge/Email-${encodeURIComponent(
                      portfolio.email
                    )}-111827?style=for-the-badge&logo=gmail&logoColor=white`}
                    alt="Email"
                    className="h-7"
                  />
                </a>
                <a
                  href={`https://github.com/${portfolio.githubUsername}/portfolio`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src="https://img.shields.io/badge/Source-Portfolio_Repo-181717?style=for-the-badge&logo=github&logoColor=white"
                    alt="Portfolio Source Repo"
                    className="h-7"
                  />
                </a>
                <img
                  src={svgs.profileViews}
                  alt="Profile Views"
                  className="h-7"
                />
              </div>

              {/* Animated Neon Divider */}
              <img
                src={README_MEDIA.neonDivider}
                alt="Animated neon divider"
                className="w-full h-2.5 object-cover rounded-full"
              />

              {/* 5. Animated Terminal Profile Slot */}
              <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 text-center">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30363D] pb-3 text-left">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#8B949E]">
                    <Terminal className="h-4 w-4 text-[#58A6FF]" aria-hidden="true" />
                    <span>
                      gif-terminal banner · {portfolio.githubUsername}/gif-terminal/main/output.gif
                    </span>
                  </div>
                  {onOpenStage && (
                    <button
                      type="button"
                      onClick={onOpenStage}
                      className="text-xs font-medium text-[#58A6FF] hover:underline cursor-pointer"
                    >
                      Open Live Animated Terminal Stage →
                    </button>
                  )}
                </div>
                <p className="mt-3 font-mono text-xs text-slate-300">
                  <span className="text-[#58A6FF]">
                    {portfolio.handle}@{config.customPromptHost}:~$
                  </span>{' '}
                  ./launch_portfolio.sh --scenes={config.selectedAnimations.join(',')}
                </p>
              </div>

              <img
                src={README_MEDIA.pulseDivider}
                alt="Animated gradient pulse divider"
                className="w-full h-2 object-cover rounded-full"
              />

              {/* 6. About Me + Secondary Moving Coder at Computer GIF */}
              <div className="space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white border-b border-[#21262D] pb-2">
                  <img
                    src={README_MEDIA.rocketEmoji}
                    alt=""
                    className="h-7 w-7 object-contain"
                  />
                  <span>About Me</span>
                </h2>

                <div className="grid gap-6 md:grid-cols-12 items-center">
                  <div className="md:col-span-7 space-y-3">
                    <blockquote className="border-l-4 border-[#38BDF8] pl-4 text-sm italic text-slate-300">
                      {portfolio.tagline}
                    </blockquote>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>
                        🎓 <strong className="text-white">Education:</strong>{' '}
                        {portfolio.education}
                      </li>
                      <li>
                        📍 <strong className="text-white">Location:</strong>{' '}
                        {portfolio.location}
                      </li>
                      <li>
                        🧠 <strong className="text-white">Core Focus:</strong>{' '}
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
                        🚀 <strong className="text-white">Currently Building:</strong>{' '}
                        Traceable AI compliance engines, Neo4j/Cognee knowledge graphs &amp; full-stack intelligent apps
                      </li>
                      <li>
                        🤝 <strong className="text-white">Availability:</strong> Open to{' '}
                        <strong className="text-white">AI/ML Internships</strong> &amp;{' '}
                        <strong className="text-white">Research Collaborations</strong>
                      </li>
                    </ul>
                  </div>
                  <div className="md:col-span-5 flex justify-center">
                    <img
                      src={secondaryCoderGif}
                      alt="Animated coder working at computer"
                      className="w-full max-w-[330px] rounded-xl border border-[#30363D]"
                    />
                  </div>
                </div>
              </div>

              <img
                src={README_MEDIA.neonDivider}
                alt="Animated neon divider"
                className="w-full h-2.5 object-cover rounded-full"
              />

              {/* 7. Featured Systems & Projects + AI MindSphere & Multi-Screen GIFs */}
              <div className="space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white border-b border-[#21262D] pb-2">
                  <img
                    src={README_MEDIA.laptopEmoji}
                    alt=""
                    className="h-7 w-7 object-contain"
                  />
                  <span>Featured Systems &amp; Projects</span>
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 items-center justify-items-center">
                  <img
                    src={README_MEDIA.mindSphereGif}
                    alt="Animated AI MindSphere neural visualization"
                    className="w-full max-w-[340px] rounded-xl border border-[#30363D]"
                  />
                  <img
                    src={README_MEDIA.multiScreenGif}
                    alt="Animated multi-screen engineering analysis"
                    className="w-full max-w-[340px] rounded-xl border border-[#30363D]"
                  />
                </div>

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
                              className="inline-flex items-center gap-1 text-[#58A6FF] hover:underline"
                            >
                              <span>Open</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <img
                src={README_MEDIA.pulseDivider}
                alt="Animated gradient pulse divider"
                className="w-full h-2 object-cover rounded-full"
              />

              {/* 8. Capabilities & Animated Tech Stack */}
              <div className="space-y-5">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white border-b border-[#21262D] pb-2">
                  <img
                    src={README_MEDIA.skillsEmblemGif}
                    alt=""
                    className="h-7 w-7 object-contain"
                  />
                  <span>Capabilities &amp; Animated Tech Stack</span>
                </h2>

                <div className="flex justify-center">
                  <img
                    src={README_MEDIA.techFloatingGif}
                    alt="Animated floating tech stack"
                    className="w-full max-w-[360px] rounded-xl border border-[#30363D]"
                  />
                </div>

                <div className="flex justify-center">
                  <img
                    src={svgs.skillIcons}
                    alt="Core Technology Icons"
                    className="max-w-full h-auto"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 py-1">
                  {README_MEDIA.movingLogos.map((logoUrl, idx) => (
                    <img
                      key={idx}
                      src={logoUrl}
                      alt="Animated developer emblem"
                      className="h-12 w-12 object-contain"
                    />
                  ))}
                </div>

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

              <img
                src={README_MEDIA.neonDivider}
                alt="Animated neon divider"
                className="w-full h-2.5 object-cover rounded-full"
              />

              {/* 9. Honours & Verified Credentials + Pro Coder Typing GIF */}
              <div className="space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white border-b border-[#21262D] pb-2">
                  <img
                    src={README_MEDIA.trophyEmoji}
                    alt=""
                    className="h-7 w-7 object-contain"
                  />
                  <span>Honours &amp; Verified Credentials</span>
                </h2>
                <div className="grid gap-6 md:grid-cols-12 items-start">
                  <div className="md:col-span-8 space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-[#60A5FA]">
                        Awards &amp; Recognition
                      </h3>
                      <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                        {portfolio.awards.map((award, idx) => (
                          <li key={idx}>🏆 {award}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-[#3FB950]">
                        Verified Certifications
                      </h3>
                      <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                        {portfolio.certifications.map((cert, idx) => {
                          const [label, url] = cert.split('|').map((s) => s.trim());
                          return (
                            <li
                              key={idx}
                              className="flex items-start justify-between gap-3"
                            >
                              <span>🎓 {label}</span>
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
                  <div className="md:col-span-4 flex justify-center">
                    <img
                      src={README_MEDIA.laptopIllustrationGif}
                      alt="Animated student coding on laptop"
                      className="w-full max-w-[270px] rounded-xl border border-[#30363D]"
                    />
                  </div>
                </div>
              </div>

              {/* Animated Pac-Man Divider */}
              <div className="flex justify-center">
                <img
                  src={README_MEDIA.pacmanDividerGif}
                  alt="Animated Pac-Man divider"
                  className="max-w-full w-[440px] h-auto rounded-lg"
                />
              </div>

              {/* 10. Live GitHub Analytics & 3D Stats GIF */}
              <div className="space-y-5">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white border-b border-[#21262D] pb-2">
                  <img
                    src={README_MEDIA.rocketGif}
                    alt=""
                    className="h-7 w-7 object-contain"
                  />
                  <span>Live GitHub Analytics &amp; Contribution Activity</span>
                </h2>

                <div className="flex justify-center">
                  <img
                    src={README_MEDIA.stats3dGif}
                    alt="Animated 3D statistics visual"
                    className="w-full max-w-[300px] rounded-xl border border-[#30363D]"
                  />
                </div>

                <div className="flex justify-center">
                  <img
                    src={svgs.profileDetailsCard}
                    alt={`${portfolio.fullName} GitHub Profile Summary & Activity`}
                    className="w-full max-w-3xl h-auto rounded-lg"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3 items-center justify-items-center">
                  <img
                    src={svgs.statsCard}
                    alt="GitHub Stats"
                    className="w-full max-w-[280px] h-auto rounded-lg"
                  />
                  <img
                    src={svgs.reposLangCard}
                    alt="Repos per Language"
                    className="w-full max-w-[280px] h-auto rounded-lg"
                  />
                  <img
                    src={svgs.productiveTimeCard}
                    alt="Productive Time (IST)"
                    className="w-full max-w-[280px] h-auto rounded-lg"
                  />
                </div>

                <div className="flex justify-center">
                  <img
                    src={svgs.streakCard}
                    alt={`${portfolio.fullName} GitHub Streak`}
                    className="max-w-full h-auto rounded-lg"
                  />
                </div>

                <div className="rounded-lg border border-dashed border-[#30363D] bg-[#161B22]/60 px-4 py-3 text-center text-xs text-[#8B949E]">
                  🐍 <strong className="text-slate-200">Contribution Snake Animation</strong>{' '}
                  is embedded in <span className="font-mono text-[#79C0FF]">README.md</span> — add{' '}
                  <button
                    type="button"
                    onClick={() => setActiveFile('snake')}
                    className="font-mono text-[#58A6FF] hover:underline cursor-pointer"
                  >
                    .github/workflows/snake.yml
                  </button>{' '}
                  to <span className="font-mono text-slate-300">{portfolio.githubUsername}/{portfolio.githubUsername}</span> to activate it automatically.
                </div>

                <div className="flex justify-center">
                  <img
                    src={svgs.quoteCard}
                    alt="Dynamic Developer Quote"
                    className="max-w-full h-auto rounded-lg"
                  />
                </div>
              </div>

              {/* 11. Animated Waving Footer */}
              <div className="space-y-3 pt-2 text-center">
                <p className="text-xs text-[#8B949E]">
                  Crafted with code &amp; curiosity by{' '}
                  <strong className="text-slate-200">{portfolio.fullName}</strong> ·{' '}
                  <a
                    href={portfolio.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#58A6FF] hover:underline"
                  >
                    Portfolio
                  </a>{' '}
                  ·{' '}
                  <a
                    href={`https://github.com/${portfolio.githubUsername}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#58A6FF] hover:underline"
                  >
                    GitHub
                  </a>
                  {portfolio.linkedinUrl && (
                    <>
                      {' '}
                      ·{' '}
                      <a
                        href={portfolio.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#58A6FF] hover:underline"
                      >
                        LinkedIn
                      </a>
                    </>
                  )}
                </p>
                <div className="overflow-hidden rounded-lg">
                  <img
                    src={svgs.capsuleFooter}
                    alt="Animated Footer Wave"
                    className="w-full h-auto block"
                  />
                </div>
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
            01. Upload Animated README.md
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Copy or download <span className="font-mono text-[#101828]">README.md</span>{' '}
            and place it at the root of{' '}
            <span className="font-mono text-[#101828]">
              github.com/{portfolio.githubUsername}/{portfolio.githubUsername}
            </span>
            . Your moving coder GIF, waving banners, and live stats render immediately.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            02. Enable Contribution Snake
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Add <span className="font-mono text-[#101828]">.github/workflows/snake.yml</span>{' '}
            to your profile repo and run it once from the Actions tab to animate the
            snake eating your commits.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            03. Wire gif-terminal Banner
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Fork{' '}
            <a
              href={SOURCE_REPO_URL.replace(/\.git$/, '')}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[#2563EB] hover:underline"
            >
              dbuzatto/gif-terminal
            </a>{' '}
            and drop in <span className="font-mono text-[#101828]">generate_custom_profile.py</span>{' '}
            (or export <span className="font-mono text-[#101828]">output.gif</span> directly from Live Stage).
          </p>
        </div>
      </div>
    </section>
  );
}
