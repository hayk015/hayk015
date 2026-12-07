import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { SOURCE_REPO_SHORT, SOURCE_REPO_URL } from '../data/presets';
import {
  generateCustomPythonScript,
  generateGitHubWorkflowYaml,
  generateReadmeEmbedSnippet,
} from '../engine/repoGenerator';
import type { PortfolioData, StudioConfig } from '../types/studio';

interface RepoFilesPanelProps {
  portfolio: PortfolioData;
  config: StudioConfig;
  onDownloadFile: (filename: string, content: string, mimeType: string) => void;
}

type FileTabId = 'python' | 'workflow' | 'readme';

export function RepoFilesPanel({
  portfolio,
  config,
  onDownloadFile,
}: RepoFilesPanelProps) {
  const [activeFile, setActiveFile] = useState<FileTabId>('python');
  const [copiedId, setCopiedId] = useState<FileTabId | null>(null);

  const files = useMemo(
    () => ({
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
      readme: {
        id: 'readme' as const,
        filename: 'README_EMBED.md',
        path: 'README_EMBED.md',
        mime: 'text/markdown',
        summary:
          'Markdown embed block and 6-step checklist to wire your fork to your GitHub Profile README.',
        content: generateReadmeEmbedSnippet(portfolio, config),
      },
    }),
    [portfolio, config]
  );

  const current = files[activeFile];
  const lines = current.content.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopiedId(current.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback via download if restricted in iframe
      onDownloadFile(current.filename, current.content, current.mime);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-[#101828]">
            Custom Files for {SOURCE_REPO_SHORT}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[#475467]">
            Generated directly for your fork of{' '}
            <a
              href={SOURCE_REPO_URL.replace(/\.git$/, '')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#2563EB] hover:underline"
            >
              <span>{SOURCE_REPO_URL}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            . Every scene and portfolio field is baked into valid Python and
            GitHub Actions YAML.
          </p>
        </div>

        {/* File Switcher Tabs */}
        <div className="flex items-center gap-1 rounded-lg bg-[#EAECF0] p-1 self-start md:self-auto">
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

      {/* Code Viewer Container */}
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

          <div className="flex items-center gap-2 shrink-0">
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
                  <span>Copy Code</span>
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
              <span>Download</span>
            </button>
          </div>
        </div>

        <div className="max-h-[540px] overflow-auto p-5">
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
      </div>

      {/* 3-column fork setup checklist */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            01. Fork &amp; Add Script
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Fork <span className="font-mono text-[#101828]">dbuzatto/gif-terminal</span>,
            then place <span className="font-mono text-[#101828]">generate_custom_profile.py</span>{' '}
            at the repository root alongside{' '}
            <span className="font-mono text-[#101828]">.github/workflows/generate-custom.yml</span>.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            02. Configure Secrets
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            In GitHub Settings → Secrets and variables → Actions, add{' '}
            <span className="font-mono text-[#101828]">GH_TOKEN</span> (read:user)
            and set variable{' '}
            <span className="font-mono text-[#101828]">THEME={config.theme}</span>.
          </p>
        </div>

        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-1.5">
          <h3 className="text-sm font-semibold text-[#101828]">
            03. Run &amp; Embed
          </h3>
          <p className="text-xs leading-relaxed text-[#475467]">
            Trigger the workflow once from the Actions tab (it refreshes daily
            thereafter), or export <span className="font-mono text-[#101828]">output.gif</span>{' '}
            directly from Live Stage and embed it in your profile README.
          </p>
        </div>
      </div>
    </section>
  );
}
