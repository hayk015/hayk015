import { useCallback, useState } from 'react';
import { ArrowRight, Code2, SlidersHorizontal, UserCheck } from 'lucide-react';
import { AnimationPicker } from './components/AnimationPicker';
import { Header, type WorkspaceTab } from './components/Header';
import { PortfolioEditor } from './components/PortfolioEditor';
import { RepoFilesPanel } from './components/RepoFilesPanel';
import { TerminalStage } from './components/TerminalStage';
import {
  ANIMATION_PRESETS,
  DEFAULT_PORTFOLIO,
  DEFAULT_STUDIO_CONFIG,
  SOURCE_REPO_SHORT,
} from './data/presets';
import {
  generateCustomPythonScript,
  generateGitHubProfileReadme,
} from './engine/repoGenerator';
import type {
  AnimationId,
  PortfolioData,
  StudioConfig,
  TerminalThemeId,
} from './types/studio';

export function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('files');
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [jumpToScene, setJumpToScene] = useState<{
    id: AnimationId;
    nonce: number;
  } | null>(null);

  const downloadFile = useCallback(
    (filename: string, content: string, mimeType: string) => {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    []
  );

  const handleDownloadPython = useCallback(() => {
    const script = generateCustomPythonScript(portfolio, config);
    downloadFile('generate_custom_profile.py', script, 'text/x-python');
  }, [portfolio, config, downloadFile]);

  const handleDownloadReadme = useCallback(() => {
    const markdown = generateGitHubProfileReadme(portfolio, config);
    downloadFile('README.md', markdown, 'text/markdown');
  }, [portfolio, config, downloadFile]);

  const handleChangeTheme = useCallback((theme: TerminalThemeId) => {
    setConfig((prev) => ({ ...prev, theme }));
  }, []);

  const handleChangeFps = useCallback((fps: number) => {
    setConfig((prev) => ({ ...prev, fps }));
  }, []);

  const handleToggleAnimation = useCallback((id: AnimationId) => {
    setConfig((prev) => {
      const exists = prev.selectedAnimations.includes(id);
      if (exists && prev.selectedAnimations.length === 1) {
        return prev; // Keep at least one active scene
      }
      const next = exists
        ? prev.selectedAnimations.filter((item) => item !== id)
        : [...prev.selectedAnimations, id];
      return { ...prev, selectedAnimations: next };
    });
  }, []);

  const handleMoveAnimation = useCallback(
    (id: AnimationId, direction: 'up' | 'down') => {
      setConfig((prev) => {
        const list = [...prev.selectedAnimations];
        const idx = list.indexOf(id);
        if (idx === -1) return prev;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= list.length) return prev;
        [list[idx], list[targetIdx]] = [list[targetIdx], list[idx]];
        return { ...prev, selectedAnimations: list };
      });
    },
    []
  );

  const handleApplyPresetReel = useCallback((ids: AnimationId[]) => {
    setConfig((prev) => ({ ...prev, selectedAnimations: ids }));
  }, []);

  const handlePreviewScene = useCallback((id: AnimationId) => {
    setConfig((prev) => {
      if (prev.selectedAnimations.includes(id)) return prev;
      return { ...prev, selectedAnimations: [...prev.selectedAnimations, id] };
    });
    setJumpToScene({ id, nonce: Date.now() });
    setActiveTab('stage');
  }, []);

  const handleResetDefaults = useCallback(() => {
    setPortfolio(DEFAULT_PORTFOLIO);
    setConfig(DEFAULT_STUDIO_CONFIG);
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#101828]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDownloadReadme={handleDownloadReadme}
      />

      <main className="mx-auto max-w-[1360px] px-6 py-8 lg:py-10">
        {activeTab === 'stage' && (
          <div className="space-y-8">
            {/* Editorial Studio Header */}
            <div className="flex flex-col gap-4 border-b border-[#E4E7EC] pb-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-medium text-[#475467]">
                  <span>{SOURCE_REPO_SHORT}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>Custom Profile Builder for {portfolio.fullName}</span>
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
                  Animated GitHub Terminal Portfolio
                </h1>
                <p className="text-sm leading-relaxed text-[#475467]">
                  Preview your personalized terminal reel with curated open-source
                  animations, customize portfolio details or sync from GitHub, and
                  export the ready-to-run Python generator for your fork.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('portfolio')}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-4 text-xs font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Portfolio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('files')}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#101828] px-4 text-xs font-medium text-white transition-colors hover:bg-[#1D2939] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect Repo Files</span>
                </button>
              </div>
            </div>

            {/* Balanced 2-column Studio Stage + Active Scene Inspector */}
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <TerminalStage
                  portfolio={portfolio}
                  config={config}
                  jumpToScene={jumpToScene}
                  onChangeTheme={handleChangeTheme}
                  onChangeFps={handleChangeFps}
                />
              </div>

              <aside className="space-y-5 lg:col-span-4">
                {/* Active Scene Reel Queue */}
                <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#101828]">
                      Active Animation Sequence
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('animations')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Browse all 7</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <ol className="divide-y divide-[#F2F4F7]">
                    {config.selectedAnimations.map((id, idx) => {
                      const preset = ANIMATION_PRESETS.find((p) => p.id === id);
                      if (!preset) return null;
                      return (
                        <li
                          key={`${id}-${idx}`}
                          className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                          <button
                            type="button"
                            onClick={() => handlePreviewScene(id)}
                            className="min-w-0 text-left group cursor-pointer"
                          >
                            <p className="truncate text-sm font-medium text-[#101828] group-hover:text-[#2563EB]">
                              <span className="mr-2 font-mono text-xs text-[#667085] tabular-nums">
                                0{idx + 1}.
                              </span>
                              {preset.name}
                            </p>
                            <p className="truncate text-xs text-[#667085]">
                              {preset.sourceInspiration} · {preset.durationSec.toFixed(1)}s
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleAnimation(id)}
                            disabled={config.selectedAnimations.length <= 1}
                            className="text-xs font-medium text-[#667085] hover:text-[#B42318] disabled:opacity-30 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Remove
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Snapshot of Portfolio Content Wired to Terminal */}
                <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#101828]">
                      Wired Portfolio Profile
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('portfolio')}
                      className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Sync / Edit
                    </button>
                  </div>

                  <dl className="space-y-2.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#667085]">Name</dt>
                      <dd className="font-medium text-[#101828] text-right">
                        {portfolio.fullName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#667085]">GitHub</dt>
                      <dd className="font-mono text-[#101828] text-right">
                        @{portfolio.githubUsername}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#667085]">Portfolio</dt>
                      <dd className="truncate font-mono text-[#101828] text-right">
                        {portfolio.portfolioUrl}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#667085]">Email</dt>
                      <dd className="truncate font-mono text-[#101828] text-right">
                        {portfolio.email}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#667085]">Projects</dt>
                      <dd className="font-mono text-[#101828] tabular-nums text-right">
                        {portfolio.projects.length} featured
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => setActiveTab('animations')}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#D0D5DD] bg-[#F9FAFB] px-4 text-xs font-medium text-[#101828] transition-colors hover:bg-[#F2F4F7] cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span>Customize Net Animations</span>
                  </button>
                </div>
              </aside>
            </div>
          </div>
        )}

        {activeTab === 'animations' && (
          <AnimationPicker
            selectedAnimations={config.selectedAnimations}
            onToggleAnimation={handleToggleAnimation}
            onMoveAnimation={handleMoveAnimation}
            onApplyPresetReel={handleApplyPresetReel}
            onPreviewScene={handlePreviewScene}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioEditor
            portfolio={portfolio}
            showLiveStats={config.showLiveStats}
            customPromptHost={config.customPromptHost}
            onChangePortfolio={setPortfolio}
            onToggleLiveStats={(value) =>
              setConfig((prev) => ({ ...prev, showLiveStats: value }))
            }
            onChangePromptHost={(host) =>
              setConfig((prev) => ({ ...prev, customPromptHost: host }))
            }
            onResetDefaults={handleResetDefaults}
          />
        )}

        {activeTab === 'files' && (
          <RepoFilesPanel
            portfolio={portfolio}
            config={config}
            onDownloadFile={downloadFile}
            onOpenStage={() => setActiveTab('stage')}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[#667085]">
          <p>
            Terminal Craft · Custom GitHub README &amp; terminal generator for{' '}
            <span className="font-mono text-[#344054]">@{portfolio.githubUsername}</span>
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleDownloadReadme}
              className="hover:text-[#101828] cursor-pointer"
            >
              Download README.md
            </button>
            <button
              type="button"
              onClick={handleDownloadPython}
              className="hover:text-[#101828] cursor-pointer"
            >
              Download generate_custom_profile.py
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
