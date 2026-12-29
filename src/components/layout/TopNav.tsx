import { Command, LayoutGrid, Settings } from 'lucide-react';
import { NavTab } from '@/types/models';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const TABS: { id: NavTab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'habits', label: 'Habits' },
  { id: 'savings', label: 'Savings' },
  { id: 'meals', label: 'Meals' },
  { id: 'resolutions', label: 'Resolutions' },
  { id: 'review', label: 'Review' },
  { id: 'ai', label: 'AI' },
];

export function TopNav({ onOpenHud }: { onOpenHud: () => void }) {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-surface-container-high border border-outline text-habit">
          <LayoutGrid className="w-4 h-4" />
        </span>
        <span className="font-title text-[16px] font-semibold text-on-surface tracking-tight">
          Maintenance OS
        </span>
      </div>

      <nav aria-label="Primary sections" className="order-3 lg:order-2 w-full lg:w-auto overflow-x-auto">
        <div
          role="tablist"
          aria-label="Maintenance OS views"
          className="inline-flex items-center gap-1 p-1.5 rounded-full bg-surface-container-high border border-outline"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'px-4 py-1.5 rounded-full font-label text-[13px] font-semibold transition-colors duration-100 whitespace-nowrap',
                  active
                    ? 'bg-on-surface text-surface'
                    : 'text-on-surface-variant hover:text-on-surface',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="flex items-center gap-2 order-2 lg:order-3">
        <button
          type="button"
          onClick={onOpenHud}
          title="Open Quick-HUD (Alt+Space)"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container border border-outline hover:border-habit/60 font-mono text-[11px] text-on-surface-variant uppercase transition-colors"
        >
          <Command className="w-3.5 h-3.5 text-habit" />
          <span className="hidden sm:inline">HUD</span>
        </button>

        <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container border border-outline">
          <span className="w-2 h-2 rounded-full bg-habit" />
          <span className="font-mono text-[11px] text-on-surface-variant uppercase">
            Local-First
          </span>
        </div>

        <button
          type="button"
          aria-label="Settings"
          onClick={() => setActiveTab('settings')}
          className={cn(
            'inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors',
            activeTab === 'settings'
              ? 'bg-on-surface text-surface border-on-surface'
              : 'bg-surface-container border-outline text-on-surface-variant hover:text-on-surface',
          )}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
