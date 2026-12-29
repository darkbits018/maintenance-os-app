import { useState } from 'react';
import { Bell, PiggyBank, Plus, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getGoalSavedAmount, hasSavedThisMonth } from '@/store/selectors';
import { SavingsCategory } from '@/types/models';
import { cn, formatINR } from '@/lib/utils';

const CATEGORY_LABELS: Record<SavingsCategory, string> = {
  need_to_buy: 'Need to Buy',
  investment: 'Investment',
  savings: 'Savings',
};

export function SavingsView() {
  const {
    savingsGoals,
    transactions,
    resolutions,
    addSavingsDeposit,
    addSavingsGoal,
  } = useAppStore();

  const [filter, setFilter] = useState<'all' | SavingsCategory>('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SavingsCategory>('need_to_buy');
  const [target, setTarget] = useState('25000');
  const [monthly, setMonthly] = useState('2500');
  const [resId, setResId] = useState('');

  const now = new Date();
  const activeGoals = savingsGoals.filter((g) => !g.deletedAt);
  const filteredGoals = activeGoals.filter((g) => filter === 'all' || g.category === filter);

  const totalSaved = activeGoals.reduce((sum, g) => sum + getGoalSavedAmount(g.id, transactions), 0);
  const totalTarget = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
  const unloggedGoals = activeGoals.filter((g) => !hasSavedThisMonth(g.id, transactions, now));

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !Number(target)) return;
    addSavingsGoal(
      name,
      category,
      Number(target),
      Number(monthly) > 0 ? Number(monthly) : null,
      resId || null,
    );
    setName('');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0">
      {/* Top Strip + 25th Reminder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 shrink-0">
        <div className="lg:col-span-5 bento-glass savings-glow rounded-[28px] bg-surface-container border border-outline px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] text-savings uppercase block">
              TOTAL SAVED & INVESTED
            </span>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[40px] leading-none text-on-surface tabular-nums">
                {formatINR(totalSaved)}
              </span>
              <span className="font-mono text-[12px] text-on-surface-muted">
                / {formatINR(totalTarget)}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-savings-container text-savings">
            <PiggyBank className="w-5 h-5" />
          </span>
        </div>

        <div className="lg:col-span-7 bento-glass rounded-[28px] bg-surface-container border border-savings/40 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-savings-container text-savings shrink-0">
              <Bell className="w-4 h-4" />
            </span>
            <div>
              <span className="font-mono text-[10px] text-savings uppercase block">
                MONTHLY REMINDER (25TH CHECK)
              </span>
              <p className="font-body text-[13px] text-on-surface">
                {unloggedGoals.length > 0
                  ? `You haven't logged a saving for ${unloggedGoals[0].name} this month.`
                  : 'All active goals have a deposit logged this month.'}
              </p>
            </div>
          </div>
          {unloggedGoals.length > 0 && (
            <button
              type="button"
              onClick={() =>
                addSavingsDeposit(
                  unloggedGoals[0].id,
                  unloggedGoals[0].monthlyTarget ?? 1000,
                  'Monthly check-in',
                )
              }
              className="px-4 py-1.5 rounded-full bg-savings text-on-savings font-label text-[12px] font-semibold hover:opacity-90"
            >
              + Log {formatINR(unloggedGoals[0].monthlyTarget ?? 1000)}
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills + New Goal Trigger */}
      <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              ['all', 'All Goals'],
              ['need_to_buy', 'Need to Buy'],
              ['investment', 'Investments'],
              ['savings', 'Savings'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cn(
                'px-3.5 py-1.5 rounded-full font-label text-[12px] font-semibold border transition-colors',
                filter === id
                  ? 'bg-savings-container text-on-savings-container border-savings/50'
                  : 'bg-surface-container text-on-surface-variant border-outline',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-savings text-on-savings font-label text-[12px] font-semibold hover:opacity-90"
        >
          <Plus className="w-3.5 h-3.5" />
          New Goal
        </button>
      </div>

      {/* Main Split: Goals Grid (left) + Activity Feed (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        <section className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 content-start auto-rows-max min-h-0 overflow-y-auto">
          {filteredGoals.map((goal) => {
            const saved = getGoalSavedAmount(goal.id, transactions);
            const pct = Math.min(100, Math.round((saved / goal.targetAmount) * 100));
            const res = resolutions.find((r) => r.id === goal.resolutionId);
            const monthOk = hasSavedThisMonth(goal.id, transactions, now);

            return (
              <article
                key={goal.id}
                className="bento-glass rounded-[24px] bg-surface-container border border-outline p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="px-2 py-0.5 rounded-full bg-savings-container text-on-savings-container font-mono text-[10px] uppercase">
                      {CATEGORY_LABELS[goal.category]}
                    </span>
                    {res && (
                      <span className="px-2 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px] uppercase">
                        #{res.categoryTag}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[12px] text-savings tabular-nums">{pct}%</span>
                </div>

                <div>
                  <h3 className="font-title text-[16px] font-bold text-on-surface truncate">
                    {goal.name}
                  </h3>
                  <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                    {formatINR(saved)} / {formatINR(goal.targetAmount)}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-savings transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-on-surface-muted">
                    {goal.monthlyTarget ? `${formatINR(goal.monthlyTarget)}/mo` : 'Optional'} ·{' '}
                    {monthOk ? 'Saved ✓' : 'Pending'}
                  </span>
                  <button
                    type="button"
                    onClick={() => addSavingsDeposit(goal.id, 1000, 'Quick +₹1,000')}
                    className="px-2.5 py-1 rounded-full bg-savings-container text-on-savings-container font-label text-[11px] font-semibold hover:opacity-90 active:scale-95 transition-transform"
                  >
                    + ₹1,000
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <aside className="lg:col-span-4 bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3 min-h-0">
          <div className="shrink-0">
            <span className="font-mono text-[11px] text-savings uppercase block">
              ACTIVITY FEED
            </span>
            <h2 className="font-title text-[17px] font-bold text-on-surface">Recent Deposits</h2>
          </div>
          <div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 pr-1">
            {transactions
              .filter((t) => !t.deletedAt)
              .slice(0, 10)
              .map((tx) => {
                const goal = savingsGoals.find((g) => g.id === tx.goalId);
                return (
                  <div
                    key={tx.id}
                    className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex items-center justify-between gap-2 shrink-0"
                  >
                    <div className="min-w-0">
                      <span className="font-title text-[13px] font-semibold text-on-surface block truncate">
                        {goal?.name ?? 'Goal'}
                      </span>
                      <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                        {tx.source === 'notification' ? 'UPI' : 'MANUAL'} · {tx.note ?? ''}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] text-savings font-semibold tabular-nums shrink-0">
                      +{formatINR(tx.amount)}
                    </span>
                  </div>
                );
              })}
          </div>
        </aside>
      </div>

      {/* Add Goal Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowNewModal(false)}
        >
          <form
            onSubmit={handleCreateGoal}
            onClick={(e) => e.stopPropagation()}
            className="bento-glass w-full max-w-md rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-on-surface">
                New Financial Goal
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Goal name (e.g., Sony Lens, SIP)"
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SavingsCategory)}
                className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2 text-[13px] text-on-surface"
              >
                <option value="need_to_buy">Need to Buy</option>
                <option value="investment">Investment</option>
                <option value="savings">Savings</option>
              </select>
              <select
                value={resId}
                onChange={(e) => setResId(e.target.value)}
                className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2 text-[13px] text-on-surface-variant"
              >
                <option value="">Link Resolution (optional)</option>
                {resolutions
                  .filter((r) => !r.deletedAt)
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      #{r.categoryTag}
                    </option>
                  ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Target ₹"
                className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2 text-[13px] text-on-surface"
              />
              <input
                type="number"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                placeholder="Monthly target ₹"
                className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2 text-[13px] text-on-surface"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-savings text-on-savings font-label text-[13px] font-semibold"
            >
              Create Goal
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
