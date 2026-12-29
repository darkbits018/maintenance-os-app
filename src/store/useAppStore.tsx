import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DashboardLayout,
  Habit,
  HabitLog,
  MacroTargets,
  Meal,
  MealPlanEntry,
  MealSlot,
  NavTab,
  Resolution,
  SavingsCategory,
  SavingsGoal,
  SavingsTransaction,
  ShoppingStatus,
} from '@/types/models';
import { createId, getWeekStartDate, toLocalDateKey } from '@/lib/utils';
import {
  INITIAL_HABITS,
  INITIAL_HABIT_LOGS,
  INITIAL_MACRO_TARGETS,
  INITIAL_MEALS,
  INITIAL_MEAL_PLAN,
  INITIAL_RESOLUTIONS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
} from './seedData';
import { computeAutoCombinedShoppingList } from './selectors';

interface AppState {
  isAuthenticated: boolean;
  userEmail: string;
  timezone: string;
  activeTab: NavTab;
  dashboardLayout: DashboardLayout;
  resolutions: Resolution[];
  habits: Habit[];
  habitLogs: HabitLog[];
  savingsGoals: SavingsGoal[];
  transactions: SavingsTransaction[];
  meals: Meal[];
  mealPlanEntries: MealPlanEntry[];
  shoppingStatuses: Record<string, ShoppingStatus>;
  macroTargets: MacroTargets;
  fridayReviewTime: string;
  savingsReminderEnabled: boolean;
  hudHotkey: string;
}

const STORAGE_KEY = 'maintenance-os-state-v1';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AppState;
    }
  } catch {
    // Fallback to defaults
  }
  return {
    isAuthenticated: true,
    userEmail: 'abhay@maintenance.os',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
    activeTab: 'today',
    dashboardLayout: 'option-a',
    resolutions: INITIAL_RESOLUTIONS,
    habits: INITIAL_HABITS,
    habitLogs: INITIAL_HABIT_LOGS,
    savingsGoals: INITIAL_SAVINGS_GOALS,
    transactions: INITIAL_TRANSACTIONS,
    meals: INITIAL_MEALS,
    mealPlanEntries: INITIAL_MEAL_PLAN,
    shoppingStatuses: {},
    macroTargets: INITIAL_MACRO_TARGETS,
    fridayReviewTime: '19:00',
    savingsReminderEnabled: true,
    hudHotkey: 'Alt+Space',
  };
}

interface AppContextValue extends AppState {
  setActiveTab: (tab: NavTab) => void;
  setDashboardLayout: (layout: DashboardLayout) => void;
  setTimezone: (tz: string) => void;
  signIn: (email: string) => void;
  signOut: () => void;
  toggleHabitToday: (habitId: string, dateKey?: string) => void;
  addHabit: (title: string, scheduledDays: number, resolutionId: string | null) => void;
  addResolution: (title: string, categoryTag: string) => void;
  deleteResolution: (id: string) => void;
  addSavingsDeposit: (goalId: string, amount: number, note?: string, source?: 'manual' | 'notification') => void;
  addSavingsGoal: (name: string, category: SavingsCategory, targetAmount: number, monthlyTarget: number | null, resolutionId: string | null) => void;
  assignMealToSlot: (weekStartDate: string, dayOfWeek: number, slot: MealSlot, mealId: string) => void;
  removeMealFromSlot: (entryId: string) => void;
  setShoppingItemStatus: (weekStartDate: string, ingredientName: string, unit: string, status: ShoppingStatus) => void;
  setMacroTargets: (targets: MacroTargets) => void;
  setFridayReviewTime: (time: string) => void;
  setSavingsReminderEnabled: (enabled: boolean) => void;
  currentWeekShoppingList: ReturnType<typeof computeAutoCombinedShoppingList>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const currentWeekStart = getWeekStartDate();
  const currentWeekShoppingList = useMemo(
    () =>
      computeAutoCombinedShoppingList(
        state.mealPlanEntries,
        state.meals,
        state.shoppingStatuses,
        currentWeekStart,
      ),
    [state.mealPlanEntries, state.meals, state.shoppingStatuses, currentWeekStart],
  );

