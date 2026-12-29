export interface SyncFields {
  id: string;
  updatedAt: string;
  deletedAt: string | null;
  isDirty: boolean;
}

export interface Resolution extends SyncFields {
  title: string;
  categoryTag: string;
  year: number;
  sortOrder: number;
}

export interface Habit extends SyncFields {
  resolutionId: string | null;
  title: string;
  /** 7-bit mask: bit 0 (1) = Mon .. bit 6 (64) = Sun. 127 = Every day */
  scheduledDays: number;
  reminderTime: string | null;
  sortOrder: number;
}

export interface HabitLog extends SyncFields {
  habitId: string;
  logDate: string; // YYYY-MM-DD local
  completed: boolean;
}

export type SavingsCategory = 'need_to_buy' | 'investment' | 'savings';

export interface SavingsGoal extends SyncFields {
  resolutionId: string | null;
  name: string;
  category: SavingsCategory;
  targetAmount: number;
  monthlyTarget: number | null;
  isPurchased: boolean;
}

export interface SavingsTransaction extends SyncFields {
  goalId: string;
  amount: number;
  source: 'manual' | 'notification';
  note: string | null;
  transactedAt: string;
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealIngredient {
  id: string;
  ingredientName: string;
  quantity: number;
  unit: string;
}

export interface Meal extends SyncFields {
  name: string;
  slotHint: MealSlot;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredients: MealIngredient[];
}

export interface MealPlanEntry extends SyncFields {
  weekStartDate: string; // Monday YYYY-MM-DD
  dayOfWeek: number; // 0 = Mon .. 6 = Sun
  slot: MealSlot;
  mealId: string;
}

export type ShoppingStatus = 'needed' | 'have_at_home' | 'bought';

export interface ShoppingListItem extends SyncFields {
  weekStartDate: string;
  ingredientName: string;
  totalQuantity: number;
  unit: string;
  status: ShoppingStatus;
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface WeeklyReview extends SyncFields {
  weekStartDate: string;
  habitCompletionPct: number;
  notes: string;
  completedAt: string | null;
}

export type DashboardLayout = 'option-a' | 'option-b' | 'option-c';
export type NavTab =
  | 'today'
  | 'habits'
  | 'savings'
  | 'meals'
  | 'resolutions'
  | 'review'
  | 'ai'
  | 'settings';
