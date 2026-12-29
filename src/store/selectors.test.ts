import { describe, expect, it } from 'vitest';
import {
  computeAutoCombinedShoppingList,
  computeDailyMacros,
  getDailyCompletionStats,
  getGoalSavedAmount,
  hasSavedThisMonth,
} from './selectors';
import { INITIAL_HABITS, INITIAL_MEALS, INITIAL_MEAL_PLAN, INITIAL_TRANSACTIONS } from './seedData';
import { HabitLog } from '@/types/models';
import { getWeekStartDate, toLocalDateKey } from '@/lib/utils';

describe('Maintenance OS core selectors', () => {
  it('computes daily habit completion percentage only for scheduled habits', () => {
    const monday = new Date(2026, 11, 28); // Mon Dec 28 2026
    const key = toLocalDateKey(monday);
    const logs: HabitLog[] = [
      { id: '1', habitId: 'hab-mobility', logDate: key, completed: true, updatedAt: '', deletedAt: null, isDirty: false },
      { id: '2', habitId: 'hab-deepwork', logDate: key, completed: true, updatedAt: '', deletedAt: null, isDirty: false },
    ];
    const stats = getDailyCompletionStats(INITIAL_HABITS, logs, monday);
    expect(stats).toEqual({ completed: 2, total: 4, pct: 50 });

    // On Sunday, Deep Work (Mon-Fri, bitmask 31) is NOT scheduled, so total = 3
    const sunday = new Date(2026, 11, 27);
    const sunKey = toLocalDateKey(sunday);
    const sunLogs: HabitLog[] = [
      { id: '3', habitId: 'hab-mobility', logDate: sunKey, completed: true, updatedAt: '', deletedAt: null, isDirty: false },
      { id: '4', habitId: 'hab-read', logDate: sunKey, completed: true, updatedAt: '', deletedAt: null, isDirty: false },
      { id: '5', habitId: 'hab-sugar', logDate: sunKey, completed: true, updatedAt: '', deletedAt: null, isDirty: false },
    ];
    expect(getDailyCompletionStats(INITIAL_HABITS, sunLogs, sunday)).toEqual({
      completed: 3,
      total: 3,
      pct: 100,
    });
  });

  it('auto-combines duplicate ingredients across the week in the shopping list', () => {
    const weekStart = getWeekStartDate();
    const list = computeAutoCombinedShoppingList(INITIAL_MEAL_PLAN, INITIAL_MEALS, {}, weekStart);
    const eggs = list.find((i) => i.ingredientName === 'eggs');
    const yogurt = list.find((i) => i.ingredientName === 'greek yogurt');
    expect(eggs?.totalQuantity).toBe(6); // 3 eggs Tue + 3 eggs Wed
    expect(yogurt?.totalQuantity).toBe(350); // 100g Mon lunch + 150g Mon snack + 100g Tue lunch
  });

  it('computes daily macro totals for a planned day', () => {
    const weekStart = getWeekStartDate();
    const macros = computeDailyMacros(INITIAL_MEAL_PLAN, INITIAL_MEALS, weekStart, 0);
    expect(macros).toEqual({
      calories: 420 + 620 + 510 + 240,
      proteinG: 26 + 46 + 22 + 18,
      carbsG: 54 + 64 + 72 + 12,
      fatG: 10 + 16 + 14 + 13,
    });
  });

  it('sums savings transactions and detects monthly deposit status', () => {
    expect(getGoalSavedAmount('goal-camera', INITIAL_TRANSACTIONS)).toBe(10000);
    expect(hasSavedThisMonth('goal-camera', INITIAL_TRANSACTIONS, new Date())).toBe(false);
    expect(hasSavedThisMonth('goal-sip', INITIAL_TRANSACTIONS, new Date())).toBe(true);
  });
});
