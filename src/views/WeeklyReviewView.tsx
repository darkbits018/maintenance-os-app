import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getDailyCompletionStats, getGoalSavedAmount } from '@/store/selectors';
import { cn, formatINR, getWeekStartDate } from '@/lib/utils';

export function WeeklyReviewView() {
  const {
    habits,
    habitLogs,
    savingsGoals,
    transactions,
    currentWeekShoppingList,
    setShoppingItemStatus,
    setActiveTab,
  } = useAppStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [completed, setCompleted] = useState(false);

  const now = new Date();
  const weekStart = getWeekStartDate(now);
  const todayStats = getDailyCompletionStats(habits, habitLogs, now);

  return (
    <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
      {/* 3-Step Segmented Header */}
      <div className="bento-glass review-glow rounded-[28px] bg-surface-container border border-review/50 p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-review-container text-on-review-container">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <span className="font-mono text-[11px] text-review uppercase block">
                FRIDAY EVENING RITUAL
              </span>
              <h1 className="font-title text-[22px] font-bold text-on-surface">
                Weekly Review
              </h1>
            </div>
          </div>
          <span className="font-mono text-[12px] text-on-surface-muted uppercase">
            STEP {step} OF 3
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              [1, '1. Habits & Savings'],
              [2, '2. Plan Meals'],
              [3, '3. Shopping List'],
            ] as const
          ).map(([idx, label]) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              className={cn(
                'rounded-xl py-2.5 px-3 font-mono text-[12px] uppercase border transition-colors',
                step === idx
                  ? 'bg-review text-on-review border-review font-semibold'
                  : step > idx
                    ? 'bg-review-container text-on-review-container border-review/40'
                    : 'bg-surface-container-highest text-on-surface-muted border-outline',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-5">
          <h2 className="font-title text-[19px] font-bold text-on-surface">
            Step 1: Habits & Financial Check-In
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-surface-container-highest border border-outline p-4">
              <span className="font-mono text-[11px] text-habit uppercase block">
                TODAY’S HABITS
              </span>
              <span className="font-display text-[44px] leading-none text-on-surface mt-1 block">
                {todayStats.pct}%
              </span>
              <span className="font-body text-[13px] text-on-surface-muted">
                {todayStats.completed} of {todayStats.total} completed today
              </span>
            </div>
            <div className="rounded-2xl bg-surface-container-highest border border-outline p-4 flex flex-col gap-2">
              <span className="font-mono text-[11px] text-savings uppercase block">
                TOP SAVINGS GOALS
              </span>
              {savingsGoals
                .filter((g) => !g.deletedAt)
                .slice(0, 3)
                .map((g) => (
                  <div key={g.id} className="flex items-center justify-between text-[13px]">
                    <span className="text-on-surface">{g.name}</span>
                    <span className="font-mono text-savings">
                      {formatINR(getGoalSavedAmount(g.id, transactions))}
                    </span>
                  </div>
                ))}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-5 py-2.5 rounded-full bg-review text-on-review font-label text-[13px] font-semibold hover:bg-review-ember"
            >
              Next: Plan Next Week’s Meals →
            </button>
          </div>
        </article>
      )}

      {step === 2 && (
        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-[19px] font-bold text-on-surface">
              Step 2: Confirm Next Week’s Meal Plan
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('meals')}
              className="font-mono text-[12px] text-meal hover:underline uppercase"
            >
              Open Full Meal Planner →
            </button>
          </div>
          <p className="font-body text-[14px] text-on-surface-variant">
            Your weekly meal slots are synced and will automatically aggregate into your weekend
            shopping list in Step 3.
          </p>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 rounded-full bg-surface-container-highest border border-outline font-label text-[13px]"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-5 py-2.5 rounded-full bg-review text-on-review font-label text-[13px] font-semibold hover:bg-review-ember"
            >
              Next: Weekend Shopping List →
            </button>
          </div>
        </article>
      )}

      {step === 3 && (
        <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-[19px] font-bold text-on-surface">
              Step 3: Weekend Shopping List Ready
            </h2>
            <span className="font-mono text-[12px] text-meal-tangerine uppercase">
              {currentWeekShoppingList.length} COMBINED ITEMS
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {currentWeekShoppingList.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setShoppingItemStatus(
                    weekStart,
                    item.ingredientName,
                    item.unit,
                    item.status === 'have_at_home' ? 'needed' : 'have_at_home',
                  )
                }
                className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex items-center justify-between text-left"
              >
                <span className="font-body text-[14px] text-on-surface capitalize">
                  {item.ingredientName} ({item.totalQuantity} {item.unit})
                </span>
                <span className="font-mono text-[10px] uppercase text-on-surface-muted">
                  {item.status === 'have_at_home' ? 'HAVE ✓' : 'NEED'}
                </span>
              </button>
            ))}
          </div>
          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 rounded-full bg-surface-container-highest border border-outline font-label text-[13px]"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setCompleted(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-review text-on-review font-label text-[13px] font-semibold hover:bg-review-ember"
            >
              <Check className="w-4 h-4" />
              {completed ? 'Weekly Review Completed ✓' : 'Complete Review & Sync'}
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
