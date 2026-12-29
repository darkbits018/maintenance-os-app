import { useState } from 'react';
import { Check, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { computeDailyMacros } from '@/store/selectors';
import { MealSlot } from '@/types/models';
import { cn, getDayOfWeekIndex, getWeekStartDate } from '@/lib/utils';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function MealsView() {
  const {
    meals,
    mealPlanEntries,
    macroTargets,
    currentWeekShoppingList,
    assignMealToSlot,
    removeMealFromSlot,
    setShoppingItemStatus,
    setMacroTargets,
  } = useAppStore();

  const [selectedDay, setSelectedDay] = useState(getDayOfWeekIndex());
  const [editingMacros, setEditingMacros] = useState(false);
  const [targetDraft, setTargetDraft] = useState(macroTargets);

  const weekStart = getWeekStartDate();
  const mealMap = new Map(meals.map((m) => [m.id, m]));
  const dayMacros = computeDailyMacros(mealPlanEntries, meals, weekStart, selectedDay);

  const saveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    setMacroTargets(targetDraft);
    setEditingMacros(false);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0">
      {/* Top Day-Selector Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-surface-container-high border border-outline overflow-x-auto">
          {DAYS.map((day, idx) => (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(idx)}
              className={cn(
                'px-4 py-1.5 rounded-full font-label text-[13px] font-semibold transition-colors',
                selectedDay === idx
                  ? 'bg-meal text-on-meal'
                  : 'text-on-surface-variant hover:text-on-surface',
              )}
            >
              {day}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setTargetDraft(macroTargets);
            setEditingMacros((v) => !v);
          }}
          className="px-4 py-2 rounded-full bg-surface-container border border-outline hover:border-meal/50 font-label text-[12px] font-semibold text-on-surface-variant"
        >
          {editingMacros ? 'Close Targets' : 'Edit Macro Targets'}
        </button>
      </div>

      {/* Daily Macro Targets Strip */}
      <div className="bento-glass meal-glow rounded-[28px] bg-surface-container border border-outline px-5 py-4 flex flex-col gap-3 shrink-0">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(
            [
              ['Calories', dayMacros.calories, macroTargets.calories, 'kcal', 'bg-meal'],
              ['Protein', dayMacros.proteinG, macroTargets.proteinG, 'g', 'bg-habit'],
              ['Carbs', dayMacros.carbsG, macroTargets.carbsG, 'g', 'bg-meal-tangerine'],
              ['Fats', dayMacros.fatG, macroTargets.fatG, 'g', 'bg-savings'],
            ] as const
          ).map(([label, val, goal, unit, barClass]) => {
            const pct = Math.min(100, Math.round((val / Math.max(1, goal)) * 100));
            return (
              <div key={label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-on-surface-muted uppercase">
                    {label}
                  </span>
                  <span className="font-mono text-[12px] text-on-surface tabular-nums">
                    {val} / {goal} {unit}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-300', barClass)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {editingMacros && (
          <form
            onSubmit={saveTargets}
            className="pt-3 border-t border-outline flex flex-wrap items-end gap-3"
          >
            {(
              [
                ['Calories (kcal)', 'calories'],
                ['Protein (g)', 'proteinG'],
                ['Carbs (g)', 'carbsG'],
                ['Fats (g)', 'fatG'],
              ] as const
            ).map(([label, key]) => (
              <div key={key} className="w-32">
                <label className="font-mono text-[10px] text-on-surface-muted uppercase block mb-1">
                  {label}
                </label>
                <input
                  type="number"
                  value={targetDraft[key]}
                  onChange={(e) =>
                    setTargetDraft((d) => ({ ...d, [key]: Number(e.target.value) || 0 }))
                  }
                  className="w-full rounded-xl bg-surface-container-highest border border-outline px-3 py-1.5 text-[13px] text-on-surface"
                />
              </div>
            ))}
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-meal text-on-meal font-label text-[12px] font-semibold"
            >
              Save Targets
            </button>
          </form>
        )}
      </div>

      {/* Main Split: Left (Day's 4 Meal Cards + Meals Library) | Right (Pinned Shopping List) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        <div className="lg:col-span-8 flex flex-col gap-3 min-h-0 overflow-y-auto">
          {/* 2x2 Selected Day Meal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SLOTS.map((slot) => {
              const entry = mealPlanEntries.find(
                (e) =>
                  !e.deletedAt &&
                  e.weekStartDate === weekStart &&
                  e.dayOfWeek === selectedDay &&
                  e.slot === slot,
              );
              const meal = entry ? mealMap.get(entry.mealId) : undefined;
              return (
                <article
                  key={slot}
                  className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-meal uppercase">{slot}</span>
                    {entry && (
                      <button
                        type="button"
                        aria-label={`Remove ${slot}`}
                        onClick={() => removeMealFromSlot(entry.id)}
                        className="text-on-surface-muted hover:text-error"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {meal ? (
                    <>
                      <div>
                        <h3 className="font-title text-[17px] font-bold text-on-surface">
                          {meal.name}
                        </h3>
                        <span className="font-mono text-[11px] text-meal-tangerine">
                          {meal.calories} kcal · {meal.proteinG}g P · {meal.carbsG}g C · {meal.fatG}
                          g F
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {meal.ingredients.map((ing) => (
                          <span
                            key={ing.id}
                            className="px-2.5 py-0.5 rounded-full bg-surface-container-highest border border-outline font-mono text-[10px] text-on-surface-variant"
                          >
                            {ing.quantity}
                            {ing.unit} {ing.ingredientName}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="font-body text-[13px] text-on-surface-muted py-4">
                      Pick a meal from your library below to assign to {DAYS[selectedDay]} {slot}.
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          {/* Reusable Meals Library */}
          <section className="bento-glass rounded-[28px] bg-surface-container border border-outline p-4 flex flex-col gap-2.5">
            <div>
              <span className="font-mono text-[10px] text-meal uppercase block">
                REUSABLE LIBRARY
              </span>
              <h2 className="font-title text-[16px] font-bold text-on-surface">
                Saved Meals (Assign to {DAYS[selectedDay]})
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-2.5">
              {meals
                .filter((m) => !m.deletedAt)
                .map((meal) => (
                  <div
                    key={meal.id}
                    className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono text-[10px] text-meal uppercase">
                        {meal.slotHint}
                      </span>
                      <h3 className="font-title text-[15px] font-semibold text-on-surface">
                        {meal.name}
                      </h3>
                      <span className="font-mono text-[10px] text-on-surface-muted">
                        {meal.calories} kcal · {meal.proteinG}g P
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => assignMealToSlot(weekStart, selectedDay, meal.slotHint, meal.id)}
                      className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-meal-container text-on-meal-container font-label text-[11px] font-semibold hover:opacity-90"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to {DAYS[selectedDay]} {meal.slotHint}
                    </button>
                  </div>
                ))}
            </div>
          </section>
        </div>

        {/* Right: Pinned Auto-Combined Weekly Shopping List */}
        <aside className="lg:col-span-4 bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3 min-h-0">
          <div className="flex items-center justify-between shrink-0">
            <div>
              <span className="font-mono text-[11px] text-meal-tangerine uppercase block">
                AUTO-COMBINED
              </span>
              <h2 className="font-title text-[18px] font-bold text-on-surface">
                Weekly Shopping List
              </h2>
            </div>
            <ShoppingBag className="w-5 h-5 text-meal" />
          </div>

          <div className="flex flex-col gap-1.5 flex-1 min-h-0 overflow-y-auto">
            {currentWeekShoppingList.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'rounded-xl bg-surface-container-highest border border-outline px-3 py-2 flex items-center justify-between gap-2 shrink-0',
                  item.status !== 'needed' && 'opacity-60',
                )}
              >
                <div className="min-w-0">
                  <span
                    className={cn(
                      'font-title text-[14px] font-semibold text-on-surface capitalize block truncate',
                      item.status === 'bought' && 'line-through',
                    )}
                  >
                    {item.ingredientName}
                  </span>
                  <span className="font-mono text-[11px] text-meal-tangerine tabular-nums">
                    {item.totalQuantity} {item.unit}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setShoppingItemStatus(
                        weekStart,
                        item.ingredientName,
                        item.unit,
                        item.status === 'have_at_home' ? 'needed' : 'have_at_home',
                      )
                    }
                    className={cn(
                      'px-2.5 py-1 rounded-full font-mono text-[10px] uppercase border',
                      item.status === 'have_at_home'
                        ? 'bg-habit-container text-habit border-habit/50'
                        : 'bg-surface-container text-on-surface-muted border-outline',
                    )}
                  >
                    Have
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setShoppingItemStatus(
                        weekStart,
                        item.ingredientName,
                        item.unit,
                        item.status === 'bought' ? 'needed' : 'bought',
                      )
                    }
                    className={cn(
                      'inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10px] uppercase border',
                      item.status === 'bought'
                        ? 'bg-meal text-on-meal border-meal'
                        : 'bg-surface-container text-on-surface-variant border-outline',
                    )}
                  >
                    {item.status === 'bought' && <Check className="w-3 h-3" />}
                    Bought
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
