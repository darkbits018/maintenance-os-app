import { useState } from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getGoalSavedAmount } from '@/store/selectors';
import { cn, formatINR } from '@/lib/utils';

const TAGS = ['All', 'Health', 'Career', 'Finance', 'Personal'];

export function ResolutionsView() {
  const {
    resolutions,
    habits,
    savingsGoals,
    transactions,
    addResolution,
    deleteResolution,
  } = useAppStore();

  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Health');

  const active = resolutions.filter((r) => !r.deletedAt);
  const filtered = active.filter((r) => filter === 'All' || r.categoryTag === filter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addResolution(title, tag);
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0">
      <div className="bento-glass resolution-glow rounded-[28px] bg-surface-container border border-outline px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-resolution-container text-resolution">
            <Star className="w-5 h-5" />
          </span>
          <div>
            <span className="font-mono text-[11px] text-on-resolution-container uppercase block">
              2026 NORTH STAR
            </span>
            <h1 className="font-title text-[22px] font-bold text-on-surface">
              Yearly Resolutions
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={cn(
                'px-3.5 py-1.5 rounded-full font-label text-[12px] font-semibold border transition-colors',
                filter === t
                  ? 'bg-resolution-container text-on-resolution-container border-resolution/50'
                  : 'bg-surface-container-highest text-on-surface-variant border-outline',
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Add Resolution Form */}
      <form
        onSubmit={handleAdd}
        className="bento-glass rounded-[28px] bg-surface-container border border-outline px-5 py-3.5 flex flex-wrap items-center gap-3 shrink-0"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a 2026 resolution..."
          className="flex-1 min-w-[220px] rounded-xl bg-surface-container-highest border border-outline px-4 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-resolution"
        />
        <select
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2.5 text-[13px] text-on-surface"
        >
          {TAGS.filter((t) => t !== 'All').map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-resolution text-on-resolution font-label text-[13px] font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add Resolution
        </button>
      </form>

      {/* Resolutions List with Linked Habits & Savings */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 content-start flex-1 min-h-0 overflow-y-auto">
        {filtered.map((res) => {
          const linkedHabits = habits.filter((h) => !h.deletedAt && h.resolutionId === res.id);
          const linkedGoals = savingsGoals.filter((g) => !g.deletedAt && g.resolutionId === res.id);
          return (
            <article
              key={res.id}
              className="bento-glass rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <span className="self-start px-3 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[11px] uppercase">
                    {res.categoryTag}
                  </span>
                  <h2 className="font-title text-[18px] font-bold text-on-surface">
                    {res.title}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Delete resolution"
                  onClick={() => deleteResolution(res.id)}
                  className="text-on-surface-muted hover:text-error"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-outline">
                <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                  LINKED EXECUTION
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {linkedHabits.map((h) => (
                    <span
                      key={h.id}
                      className="px-2.5 py-1 rounded-full bg-habit-container text-habit font-mono text-[11px]"
                    >
                      ✓ {h.title}
                    </span>
                  ))}
                  {linkedGoals.map((g) => (
                    <span
                      key={g.id}
                      className="px-2.5 py-1 rounded-full bg-savings-container text-on-savings-container font-mono text-[11px]"
                    >
                      ₹ {g.name} ({formatINR(getGoalSavedAmount(g.id, transactions))})
                    </span>
                  ))}
                  {linkedHabits.length === 0 && linkedGoals.length === 0 && (
                    <span className="font-body text-[12px] text-on-surface-muted">
                      No habits or financial goals linked yet.
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
