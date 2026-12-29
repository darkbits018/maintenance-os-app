import { useState } from 'react';
import { Activity, BarChart3, Check, Plus, X, Zap } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  getDailyCompletionStats,
  getHabitStreak,
  isHabitScheduledOnDay,
} from '@/store/selectors';
import { cn, getDayOfWeekIndex, getDayOfYear, toLocalDateKey } from '@/lib/utils';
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
  const dayOfYear = getDayOfYear(now);
  const stats = getDailyCompletionStats(habits, habitLogs, now);

  const activeHabits = habits.filter((h) => !h.deletedAt);
  const filteredHabits = activeHabits.filter((h) => {
    if (filter === 'today') return isHabitScheduledOnDay(h, todayDow);
    if (filter === 'daily') return h.scheduledDays === 127;
    if (filter === 'specific') return h.scheduledDays !== 127;
    return true;
  });

  const bestHabit = activeHabits.reduce<{ title: string; streak: number }>(
    (best, h) => {
      const s = getHabitStreak(h, habitLogs, now);
      return s > best.streak ? { title: h.title, streak: s } : best;
    },
    { title: activeHabits[0]?.title ?? '—', streak: 0 },
  );

  const weeklyBars = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const s = getDailyCompletionStats(habits, habitLogs, d);
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1).toUpperCase(),
      pct: s.pct,
      isToday: i === 6,
    };
  });

  const weeklyAvg = Math.round(weeklyBars.reduce((a, b) => a + b.pct, 0) / 7);

  // 30-day per-habit consistency
  const perHabitStats = activeHabits.slice(0, 5).map((h) => {
    let scheduled = 0;
    let done = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      if (isHabitScheduledOnDay(h, getDayOfWeekIndex(d))) {
        scheduled++;
        const k = toLocalDateKey(d);
        if (habitLogs.some((l) => !l.deletedAt && l.habitId === h.id && l.logDate === k && l.completed)) {
          done++;
        }
      }
    }
    const pct = scheduled > 0 ? Math.round((done / scheduled) * 100) : 0;
    return { id: h.id, title: h.title, pct };
  });

  // 364-day (52 weeks x 7 rows) full-year matrix
  const yearCells = Array.from({ length: 364 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (363 - i));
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
      {/* Top Telemetry Strip (4 compact bento KPIs) */}
      <section
        aria-label="Habit Telemetry"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0"
      >
        <article className="bento-glass habit-glow rounded-[28px] bg-surface-container border border-outline px-5 py-3.5 flex items-center gap-4">
          <RadialRing pct={stats.pct} subLabel="" size={64} />
          <div className="flex flex-col">
            <span className="font-mono text-[10px] text-habit uppercase">TODAY COMPLETION</span>
            <span className="font-title text-[15px] font-semibold text-on-surface tabular-nums">
              {stats.completed} of {stats.total} Due Today
            </span>
            <span className="font-body text-[11px] text-on-surface-muted">Reset 00:00 local</span>
          </div>
        </article>

        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] text-on-surface-muted uppercase">
              CURRENT BEST STREAK
            </span>
            <span className="font-display text-[38px] leading-none text-on-surface tabular-nums mt-0.5">
              {bestHabit.streak}D
            </span>
            <span className="font-body text-[11px] text-habit truncate max-w-[160px]">
              {bestHabit.title}
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-habit-container text-habit shrink-0">
            <Zap className="w-4 h-4" />
          </span>
        </article>

        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] text-on-surface-muted uppercase">
              ACTIVE HABITS
            </span>
            <span className="font-display text-[38px] leading-none text-habit-cyan tabular-nums mt-0.5">
              {activeHabits.length}
            </span>
            <span className="font-body text-[11px] text-on-surface-muted">
              {activeHabits.filter((h) => h.scheduledDays === 127).length} daily ·{' '}
              {activeHabits.filter((h) => h.scheduledDays !== 127).length} custom
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface-container-highest border border-outline text-habit-cyan shrink-0">
            <Activity className="w-4 h-4" />
          </span>
        </article>

        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] text-on-surface-muted uppercase">
              WEEKLY AVERAGE
            </span>
            <span className="font-display text-[38px] leading-none text-on-surface tabular-nums mt-0.5">
              {weeklyAvg}%
            </span>
            <span className="font-body text-[11px] text-on-surface-muted">Last 7 days</span>
          </div>
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface-container-highest border border-outline text-habit shrink-0">
            <BarChart3 className="w-4 h-4" />
          </span>
        </article>
      </section>

      {/* Main 12-Column Bento Grid (6 cols left / 6 cols right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* LEFT (6 cols): Scheduled Habits & Streaks */}
        <section className="lg:col-span-6 bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3 min-h-0">
          <header className="flex flex-col gap-2.5 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] text-habit uppercase block">
                  ACTIVE HABITS
                </span>
                <h1 className="font-title text-[19px] font-bold text-on-surface">
                  Scheduled Habits & Streaks
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-habit text-on-habit font-label text-[12px] font-semibold hover:bg-habit-cyan active:scale-95 transition-transform shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                New Habit
              </button>
            </div>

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
                      : 'bg-surface-container-highest text-on-surface-variant border-outline hover:text-on-surface',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </header>

          <div className="flex flex-col gap-2.5 overflow-y-auto flex-1 min-h-0">
            {filteredHabits.map((habit) => {
              const completed = habitLogs.some(
                (l) => !l.deletedAt && l.habitId === habit.id && l.logDate === todayKey && l.completed,
              );
              const streak = getHabitStreak(habit, habitLogs, now);
              const tag = resolutions.find((r) => r.id === habit.resolutionId)?.categoryTag ?? null;
              const weekDots = Array.from({ length: 7 }, (_, i) => {
                const d = new Date(now);
                d.setDate(d.getDate() - (6 - i));
                const k = toLocalDateKey(d);
                return habitLogs.some(
                  (l) => !l.deletedAt && l.habitId === habit.id && l.logDate === k && l.completed,
                );
              });

              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => toggleHabitToday(habit.id, todayKey)}
                  className={cn(
                    'w-full rounded-2xl bg-surface-container-highest border px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors shrink-0 active:scale-[0.99]',
                    completed ? 'border-habit/40' : 'border-outline hover:border-habit/60',
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center shrink-0',
                        completed ? 'bg-habit text-on-habit' : 'border-2 border-outline-variant',
                      )}
                    >
                      {completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-title text-[15px] font-semibold text-on-surface truncate">
                          {habit.title}
                        </span>
                        {tag && (
                          <span className="px-2 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px] shrink-0">
                            #{tag}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {DAY_LABELS.map((lbl, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              'w-4 h-4 rounded-[4px] font-mono text-[9px] flex items-center justify-center',
                              isHabitScheduledOnDay(habit, idx)
                                ? 'bg-habit-container text-habit'
                                : 'bg-surface-container text-on-surface-muted',
                            )}
                          >
                            {lbl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="flex items-center gap-1">
                      {weekDots.map((dot, idx) => (
                        <span
                          key={idx}
                          className={cn(
                            'w-1.5 h-1.5 rounded-full',
                            dot
                              ? idx === 6
                                ? 'bg-habit-cyan'
                                : 'bg-habit'
                              : 'bg-outline-variant',
                          )}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[12px] text-habit tabular-nums w-8 text-right">
                      {streak}d
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* RIGHT (6 cols): 2026 in Days Full-Year Matrix + Bottom 2-Card Split */}
        <section className="lg:col-span-6 flex flex-col gap-3 min-h-0">
          {/* 2026 in Days Matrix */}
          <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-2 shrink-0">
            <header className="flex items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] text-habit uppercase block">
                  FULL-YEAR MATRIX
                </span>
                <h2 className="font-title text-[18px] font-bold text-on-surface">2026 in Days</h2>
              </div>
              <span className="font-mono text-[12px] text-habit uppercase tabular-nums">
                {dayOfYear} / 365 DAYS
              </span>
            </header>

            <p className="font-body text-[12px] text-on-surface-muted">
              Each square is a day. Brighter means a fuller day.
            </p>

            <div
              className="grid grid-flow-col grid-rows-7 gap-1 py-1 overflow-x-auto"
              aria-label="2026 calendar heatmap"
            >
              {yearCells.map((cell) => (
                <span
                  key={cell.key}
                  title={`${cell.key}: ${cell.pct}%`}
                  className={cn(
                    'w-2.5 h-2.5 rounded-[2px]',
                    cell.pct === 0 && 'bg-surface-container-highest',
                    cell.pct > 0 && cell.pct < 50 && 'bg-habit-container',
                    cell.pct >= 50 && cell.pct < 90 && 'bg-habit/60',
                    cell.pct >= 90 && 'bg-habit',
                  )}
                />
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-outline">
              <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                PAST 52 WEEKS
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-on-surface-muted uppercase">LESS</span>
                <span className="w-2.5 h-2.5 rounded-[2px] bg-surface-container-highest" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-habit-container" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-habit/60" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-habit" />
                <span className="w-2.5 h-2.5 rounded-[2px] bg-habit-cyan" />
                <span className="font-mono text-[10px] text-on-surface-muted uppercase">MORE</span>
              </div>
            </div>
          </article>

          {/* Bottom 2-Card Split: Weekly Completion % + Per-Habit Consistency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-h-0">
            <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3 min-h-0">
              <header className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] text-habit-cyan uppercase block">
                    LAST 7 DAYS
                  </span>
                  <h2 className="font-title text-[16px] font-bold text-on-surface">
                    Weekly Completion %
                  </h2>
                </div>
                <span className="font-mono text-[12px] text-habit-cyan tabular-nums">
                  {weeklyAvg}%
                </span>
              </header>

              <div className="grid grid-cols-7 gap-2 items-end flex-1 min-h-[110px] pt-2">
                {weeklyBars.map((bar, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <div className="w-full flex-1 flex items-end bg-surface-container-highest rounded-sm overflow-hidden">
                      <div
                        className={cn(
                          'w-full rounded-sm transition-all duration-300',
                          bar.isToday ? 'bg-habit-cyan' : 'bg-habit',
                        )}
                        style={{ height: `${Math.max(6, bar.pct)}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        'font-mono text-[10px]',
                        bar.isToday ? 'text-habit-cyan' : 'text-on-surface-muted',
                      )}
                    >
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </article>

            <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3 min-h-0">
              <header>
                <span className="font-mono text-[10px] text-habit uppercase block">
                  30-DAY BREAKDOWN
                </span>
                <h2 className="font-title text-[16px] font-bold text-on-surface">
                  Per-Habit Consistency
                </h2>
              </header>

              <div className="flex flex-col gap-2.5 overflow-y-auto">
                {perHabitStats.map((item) => (
                  <div key={item.id} className="flex flex-col gap-1">
                    <div className="flex justify-between text-[12px]">
                      <span className="text-on-surface truncate">{item.title}</span>
                      <span className="font-mono text-[11px] text-habit tabular-nums">
                        {item.pct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className="h-full rounded-full bg-habit"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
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
              <h2 className="font-title text-[18px] font-bold text-on-surface">
                New Scheduled Habit
              </h2>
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
              placeholder="e.g., Evening Walk 30m"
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
              Save Habit
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
