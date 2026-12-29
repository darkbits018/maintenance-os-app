import { LayoutGrid, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { DashboardLayout } from '@/types/models';
import { cn } from '@/lib/utils';

const LAYOUT_OPTIONS: { id: DashboardLayout; name: string; desc: string }[] = [
  { id: 'option-a', name: 'Option A: Asymmetric Bento', desc: 'Hero-left telemetry + 3-column bento' },
  { id: 'option-b', name: 'Option B: Balanced 2×2', desc: 'Top telemetry strip + 4 equal cards' },
  { id: 'option-c', name: 'Option C: Command HUD', desc: 'Left focus rail + right bento widgets' },
];

export function SettingsView() {
  const {
    dashboardLayout,
    setDashboardLayout,
    timezone,
    setTimezone,
    fridayReviewTime,
    setFridayReviewTime,
    savingsReminderEnabled,
    setSavingsReminderEnabled,
    userEmail,
    signOut,
  } = useAppStore();

  return (
    <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
      {/* Dashboard Layout Switcher */}
      <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <LayoutGrid className="w-5 h-5 text-habit" />
          <div>
            <span className="font-mono text-[11px] text-habit uppercase block">
              CUSTOMIZATION
            </span>
            <h2 className="font-title text-[19px] font-bold text-on-surface">
              Today Dashboard Layout
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {LAYOUT_OPTIONS.map((opt) => {
            const active = dashboardLayout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDashboardLayout(opt.id)}
                className={cn(
                  'rounded-2xl bg-surface-container-highest border p-4 text-left flex flex-col gap-1 transition-colors',
                  active ? 'border-habit' : 'border-outline hover:border-outline-variant',
                )}
              >
                <span className="font-title text-[15px] font-semibold text-on-surface">
                  {opt.name}
                </span>
                <span className="font-body text-[12px] text-on-surface-muted">{opt.desc}</span>
                {active && (
                  <span className="mt-2 self-start px-2.5 py-0.5 rounded-full bg-habit-container text-habit font-mono text-[10px] uppercase">
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </article>

      {/* Sync & Reminders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[11px] text-habit-cyan uppercase block">
                LOCAL-FIRST SYNC
              </span>
              <h2 className="font-title text-[18px] font-bold text-on-surface">
                Account & Devices
              </h2>
            </div>
            <RefreshCw className="w-4 h-4 text-habit" />
          </div>
          <div className="flex flex-col gap-2 text-[13px] text-on-surface-variant">
            <div>Signed in as: <span className="font-mono text-on-surface">{userEmail}</span></div>
            <div>Timezone (Midnight Reset): <span className="font-mono text-on-surface">{timezone}</span></div>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1 rounded-xl bg-surface-container-highest border border-outline px-3 py-2 text-[13px] text-on-surface"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="self-start px-4 py-2 rounded-full bg-surface-container-highest border border-outline hover:border-error text-[12px] font-label font-semibold text-on-surface-variant"
          >
            Sign Out (Preview Auth)
          </button>
        </article>

        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-4">
          <div>
            <span className="font-mono text-[11px] text-review uppercase block">
              NOTIFICATIONS & SYSTEM
            </span>
            <h2 className="font-title text-[18px] font-bold text-on-surface">
              Reminders & Tauri HUD
            </h2>
          </div>
          <label className="flex items-center justify-between gap-2 text-[13px] text-on-surface-variant">
            <span>Friday Weekly Review Time</span>
            <input
              type="time"
              value={fridayReviewTime}
              onChange={(e) => setFridayReviewTime(e.target.value)}
              className="rounded-xl bg-surface-container-highest border border-outline px-3 py-1.5 font-mono text-[12px] text-on-surface"
            />
          </label>
          <label className="flex items-center justify-between gap-2 text-[13px] text-on-surface-variant cursor-pointer">
            <span>25th-of-month Savings Reminder</span>
            <input
              type="checkbox"
              checked={savingsReminderEnabled}
              onChange={(e) => setSavingsReminderEnabled(e.target.checked)}
              className="w-4 h-4 accent-savings"
            />
          </label>
          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3 font-mono text-[11px] text-on-surface-muted">
            Tauri Desktop Tray Hotkey: <span className="text-on-surface">Alt + Space</span>
          </div>
        </article>
      </div>
    </div>
  );
}
