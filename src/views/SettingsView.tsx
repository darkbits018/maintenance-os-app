import { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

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

  const [syncLabel, setSyncLabel] = useState('LOCAL-FIRST SYNC ACTIVE · 4S AGO');
  const [syncBtnText, setSyncBtnText] = useState('Sync Now');

  const triggerSync = () => {
    setSyncLabel('LOCAL-FIRST SYNC ACTIVE · JUST NOW');
    setSyncBtnText('Synced ✓');
    setTimeout(() => setSyncBtnText('Sync Now'), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:h-full min-h-0 overflow-y-auto">
      {/* TOP FULL-WIDTH (12 cols): Dashboard Layout Switcher */}
      <section className="lg:col-span-12 bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3.5 shrink-0">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] text-habit-cyan uppercase block">
              TODAY VIEW ARCHITECTURE
            </span>
            <h1 className="font-title text-[19px] font-bold text-on-surface">
              Dashboard Layout Switcher
            </h1>
          </div>
          <span className="font-mono text-[11px] text-on-surface-muted uppercase">
            SYNCED ACROSS DESKTOP & WEB
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Option A */}
          <button
            type="button"
            onClick={() => setDashboardLayout('option-a')}
            className={cn(
              'text-left rounded-[24px] border p-4 flex flex-col gap-2.5 transition-colors',
              dashboardLayout === 'option-a'
                ? 'bg-habit-container border-habit'
                : 'bg-surface-container-highest border-outline hover:border-outline-variant',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-[15px] font-semibold text-on-surface">
                Option A: Asymmetric Bento
              </span>
              <span
                className={cn(
                  'whitespace-nowrap px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase',
                  dashboardLayout === 'option-a'
                    ? 'bg-habit text-on-habit'
                    : 'bg-surface-container border border-outline text-on-surface-muted',
                )}
              >
                {dashboardLayout === 'option-a' ? 'ACTIVE' : 'SELECT'}
              </span>
            </div>
            <div
              className="h-20 rounded-xl bg-surface-container border border-outline p-2 grid grid-cols-12 gap-1.5"
              aria-hidden="true"
            >
              <div className="col-span-4 rounded-md bg-habit/25 border border-habit/50" />
              <div className="col-span-4 flex flex-col gap-1.5">
                <div className="flex-1 rounded-md bg-surface-container-highest" />
                <div className="flex-1 rounded-md bg-surface-container-highest" />
              </div>
              <div className="col-span-4 flex flex-col gap-1.5">
                <div className="flex-1 rounded-md bg-surface-container-highest" />
                <div className="flex-1 rounded-md bg-surface-container-highest" />
              </div>
            </div>
            <span className="font-body text-[12px] text-on-surface-variant">
              Hero telemetry rail left + dense multi-column bento grid.
            </span>
          </button>

          {/* Option B */}
          <button
            type="button"
            onClick={() => setDashboardLayout('option-b')}
            className={cn(
              'text-left rounded-[24px] border p-4 flex flex-col gap-2.5 transition-colors',
              dashboardLayout === 'option-b'
                ? 'bg-habit-container border-habit'
                : 'bg-surface-container-highest border-outline hover:border-outline-variant',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-[15px] font-semibold text-on-surface">
                Option B: Balanced 2×2
              </span>
              <span
                className={cn(
                  'whitespace-nowrap px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase',
                  dashboardLayout === 'option-b'
                    ? 'bg-habit text-on-habit'
                    : 'bg-surface-container border border-outline text-on-surface-muted',
                )}
              >
                {dashboardLayout === 'option-b' ? 'ACTIVE' : 'SELECT'}
              </span>
            </div>
            <div
              className="h-20 rounded-xl bg-surface-container border border-outline p-2 flex flex-col gap-1.5"
              aria-hidden="true"
            >
              <div className="h-4 rounded-md bg-habit/25 border border-habit/40" />
              <div className="flex-1 grid grid-cols-2 gap-1.5">
                <div className="rounded-md bg-surface-container-highest" />
                <div className="rounded-md bg-surface-container-highest" />
              </div>
            </div>
            <span className="font-body text-[12px] text-on-surface-variant">
              Full-width telemetry strip + equal-weight 2×2 pillar cards.
            </span>
          </button>

          {/* Option C */}
          <button
            type="button"
            onClick={() => setDashboardLayout('option-c')}
            className={cn(
              'text-left rounded-[24px] border p-4 flex flex-col gap-2.5 transition-colors',
              dashboardLayout === 'option-c'
                ? 'bg-habit-container border-habit'
                : 'bg-surface-container-highest border-outline hover:border-outline-variant',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-title text-[15px] font-semibold text-on-surface">
                Option C: Command HUD
              </span>
              <span
                className={cn(
                  'whitespace-nowrap px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase',
                  dashboardLayout === 'option-c'
                    ? 'bg-habit text-on-habit'
                    : 'bg-surface-container border border-outline text-on-surface-muted',
                )}
              >
                {dashboardLayout === 'option-c' ? 'ACTIVE' : 'SELECT'}
              </span>
            </div>
            <div
              className="h-20 rounded-xl bg-surface-container border border-outline p-2 grid grid-cols-12 gap-1.5"
              aria-hidden="true"
            >
              <div className="col-span-5 rounded-md bg-habit/25 border border-habit/40" />
              <div className="col-span-7 flex flex-col gap-1.5">
                <div className="h-7 rounded-md bg-surface-container-highest" />
                <div className="flex-1 rounded-md bg-surface-container-highest" />
              </div>
            </div>
            <span className="font-body text-[12px] text-on-surface-variant">
              Left focus & action rail + right live bento & year heatmap.
            </span>
          </button>
        </div>
      </section>

      {/* BOTTOM LEFT (7 cols): Sync & Connected Devices */}
      <section className="lg:col-span-7 bento-glass hero-glow rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3">
        <header className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-habit" />
              <span className="font-mono text-[10px] text-habit uppercase">{syncLabel}</span>
            </div>
            <h2 className="font-title text-[19px] font-bold text-on-surface mt-1">
              Sync & Connected Devices
            </h2>
          </div>

          <button
            type="button"
            onClick={triggerSync}
            className="whitespace-nowrap px-4 py-2 rounded-full bg-habit text-on-habit font-label text-[12px] font-semibold hover:opacity-90 active:scale-95 transition-transform"
          >
            {syncBtnText}
          </button>
        </header>

        <div className="flex flex-col gap-2.5">
          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-habit-container text-habit shrink-0">
                <Monitor className="w-4 h-4" />
              </span>
              <div>
                <span className="font-title text-[15px] font-semibold text-on-surface block">
                  Windows Desktop — Tauri
                </span>
                <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                  THIS DEVICE · {userEmail} · SQLITE LOCAL
                </span>
              </div>
            </div>
            <span className="whitespace-nowrap px-2.5 py-1 rounded-full bg-habit-container text-habit font-mono text-[10px] uppercase">
              ONLINE
            </span>
          </div>

          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface-container border border-outline text-habit-cyan shrink-0">
                <Smartphone className="w-4 h-4" />
              </span>
              <div>
                <span className="font-title text-[15px] font-semibold text-on-surface block">
                  Android Companion + Nova Widgets
                </span>
                <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                  UPI AUTO-CAPTURE · WIDGET SYNC
                </span>
              </div>
            </div>
            <span className="whitespace-nowrap px-2.5 py-1 rounded-full bg-surface-container border border-outline text-habit-cyan font-mono text-[10px] uppercase">
              CONNECTED
            </span>
          </div>
        </div>

        <footer className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-on-surface-muted uppercase">
              MIDNIGHT RESET:
            </span>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="rounded-lg bg-surface-container-highest border border-outline px-2.5 py-1 font-mono text-[11px] text-on-surface"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (00:00)</option>
              <option value="America/New_York">America/New_York (00:00)</option>
              <option value="Europe/London">Europe/London (00:00)</option>
              <option value="UTC">UTC (00:00)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="font-mono text-[10px] text-on-surface-variant hover:text-error uppercase"
          >
            Sign Out (Preview Auth) →
          </button>
        </footer>
      </section>

      {/* BOTTOM RIGHT (5 cols): Reminders & System */}
      <section className="lg:col-span-5 bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3">
        <header>
          <span className="font-mono text-[10px] text-review uppercase block">
            AUTOMATIONS & TRAY
          </span>
          <h2 className="font-title text-[19px] font-bold text-on-surface">
            Reminders & System
          </h2>
        </header>

        <div className="flex flex-col gap-2.5">
          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="font-title text-[15px] font-semibold text-on-surface block">
                Friday Weekly Review
              </span>
              <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                GENTLE RITUAL PROMPT
              </span>
            </div>
            <input
              type="time"
              value={fridayReviewTime}
              onChange={(e) => setFridayReviewTime(e.target.value)}
              className="rounded-full bg-review-container text-on-review-container px-3 py-1 font-mono text-[11px] uppercase border-0"
            />
          </div>

          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="font-title text-[15px] font-semibold text-on-surface block">
                25th Savings Nudge
              </span>
              <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                WARN ON UNFUNDED GOALS
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={savingsReminderEnabled}
              onClick={() => setSavingsReminderEnabled(!savingsReminderEnabled)}
              className={cn(
                'w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0',
                savingsReminderEnabled
                  ? 'bg-savings justify-end'
                  : 'bg-surface-container border border-outline justify-start',
              )}
            >
              <span
                className={cn(
                  'w-5 h-5 rounded-full',
                  savingsReminderEnabled ? 'bg-on-savings' : 'bg-on-surface-muted',
                )}
              />
            </button>
          </div>

          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="font-title text-[15px] font-semibold text-on-surface block">
                Desktop Tray Hotkey
              </span>
              <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                SUMMON QUICK-HUD OVERLAY
              </span>
            </div>
            <kbd className="whitespace-nowrap px-3 py-1 rounded-lg bg-surface-container border border-outline-variant text-on-surface font-mono text-[12px]">
              Alt + Space
            </kbd>
          </div>
        </div>

        <footer className="pt-3 border-t border-outline flex items-center justify-between">
          <span className="font-body text-[12px] text-on-surface-muted">
            Background tray service ready
          </span>
          <span className="font-mono text-[10px] text-habit uppercase">AUTO-START ON</span>
        </footer>
      </section>
    </div>
  );
}
