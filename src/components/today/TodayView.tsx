import { Check, PiggyBank, ShoppingBag, Sparkles, Star, Utensils } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  computeDailyMacros,
  getDailyCompletionStats,
  getGoalSavedAmount,
  getHabitStreak,
  getScheduledHabitsForDate,
  hasSavedThisMonth,
} from '@/store/selectors';
import {
  formatINR,
  getDayOfWeekIndex,
  getDayOfYear,
  getWeekStartDate,
  toLocalDateKey,
} from '@/lib/utils';
import { RadialRing } from '@/components/ui/RadialRing';
import { HabitRow } from '@/components/ui/HabitRow';

export function TodayView() {
  const {
    dashboardLayout,
    habits,
    habitLogs,
    resolutions,
    savingsGoals,
    transactions,
    meals,
    mealPlanEntries,
    currentWeekShoppingList,
    macroTargets,
    toggleHabitToday,
    addSavingsDeposit,
    setActiveTab,
  } = useAppStore();

  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const dayOfYear = getDayOfYear(now);
  const yearPct = Math.min(100, Math.round((dayOfYear / 365) * 100));
  const stats = getDailyCompletionStats(habits, habitLogs, now);
  const scheduledHabits = getScheduledHabitsForDate(habits, now);

  const dateLabel = now
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    .toUpperCase();
  const weekdayLabel = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  const weekStart = getWeekStartDate(now);
  const dow = getDayOfWeekIndex(now);
  const mealMap = new Map(meals.map((m) => [m.id, m]));
  const todayMeals = mealPlanEntries.filter(
    (e) => !e.deletedAt && e.weekStartDate === weekStart && e.dayOfWeek === dow,
  );
  const todayMacros = computeDailyMacros(mealPlanEntries, meals, weekStart, dow);
  const activeGoals = savingsGoals.filter((g) => !g.deletedAt).slice(0, 2);
  const activeResolutions = resolutions.filter((r) => !r.deletedAt).slice(0, 3);
  const unboughtCount = currentWeekShoppingList.filter((i) => i.status === 'needed').length;

  const isHabitDone = (habitId: string) =>
    habitLogs.some((l) => !l.deletedAt && l.habitId === habitId && l.logDate === todayKey && l.completed);

  const getWeekDots = (habitId: string) => {
    const dots: boolean[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const k = toLocalDateKey(d);
      dots.push(habitLogs.some((l) => !l.deletedAt && l.habitId === habitId && l.logDate === k && l.completed));
    }
    return dots;
  };

  const resTag = (resId: string | null) =>
    resolutions.find((r) => r.id === resId)?.categoryTag ?? null;

  const HeroCard = (
    <article className="bento-glass hero-glow rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3 flex-1 min-h-0 overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[12px] text-on-surface-muted uppercase">
            {weekdayLabel} · RESET 00:00
          </span>
          <h1 className="font-display text-[64px] leading-[0.88] text-on-surface uppercase tabular-nums">
            {dateLabel}
          </h1>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-habit-container text-habit font-mono text-[11px] uppercase">
          LIVE HUD
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 py-1">
        <RadialRing pct={stats.pct} subLabel={`${stats.completed}/${stats.total} TODAY`} />
        <div className="flex flex-col gap-2.5 flex-1">
          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-on-surface-muted uppercase">
              BEST STREAK
            </span>
            <span className="font-title text-[19px] font-bold text-on-surface tabular-nums">
              {Math.max(0, ...scheduledHabits.map((h) => getHabitStreak(h, habitLogs, now)))}d
            </span>
          </div>
          <div className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-on-surface-muted uppercase">
              DAILY TARGET
            </span>
            <span className="font-title text-[19px] font-bold text-habit tabular-nums">
              {stats.pct}% Done
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-3 border-t border-outline">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[12px] text-on-surface-variant uppercase tabular-nums">
            Day {dayOfYear} of 365
          </span>
          <span className="font-mono text-[12px] text-habit-cyan uppercase tabular-nums">
            {yearPct}% of {now.getFullYear()}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
          <div className="h-full rounded-full bg-habit" style={{ width: `${yearPct}%` }} />
        </div>
      </div>
    </article>
  );

  const HabitsCard = (
    <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-habit-container text-habit">
            <Check className="w-4 h-4" />
          </span>
          <div>
            <span className="font-mono text-[11px] text-habit uppercase block">HABITS</span>
            <h2 className="font-title text-[19px] font-bold text-on-surface">Daily Habits</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('habits')}
          className="font-mono text-[11px] text-on-surface-muted hover:text-on-surface uppercase"
        >
          {scheduledHabits.length} SCHEDULED →
        </button>
      </header>
      <div className="flex flex-col gap-2.5">
        {scheduledHabits.map((habit) => (
          <HabitRow
            key={habit.id}
            title={habit.title}
            completed={isHabitDone(habit.id)}
            streak={getHabitStreak(habit, habitLogs, now)}
            weekDots={getWeekDots(habit.id)}
            resolutionTag={resTag(habit.resolutionId)}
            onToggle={() => toggleHabitToday(habit.id, todayKey)}
          />
        ))}
      </div>
    </article>
  );

  const SavingsCard = (
    <article className="bento-glass savings-glow rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-2.5 flex-1 min-h-0 overflow-hidden">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-savings-container text-savings">
            <PiggyBank className="w-4 h-4" />
          </span>
          <div>
            <span className="font-mono text-[11px] text-savings uppercase block">SAVINGS</span>
            <h2 className="font-title text-[19px] font-bold text-on-surface">
              Goals & Need to Buy
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('savings')}
          className="font-mono text-[11px] text-on-surface-muted hover:text-on-surface uppercase"
        >
          ALL GOALS →
        </button>
      </header>

      <div className="flex flex-col gap-2.5 overflow-y-auto min-h-0">
        {activeGoals.map((goal) => {
          const saved = getGoalSavedAmount(goal.id, transactions);
          const pct = Math.min(100, Math.round((saved / goal.targetAmount) * 100));
          const savedThisMonth = hasSavedThisMonth(goal.id, transactions, now);
          return (
            <div
              key={goal.id}
              className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex flex-col gap-2 shrink-0"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-title text-[15px] font-semibold text-on-surface block">
                    {goal.name}
                  </span>
                  <span className="font-mono text-[12px] text-savings tabular-nums">
                    {formatINR(saved)} / {formatINR(goal.targetAmount)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addSavingsDeposit(goal.id, 1000, 'Quick +₹1,000')}
                  className="px-3 py-1 rounded-full bg-savings-container text-on-savings-container font-label text-[12px] font-semibold hover:opacity-90 active:scale-95 transition-transform"
                >
                  + ₹1,000
                </button>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-savings transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              {!savedThisMonth && (
                <span className="font-mono text-[10px] text-savings uppercase">
                  No deposit logged this month
                </span>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );

  const MealsCard = (
    <article className="bento-glass meal-glow rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-2.5 flex-1 min-h-0 overflow-hidden">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-meal-container text-meal">
            <Utensils className="w-4 h-4" />
          </span>
          <div>
            <span className="font-mono text-[11px] text-meal uppercase block">MEALS & MACROS</span>
            <h2 className="font-title text-[19px] font-bold text-on-surface">Today’s Meals</h2>
          </div>
        </div>
        <span className="font-mono text-[11px] text-meal-tangerine uppercase tabular-nums">
          {todayMacros.calories} / {macroTargets.calories} KCAL
        </span>
      </header>

      <div className="flex flex-col gap-2">
        {(['breakfast', 'lunch', 'dinner'] as const).map((slot) => {
          const entry = todayMeals.find((e) => e.slot === slot);
          const meal = entry ? mealMap.get(entry.mealId) : undefined;
          return (
            <div
              key={slot}
              className="rounded-2xl bg-surface-container-highest border border-outline px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <span className="font-mono text-[11px] text-on-surface-muted uppercase w-20">
                {slot}
              </span>
              <span className="font-body text-[14px] text-on-surface flex-1 truncate">
                {meal ? meal.name : 'Unassigned'}
              </span>
              <span className="font-mono text-[11px] text-meal tabular-nums">
                {meal ? `${meal.proteinG}g P` : '—'}
              </span>
            </div>
          );
        })}
      </div>

      <footer className="flex items-center justify-between gap-3 pt-1">
        <div>
          <span className="font-label text-[12px] font-semibold text-on-surface block">
            Weekly Shopping List
          </span>
          <span className="font-body text-[12px] text-on-surface-muted">
            {currentWeekShoppingList.length} combined items · {unboughtCount} to buy
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('meals')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-meal-container text-on-meal-container font-label text-[12px] font-semibold hover:opacity-90"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Open Meals
        </button>
      </footer>
    </article>
  );

  const ResolutionsCard = (
    <article className="bento-glass resolution-glow rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-2.5 flex-1 min-h-0 overflow-hidden">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-resolution-container text-resolution">
            <Star className="w-4 h-4" />
          </span>
          <div>
            <span className="font-mono text-[11px] text-on-resolution-container uppercase block">
              RESOLUTIONS
            </span>
            <h2 className="font-title text-[19px] font-bold text-on-surface">2026 North Star</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('resolutions')}
          className="font-mono text-[11px] text-on-surface-muted hover:text-on-surface uppercase"
        >
          EDIT LIST →
        </button>
      </header>
      <div className="flex flex-col gap-2">
        {activeResolutions.map((res) => (
          <div
            key={res.id}
            className="rounded-2xl bg-surface-container-highest border border-outline px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <span className="font-body text-[14px] text-on-surface truncate">{res.title}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px] uppercase shrink-0">
              {res.categoryTag}
            </span>
          </div>
        ))}
      </div>
    </article>
  );

  const ReviewCard = (
    <article className="bento-glass review-glow rounded-[28px] bg-surface-container border border-review/60 p-5 flex flex-col justify-between gap-3">
      <header className="flex items-center gap-2.5">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-review-container text-on-review-container">
          <Sparkles className="w-4 h-4" />
        </span>
        <div>
          <span className="font-mono text-[11px] text-review uppercase block">
            WEEKLY RITUAL · FRI EVENING
          </span>
          <h2 className="font-title text-[19px] font-bold text-on-surface">
            Friday Weekly Review
          </h2>
        </div>
      </header>
      <p className="font-body text-[13px] text-on-surface-variant">
        3-step checkpoint: review habit %, check savings targets, and generate your weekend
        shopping list.
      </p>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-on-surface-muted uppercase">
          1. RECAP · 2. MEALS · 3. SHOP
        </span>
        <button
          type="button"
          onClick={() => setActiveTab('review')}
          className="px-4 py-2 rounded-full bg-review text-on-review font-label text-[13px] font-semibold hover:bg-review-ember active:scale-95 transition-transform"
        >
          Start Review
        </button>
      </div>
    </article>
  );

  // Option B: Top Telemetry Strip + Balanced 2x2 Bento
  if (dashboardLayout === 'option-b') {
    return (
      <div className="flex flex-col gap-4 lg:h-full min-h-0">
        <article className="bento-glass hero-glow rounded-[28px] bg-surface-container border border-outline p-5 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-6">
            <RadialRing pct={stats.pct} subLabel={`${stats.completed}/${stats.total} TODAY`} size={96} />
            <div>
              <span className="font-mono text-[12px] text-on-surface-muted uppercase">
                {weekdayLabel} · DAY {dayOfYear} OF 365 ({yearPct}%)
              </span>
              <h1 className="font-display text-[48px] leading-none text-on-surface uppercase">
                {dateLabel}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('review')}
            className="px-4 py-2 rounded-full bg-review text-on-review font-label text-[13px] font-semibold hover:bg-review-ember"
          >
            Friday Weekly Review →
          </button>
        </article>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
          {HabitsCard}
          {SavingsCard}
          {MealsCard}
          {ResolutionsCard}
        </div>
      </div>
    );
  }

  // Option C: Command-HUD Split
  if (dashboardLayout === 'option-c') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-full min-h-0">
        <div className="lg:col-span-5 flex flex-col gap-4 lg:h-full min-h-0">
          {HeroCard}
          {HabitsCard}
        </div>
        <div className="lg:col-span-7 flex flex-col gap-4 lg:h-full min-h-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0">
            {SavingsCard}
            {MealsCard}
          </div>
          {ResolutionsCard}
          {ReviewCard}
        </div>
      </div>
    );
  }

  // Option A (Default): Asymmetric Hero-Left Bento
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-full min-h-0 items-stretch">
      <section className="lg:col-span-4 flex flex-col gap-4 lg:h-full min-h-0">
        {HeroCard}
        {ReviewCard}
      </section>
      <section className="lg:col-span-4 flex flex-col gap-4 lg:h-full min-h-0">
        {HabitsCard}
        {MealsCard}
      </section>
      <section className="lg:col-span-4 flex flex-col gap-4 lg:h-full min-h-0">
        {SavingsCard}
        {ResolutionsCard}
      </section>
    </div>
  );
}
