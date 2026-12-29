import { useState } from 'react';
import { Check, PiggyBank, Plus, Star, Trash2, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getGoalSavedAmount } from '@/store/selectors';
import { cn, formatINR, toLocalDateKey } from '@/lib/utils';

const TAGS = ['All', 'Health', 'Career', 'Finance', 'Personal'];

export function ResolutionsView() {
  const {
    resolutions,
    habits,
    habitLogs,
    savingsGoals,
    transactions,
    addResolution,
    deleteResolution,
    setActiveTab,
  } = useAppStore();

  const [filter, setFilter] = useState('All');
  const [showNewModal, setShowNewModal] = useState(false);
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Health');

  const todayKey = toLocalDateKey();
  const active = resolutions.filter((r) => !r.deletedAt);
  const filtered = active.filter((r) => filter === 'All' || r.categoryTag === filter);

  const totalLinkedHabits = habits.filter((h) => !h.deletedAt && h.resolutionId).length;
  const totalLinkedGoals = savingsGoals.filter((g) => !g.deletedAt && g.resolutionId).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addResolution(title, tag);
    setTitle('');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0">
      {/* Compact Header + Telemetry + Filter + New Button */}
      <div className="bento-glass resolution-glow rounded-[28px] bg-surface-container border border-outline px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-resolution-container text-resolution">
            <Star className="w-5 h-5" />
          </span>
          <div>
            <span className="font-mono text-[10px] text-on-resolution-container uppercase block">
              2026 NORTH STAR · {active.length} ACTIVE · {totalLinkedHabits} HABITS ·{' '}
              {totalLinkedGoals} GOALS
            </span>
            <h1 className="font-title text-[20px] font-bold text-on-surface">
              Yearly Resolutions
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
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

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-resolution text-on-resolution font-label text-[12px] font-semibold hover:opacity-90"
          >
            <Plus className="w-3.5 h-3.5" />
            New Resolution
          </button>
        </div>
      </div>

      {/* Constant-Height 3-Column Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 content-start auto-rows-max flex-1 min-h-0 overflow-y-auto">
        {filtered.map((res) => {
          const linkedHabits = habits.filter((h) => !h.deletedAt && h.resolutionId === res.id);
          const linkedGoals = savingsGoals.filter((g) => !g.deletedAt && g.resolutionId === res.id);

          const habitScore =
            linkedHabits.length > 0
              ? linkedHabits.filter((h) =>
                  habitLogs.some(
                    (l) => !l.deletedAt && l.habitId === h.id && l.logDate === todayKey && l.completed,
                  ),
                ).length / linkedHabits.length
              : null;

          const goalScore =
            linkedGoals.length > 0
              ? linkedGoals.reduce(
                  (sum, g) =>
                    sum + Math.min(1, getGoalSavedAmount(g.id, transactions) / g.targetAmount),
                  0,
                ) / linkedGoals.length
              : null;

          const scores = [habitScore, goalScore].filter((s): s is number => s !== null);
          const momentumPct =
            scores.length > 0
              ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100)
              : 0;

          return (
            <article
              key={res.id}
              className="bento-glass rounded-[24px] bg-surface-container border border-outline p-5 flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px] uppercase">
                  {res.categoryTag}
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[12px] text-resolution font-semibold tabular-nums">
                    {momentumPct}% MOMENTUM
                  </span>
                  <button
                    type="button"
                    aria-label="Delete resolution"
                    onClick={() => deleteResolution(res.id)}
                    className="text-on-surface-muted hover:text-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h2 className="font-title text-[17px] font-bold text-on-surface leading-snug">
                {res.title}
              </h2>

              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full rounded-full bg-resolution transition-all duration-300"
                  style={{ width: `${Math.max(4, momentumPct)}%` }}
                />
              </div>

              {/* Linked Execution Rows */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-outline">
                <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                  LINKED EXECUTION
                </span>

                {linkedHabits.map((h) => {
                  const done = habitLogs.some(
                    (l) => !l.deletedAt && l.habitId === h.id && l.logDate === todayKey && l.completed,
                  );
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setActiveTab('habits')}
                      className="rounded-xl bg-surface-container-highest border border-outline hover:border-habit/50 px-3 py-2 flex items-center justify-between gap-2 text-left"
                    >
                      <span className="inline-flex items-center gap-2 text-[12px] text-on-surface truncate">
                        <Check
                          className={cn(
                            'w-3.5 h-3.5 shrink-0',
                            done ? 'text-habit' : 'text-on-surface-muted',
                          )}
                        />
                        <span className="truncate">{h.title}</span>
                      </span>
                      <span
                        className={cn(
                          'font-mono text-[10px] uppercase shrink-0',
                          done ? 'text-habit' : 'text-on-surface-muted',
                        )}
                      >
                        {done ? 'DONE' : 'TODAY'}
                      </span>
                    </button>
                  );
                })}

                {linkedGoals.map((g) => {
                  const saved = getGoalSavedAmount(g.id, transactions);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActiveTab('savings')}
                      className="rounded-xl bg-surface-container-highest border border-outline hover:border-savings/50 px-3 py-2 flex items-center justify-between gap-2 text-left"
                    >
                      <span className="inline-flex items-center gap-2 text-[12px] text-on-surface truncate">
                        <PiggyBank className="w-3.5 h-3.5 text-savings shrink-0" />
                        <span className="truncate">{g.name}</span>
                      </span>
                      <span className="font-mono text-[10px] text-savings tabular-nums shrink-0">
                        {formatINR(saved)} / {formatINR(g.targetAmount)}
                      </span>
                    </button>
                  );
                })}

                {linkedHabits.length === 0 && linkedGoals.length === 0 && (
                  <p className="font-body text-[12px] text-on-surface-muted py-1">
                    No habits or financial goals linked yet.
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Resolution Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowNewModal(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bento-glass w-full max-w-md rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-on-surface">
                New 2026 Resolution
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you want to achieve in 2026?"
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
            />
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[13px] text-on-surface"
            >
              {TAGS.filter((t) => t !== 'All').map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-resolution text-on-resolution font-label text-[13px] font-semibold"
            >
              Add Resolution
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
