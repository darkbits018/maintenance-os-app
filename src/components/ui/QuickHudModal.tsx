import { useEffect, useState } from 'react';
import { Check, PiggyBank, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getDailyCompletionStats, getScheduledHabitsForDate } from '@/store/selectors';
import { toLocalDateKey } from '@/lib/utils';

export function QuickHudModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { habits, habitLogs, savingsGoals, toggleHabitToday, addSavingsDeposit } = useAppStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const stats = getDailyCompletionStats(habits, habitLogs, now);
  const scheduled = getScheduledHabitsForDate(habits, now).filter((h) =>
    h.title.toLowerCase().includes(query.toLowerCase()),
  );
  const firstGoal = savingsGoals.find((g) => !g.deletedAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Maintenance OS Quick-HUD"
        onClick={(e) => e.stopPropagation()}
        className="bento-glass hero-glow w-full max-w-lg rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-habit uppercase">
            QUICK-HUD · {stats.pct}% TODAY
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close HUD"
            className="text-on-surface-muted hover:text-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter today's habits or quick actions..."
          className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-habit"
        />

        <div className="flex flex-col gap-2">
          {scheduled.map((h) => {
            const done = habitLogs.some(
              (l) => !l.deletedAt && l.habitId === h.id && l.logDate === todayKey && l.completed,
            );
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => toggleHabitToday(h.id, todayKey)}
                className="rounded-xl bg-surface-container-highest border border-outline hover:border-habit px-3.5 py-2.5 flex items-center justify-between text-left"
              >
                <span className="font-title text-[14px] text-on-surface">{h.title}</span>
                <span className="font-mono text-[11px] text-habit">
                  {done ? <Check className="w-4 h-4" /> : 'TICK'}
                </span>
              </button>
            );
          })}
        </div>

        {firstGoal && (
          <div className="pt-2 border-t border-outline flex items-center justify-between">
            <div className="flex items-center gap-2 text-[13px] text-on-surface-variant">
              <PiggyBank className="w-4 h-4 text-savings" />
              <span>Quick Save → {firstGoal.name}</span>
            </div>
            <button
              type="button"
              onClick={() => addSavingsDeposit(firstGoal.id, 1000, 'Quick-HUD deposit')}
              className="px-3 py-1 rounded-full bg-savings-container text-on-savings-container font-mono text-[11px]"
            >
              + ₹1,000
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