  const value: AppContextValue = {
    ...state,
    currentWeekShoppingList,
    setActiveTab: (activeTab) => setState((s) => ({ ...s, activeTab })),
    setDashboardLayout: (dashboardLayout) => setState((s) => ({ ...s, dashboardLayout })),
    setTimezone: (timezone) => setState((s) => ({ ...s, timezone })),
    signIn: (userEmail) => setState((s) => ({ ...s, isAuthenticated: true, userEmail })),
    signOut: () => setState((s) => ({ ...s, isAuthenticated: false })),
    toggleHabitToday: (habitId, dateKey = toLocalDateKey()) =>
      setState((s) => {
        const now = new Date().toISOString();
        const existingIdx = s.habitLogs.findIndex(
          (l) => !l.deletedAt && l.habitId === habitId && l.logDate === dateKey,
        );
        if (existingIdx >= 0) {
          const next = [...s.habitLogs];
          next[existingIdx] = {
            ...next[existingIdx],
            completed: !next[existingIdx].completed,
            updatedAt: now,
            isDirty: true,
          };
          return { ...s, habitLogs: next };
        }
        return {
          ...s,
          habitLogs: [
            ...s.habitLogs,
            {
              id: createId(),
              habitId,
              logDate: dateKey,
              completed: true,
              updatedAt: now,
              deletedAt: null,
              isDirty: true,
            },
          ],
        };
      }),
    addHabit: (title, scheduledDays, resolutionId) =>
      setState((s) => ({
        ...s,
        habits: [
          ...s.habits,
          {
            id: createId(),
            title: title.trim(),
            scheduledDays,
            resolutionId,
            reminderTime: null,
            sortOrder: s.habits.length,
            updatedAt: new Date().toISOString(),
            deletedAt: null,
            isDirty: true,
          },
        ],
      })),
    addResolution: (title, categoryTag) =>
      setState((s) => ({
        ...s,
        resolutions: [
          ...s.resolutions,
          {
            id: createId(),
            title: title.trim(),
            categoryTag: categoryTag.trim() || 'Personal',
            year: 2026,
            sortOrder: s.resolutions.length,
            updatedAt: new Date().toISOString(),
            deletedAt: null,
            isDirty: true,
          },
        ],
      })),
    deleteResolution: (id) =>
      setState((s) => ({
        ...s,
        resolutions: s.resolutions.map((r) =>
          r.id === id ? { ...r, deletedAt: new Date().toISOString(), isDirty: true } : r,
        ),
      })),
    addSavingsDeposit: (goalId, amount, note = 'Quick deposit', source = 'manual') =>
      setState((s) => ({
        ...s,
        transactions: [
          {
            id: createId(),
            goalId,
            amount,
            source,
            note,
            transactedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            deletedAt: null,
            isDirty: true,
          },
          ...s.transactions,
        ],
      })),
    addSavingsGoal: (name, category, targetAmount, monthlyTarget, resolutionId) =>
      setState((s) => ({
        ...s,
        savingsGoals: [
          ...s.savingsGoals,
          {
            id: createId(),
            name: name.trim(),
            category,
            targetAmount,
            monthlyTarget,
            resolutionId,
            isPurchased: false,
            updatedAt: new Date().toISOString(),
            deletedAt: null,
            isDirty: true,
          },
        ],
      })),
    assignMealToSlot: (weekStartDate, dayOfWeek, slot, mealId) =>
      setState((s) => {
        const now = new Date().toISOString();
        const filtered = s.mealPlanEntries.filter(
          (e) =>
            !(
              !e.deletedAt &&
              e.weekStartDate === weekStartDate &&
              e.dayOfWeek === dayOfWeek &&
              e.slot === slot
            ),
        );
        return {
          ...s,
          mealPlanEntries: [
            ...filtered,
            {
              id: createId(),
              weekStartDate,
              dayOfWeek,
              slot,
              mealId,
              updatedAt: now,
              deletedAt: null,
              isDirty: true,
            },
          ],
        };
      }),
    removeMealFromSlot: (entryId) =>
      setState((s) => ({
        ...s,
        mealPlanEntries: s.mealPlanEntries.map((e) =>
          e.id === entryId ? { ...e, deletedAt: new Date().toISOString(), isDirty: true } : e,
        ),
      })),
    setShoppingItemStatus: (weekStartDate, ingredientName, unit, status) =>
      setState((s) => ({
        ...s,
        shoppingStatuses: {
          ...s.shoppingStatuses,
          [`${weekStartDate}__${ingredientName.trim().toLowerCase()}__${unit.trim().toLowerCase()}`]:
            status,
        },
      })),
    setMacroTargets: (macroTargets) => setState((s) => ({ ...s, macroTargets })),
    setFridayReviewTime: (fridayReviewTime) => setState((s) => ({ ...s, fridayReviewTime })),
    setSavingsReminderEnabled: (savingsReminderEnabled) =>
      setState((s) => ({ ...s, savingsReminderEnabled })),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
