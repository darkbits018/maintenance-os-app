import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  getDailyCompletionStats,
  getHabitStreak,
  isHabitScheduledOnDay,
} from '@/store/selectors';
import { cn, getDayOfWeekIndex, toLocalDateKey } from '@/lib/utils';
import { HabitRow } from '@/components/ui/HabitRow';
import { RadialRing } from '@/components/ui/RadialRing';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function HabitsView() {
  const { habits, habitLogs, resolutions, toggleHabitToday, addHabit } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'today' | 'daily' | 'specific'>('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [daysMask, setDaysMask] = useState(127);
  const [resId, setResId] = useState<string>('');

  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const todayDow = getDayOfWeekIndex(now);
  const stats = getDailyCompletionStats(habits, habitLogs, now);

  const activeHabits = habits.filter((h) => !h.deletedAt);
  const filteredHabits = activeHabits.filter((h) => {
    if (filter === 'today') return isHabitScheduledOnDay(h, todayDow);
    if (filter === 'daily') return h.scheduledDays === 127;
    if (filter === 'specific') return h.scheduledDays !== 127;
    return true;
  });

  const bestStreak = Math.max(0, ...activeHabits.map((h) => getHabitStreak(h, habitLogs, now)));

  const weeklyBars = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const s = getDailyCompletionStats(habits, habitLogs, d);
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3),
      pct: s.pct,
    };
  });

  const heatmapCells = Array.from({ length: 84 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (83 - i));
    const s = getDailyCompletionStats(habits, habitLogs, d);
    return { key: toLocalDateKey(d), pct: s.pct };
  });

  const toggleMaskDay = (idx: number) => {
    const next = daysMask ^ (1 << idx);
    if (next > 0) setDaysMask(next);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addHabit(newTitle, daysMask, resId || null);
    setNewTitle('');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0">
      {/* Top 4-KPI Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <div className="bento-glass hero-glow rounded-[24px] bg-surface-container border border-outline px-4 py-3 flex items-center gap-4">
          <RadialRing pct={stats.pct} subLabel="TODAY" size={76} />
          <div>
            <span className="font-mono text-[10px] text-habit uppercase block">COMPLETION</span>
            <span className="font-title text-[16px] font-bold text-on-surface">
              {stats.completed} of {stats.total} Done
            </span>
          </div>
        </div>
        <div className="bento-glass rounded-[24px] bg-surface-container border border-outline px-5 py-3 flex flex-col justify-center">
          <span className="font-mono text-[10px] text-on-surface-muted uppercase">BEST STREAK</span>
          <span className="font-display text-[38px] leading-none text-on-surface mt-1 tabular-nums">
            {bestStreak}D
          </span>
        </div>
        <div className="bento-glass rounded-[24px] bg-surface-container border border-outline px-5 py-3 flex flex-col justify-center">
          <span className="font-mono text-[10px] text-on-surface-muted uppercase">WEEKLY AVG</span>
          <span className="font-display text-[38px] leading-none text-habit-cyan mt-1 tabular-nums">
            {Math.round(weeklyBars.reduce((a, b) => a + b.pct, 0) / 7)}%
          </span>
        </div>
        <div className="bento-glass rounded-[24px] bg-surface-container border border-outline px-5 py-3 flex flex-col justify-center">
          <span className="font-mono text-[10px] text-on-surface-muted uppercase">ACTIVE HABITS</span>
          <span className="font-display text-[38px] leading-none text-on-surface mt-1 tabular-nums">
            {activeHabits.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* Left: Active Habits */}
        <section className="lg:col-span-7 bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3 min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  ['all', 'All'],
                  ['today', 'Due Today'],
                  ['daily', 'Daily'],
                  ['specific', 'Specific Days'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={cn(
                    'px-3 py-1 rounded-full font-label text-[12px] font-semibold border transition-colors',
                    filter === id
                      ? 'bg-habit-container text-habit border-habit/50'
                      : 'bg-surface-container-highest text-on-surface-variant border-outline',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-habit text-on-habit font-label text-[12px] font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              New Habit
            </button>
          </div>

          <div className="flex flex-col gap-2.5 overflow-y-auto flex-1 min-h-0 pr-1">
            {filteredHabits.map((habit) => {
              const completed = habitLogs.some(
                (l) => !l.deletedAt && l.habitId === habit.id && l.logDate === todayKey && l.completed,
              );
              const weekDots = Array.from({ length: 7 }, (_, i) => {
                const d = new Date(now);
                d.setDate(d.getDate() - (6 - i));
                const k = toLocalDateKey(d);
                return habitLogs.some(
                  (l) => !l.deletedAt && l.habitId === habit.id && l.logDate === k && l.completed,
                );
              });
              const tag = resolutions.find((r) => r.id === habit.resolutionId)?.categoryTag ?? null;
              return (
                <div key={habit.id} className="flex flex-col gap-1 shrink-0">
                  <HabitRow
                    title={habit.title}
                    completed={completed}
                    streak={getHabitStreak(habit, habitLogs, now)}
                    weekDots={weekDots}
                    resolutionTag={tag}
                    onToggle={() => toggleHabitToday(habit.id, todayKey)}
                  />
                  <div className="flex items-center gap-1 px-2">
                    {DAY_LABELS.map((lbl, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          'w-5 h-5 rounded-md font-mono text-[10px] flex items-center justify-center',
                          isHabitScheduledOnDay(habit, idx)
                            ? 'bg-habit-container text-habit'
                            : 'bg-surface-container-highest text-on-surface-muted opacity-50',
                        )}
                      >
                        {lbl}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Heatmap + Weekly % Bar Chart */}
        <section className="lg:col-span-5 flex flex-col gap-3 min-h-0">
          <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3 shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] text-habit uppercase block">
                  2026 IN DAYS
                </span>
                <h2 className="font-title text-[16px] font-bold text-on-surface">
                  Consistency Heatmap
                </h2>
              </div>
              <span className="font-body text-[11px] text-on-surface-muted">
                Last 12 weeks · Brighter = fuller
              </span>
            </div>
            <div className="grid grid-cols-14 gap-1.5 w-fit">
              {heatmapCells.map((cell) => (
                <div
                  key={cell.key}
                  title={`${cell.key}: ${cell.pct}%`}
                  className={cn(
                    'w-4 h-4 rounded-[4px] border border-outline/40',
                    cell.pct === 0 && 'bg-surface-container-highest',
                    cell.pct > 0 && cell.pct < 50 && 'bg-habit/30',
                    cell.pct >= 50 && cell.pct < 90 && 'bg-habit/65',
                    cell.pct >= 90 && 'bg-habit',
                  )}
                />
              ))}
            </div>
          </article>

          <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3 flex-1 min-h-0">
            <div>
              <span className="font-mono text-[10px] text-habit-cyan uppercase block">
                WEEKLY TELEMETRY
              </span>
              <h2 className="font-title text-[16px] font-bold text-on-surface">
                7-Day Completion %
              </h2>
            </div>
            <div className="flex items-end justify-between gap-2.5 flex-1 min-h-[140px]">
              {weeklyBars.map((bar, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <span className="font-mono text-[10px] text-on-surface-muted tabular-nums">
                    {bar.pct}%
                  </span>
                  <div className="w-full flex-1 bg-surface-container-highest rounded-lg flex items-end overflow-hidden">
                    <div
                      className="w-full bg-habit rounded-lg transition-all duration-300"
                      style={{ height: `${Math.max(4, bar.pct)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-on-surface-muted pt-2 border-t border-outline">
              <Check className="w-3.5 h-3.5 text-habit" />
              <span>Day resets at 00:00 in your local timezone.</span>
            </div>
          </article>
        </section>
      </div>

      {/* Add Habit Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowNewModal(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="bento-glass w-full max-w-md rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-on-surface">New Habit</h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="text-on-surface-muted hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., 5km Run, Journal 10m..."
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
            />
            <select
              value={resId}
              onChange={(e) => setResId(e.target.value)}
              className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2 text-[13px] text-on-surface-variant"
            >
              <option value="">Link Resolution (optional)</option>
              {resolutions
                .filter((r) => !r.deletedAt)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    #{r.categoryTag} — {r.title.slice(0, 32)}
                  </option>
                ))}
            </select>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] text-on-surface-muted mr-1">DAYS:</span>
              {DAY_LABELS.map((lbl, idx) => {
                const active = (daysMask & (1 << idx)) !== 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleMaskDay(idx)}
                    className={cn(
                      'w-8 h-8 rounded-lg font-mono text-[11px] font-semibold border transition-colors',
                      active
                        ? 'bg-habit-container text-habit border-habit/50'
                        : 'bg-surface-container-highest text-on-surface-muted border-outline',
                    )}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-habit text-on-habit font-label text-[13px] font-semibold"
            >
              Add Habit
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
