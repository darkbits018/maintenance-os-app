import {
  Habit,
  HabitLog,
  Meal,
  MealPlanEntry,
  SavingsTransaction,
  ShoppingListItem,
} from '@/types/models';
import { getDayOfWeekIndex, toLocalDateKey } from '@/lib/utils';

export function isHabitScheduledOnDay(habit: Habit, dayOfWeekIndex: number): boolean {
  return (habit.scheduledDays & (1 << dayOfWeekIndex)) !== 0;
}

export function getScheduledHabitsForDate(habits: Habit[], date: Date = new Date()): Habit[] {
  const dow = getDayOfWeekIndex(date);
  return habits.filter((h) => !h.deletedAt && isHabitScheduledOnDay(h, dow));
}

export function getDailyCompletionStats(
  habits: Habit[],
  logs: HabitLog[],
  date: Date = new Date(),
): { completed: number; total: number; pct: number } {
  const dateKey = toLocalDateKey(date);
  const scheduled = getScheduledHabitsForDate(habits, date);
  if (scheduled.length === 0) return { completed: 0, total: 0, pct: 0 };

  const completedIds = new Set(
    logs.filter((l) => !l.deletedAt && l.logDate === dateKey && l.completed).map((l) => l.habitId),
  );
  const completed = scheduled.filter((h) => completedIds.has(h.id)).length;
  return {
    completed,
    total: scheduled.length,
    pct: Math.round((completed / scheduled.length) * 100),
  };
}

export function getHabitStreak(habit: Habit, logs: HabitLog[], today: Date = new Date()): number {
  const completedDates = new Set(
    logs.filter((l) => !l.deletedAt && l.habitId === habit.id && l.completed).map((l) => l.logDate),
  );
  let streak = 0;
  const cursor = new Date(today);
  // Check up to 365 days back
  for (let i = 0; i < 365; i++) {
    const key = toLocalDateKey(cursor);
    if (isHabitScheduledOnDay(habit, getDayOfWeekIndex(cursor))) {
      if (completedDates.has(key)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getGoalSavedAmount(goalId: string, transactions: SavingsTransaction[]): number {
  return transactions
    .filter((t) => !t.deletedAt && t.goalId === goalId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function hasSavedThisMonth(
  goalId: string,
  transactions: SavingsTransaction[],
  now: Date = new Date(),
): boolean {
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return transactions.some(
    (t) => !t.deletedAt && t.goalId === goalId && t.amount > 0 && t.transactedAt.startsWith(monthPrefix),
  );
}

export function computeAutoCombinedShoppingList(
  entries: MealPlanEntry[],
  meals: Meal[],
  existingStatuses: Record<string, ShoppingListItem['status']>,
  weekStartDate: string,
): ShoppingListItem[] {
  const mealMap = new Map(meals.filter((m) => !m.deletedAt).map((m) => [m.id, m]));
  const combined = new Map<string, { name: string; quantity: number; unit: string }>();

  for (const entry of entries) {
    if (entry.deletedAt || entry.weekStartDate !== weekStartDate) continue;
    const meal = mealMap.get(entry.mealId);
    if (!meal) continue;

    for (const ing of meal.ingredients) {
      const normalized = ing.ingredientName.trim().toLowerCase();
      const unit = ing.unit.trim().toLowerCase();
      const key = `${normalized}__${unit}`;
      const existing = combined.get(key);
      if (existing) {
        existing.quantity += ing.quantity;
      } else {
        combined.set(key, { name: normalized, quantity: ing.quantity, unit });
      }
    }
  }

  const nowIso = new Date().toISOString();
  return Array.from(combined.entries())
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([key, item]) => ({
      id: `shop-${weekStartDate}-${key}`,
      weekStartDate,
      ingredientName: item.name,
      totalQuantity: Math.round(item.quantity * 100) / 100,
      unit: item.unit,
      status: existingStatuses[`${weekStartDate}__${key}`] ?? 'needed',
      updatedAt: nowIso,
      deletedAt: null,
      isDirty: false,
    }));
}

export function computeDailyMacros(
  entries: MealPlanEntry[],
  meals: Meal[],
  weekStartDate: string,
  dayOfWeek: number,
): { calories: number; proteinG: number; carbsG: number; fatG: number } {
  const mealMap = new Map(meals.filter((m) => !m.deletedAt).map((m) => [m.id, m]));
  return entries
    .filter((e) => !e.deletedAt && e.weekStartDate === weekStartDate && e.dayOfWeek === dayOfWeek)
    .reduce(
      (acc, e) => {
        const meal = mealMap.get(e.mealId);
        if (!meal) return acc;
        return {
          calories: acc.calories + meal.calories,
          proteinG: acc.proteinG + meal.proteinG,
          carbsG: acc.carbsG + meal.carbsG,
          fatG: acc.fatG + meal.fatG,
        };
      },
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );
}
