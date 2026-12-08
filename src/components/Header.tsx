import { Download } from 'lucide-react';

export type WorkspaceTab = 'stage' | 'animations' | 'portfolio' | 'files';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onDownloadReadme: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'files', label: 'GitHub README' },
  { id: 'stage', label: 'Live Stage' },
  { id: 'animations', label: 'Animations' },
  { id: 'portfolio', label: 'Portfolio' },
];

export function Header({ activeTab, onSelectTab, onDownloadReadme }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6">
        <button
          type="button"
          onClick={() => onSelectTab('files')}
          className="font-display text-lg font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Terminal Craft
        </button>

        <nav
          aria-label="Workspace sections"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#101828]'
                    : 'text-[#475467] hover:text-[#101828]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 -bottom-[19px] left-0 h-0.5 bg-[#2563EB]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadReadme}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Download README.md</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile workspace sections"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#F2F4F7] px-6 py-2.5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#2563EB]' : 'text-[#475467]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
