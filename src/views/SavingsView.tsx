import { useState } from 'react';
import { Bell, Plus, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getGoalSavedAmount, hasSavedThisMonth } from '@/store/selectors';
import { SavingsCategory } from '@/types/models';
import { cn, formatINR } from '@/lib/utils';

const CATEGORY_META: Record<
  SavingsCategory,
  { label: string; badgeClass: string; textClass: string; barClass: string; btnClass: string }
> = {
  need_to_buy: {
    label: 'Need to Buy',
    badgeClass: 'bg-savings-container text-on-savings-container',
    textClass: 'text-savings',
    barClass: 'bg-savings',
    btnClass: 'bg-savings-container text-on-savings-container',
  },
  investment: {
    label: 'Investment',
    badgeClass: 'bg-habit-container text-habit',
    textClass: 'text-habit',
    barClass: 'bg-habit',
    btnClass: 'bg-habit-container text-habit',
  },
  savings: {
    label: 'Savings',
    badgeClass: 'bg-surface-container-highest border border-outline text-habit-cyan',
    textClass: 'text-habit-cyan',
    barClass: 'bg-habit-cyan',
    btnClass: 'bg-surface-container-highest border border-outline text-on-surface hover:border-habit-cyan',
  },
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
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SavingsCategory>('need_to_buy');
  const [target, setTarget] = useState('25000');
  const [monthly, setMonthly] = useState('2500');
  const [resId, setResId] = useState('');
  const [depositGoalId, setDepositGoalId] = useState('');
  const [depositAmount, setDepositAmount] = useState('1000');
  const [depositNote, setDepositNote] = useState('');

  const now = new Date();
  const activeGoals = savingsGoals.filter((g) => !g.deletedAt);
  const filteredGoals = activeGoals.filter((g) => filter === 'all' || g.category === filter);

  const totalSaved = activeGoals.reduce((sum, g) => sum + getGoalSavedAmount(g.id, transactions), 0);
  const totalTarget = activeGoals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  const monthlyTargetTotal = activeGoals.reduce((sum, g) => sum + (g.monthlyTarget ?? 0), 0);
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthlyLoggedTotal = transactions
    .filter((t) => !t.deletedAt && t.amount > 0 && t.transactedAt.startsWith(monthPrefix))
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyPct =
    monthlyTargetTotal > 0 ? Math.min(100, Math.round((monthlyLoggedTotal / monthlyTargetTotal) * 100)) : 0;

  const unloggedGoals = activeGoals.filter((g) => !hasSavedThisMonth(g.id, transactions, now));

  // Allocation breakdown across categories
  const sumByCat = (cat: SavingsCategory) =>
    activeGoals
      .filter((g) => g.category === cat)
      .reduce((s, g) => s + getGoalSavedAmount(g.id, transactions), 0);
  const investSum = sumByCat('investment');
  const savingsSum = sumByCat('savings');
  const buySum = sumByCat('need_to_buy');
  const allocTotal = Math.max(1, investSum + savingsSum + buySum);
  const investPct = Math.round((investSum / allocTotal) * 100);
  const savingsPct = Math.round((savingsSum / allocTotal) * 100);
  const buyPct = Math.max(0, 100 - investPct - savingsPct);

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

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = depositGoalId || activeGoals[0]?.id;
    const amt = Number(depositAmount);
    if (!targetId || !amt) return;
    addSavingsDeposit(targetId, amt, depositNote.trim() || 'Manual deposit');
    setDepositNote('');
    setShowDepositModal(false);
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0">
      {/* Top Unified Telemetry Strip + Filter Bar */}
      <section
        aria-label="Financial Telemetry"
        className="bento-glass savings-glow rounded-[28px] bg-surface-container border border-outline px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shrink-0"
      >
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="font-mono text-[10px] text-savings uppercase block">
              TOTAL SAVED & INVESTED
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[38px] leading-none text-on-surface tabular-nums">
                {formatINR(totalSaved)}
              </span>
              <span className="font-mono text-[12px] text-on-surface-muted tabular-nums">
                / {formatINR(totalTarget)} ({totalPct}%)
              </span>
            </div>
          </div>

          <div className="hidden sm:flex flex-col gap-1.5 w-56 pl-6 border-l border-outline">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                MONTHLY TARGET
              </span>
              <span className="font-mono text-[11px] text-savings tabular-nums">
                {formatINR(monthlyLoggedTotal)} / {formatINR(monthlyTargetTotal)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-savings transition-all duration-300"
                style={{ width: `${monthlyPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label="Filter goals">
            {(
              [
                ['all', 'All'],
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
                  'whitespace-nowrap px-3 py-1 rounded-full font-label text-[12px] font-semibold border transition-colors',
                  filter === id
                    ? 'bg-savings-container text-on-savings-container border-savings/50'
                    : 'bg-surface-container-highest border-outline text-on-surface-variant hover:text-on-surface',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full bg-surface-container-highest border border-outline text-on-surface font-label text-[12px] font-semibold hover:border-savings"
          >
            + New Goal
          </button>
          <button
            type="button"
            onClick={() => {
              setDepositGoalId(activeGoals[0]?.id ?? '');
              setShowDepositModal(true);
            }}
            className="whitespace-nowrap shrink-0 px-4 py-1.5 rounded-full bg-savings text-on-savings font-label text-[12px] font-semibold hover:opacity-90 active:scale-95 transition-transform"
          >
            + Add Deposit
          </button>
        </div>
      </section>

      {/* 25th-of-Month Compact Amber Reminder Banner */}
      {unloggedGoals.length > 0 && (
        <section
          aria-label="Monthly savings reminder"
          className="rounded-2xl bg-savings-container border border-savings px-5 py-2 flex items-center justify-between gap-4 shrink-0"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-surface-container text-savings shrink-0">
              <Bell className="w-3.5 h-3.5" />
            </span>
            <p className="font-body text-[13px] text-on-savings-container">
              <strong className="font-semibold">25th Reminder:</strong> You haven’t logged a
              saving for {unloggedGoals[0].name} this month.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              addSavingsDeposit(
                unloggedGoals[0].id,
                unloggedGoals[0].monthlyTarget ?? 1000,
                'Monthly check-in',
              )
            }
            className="px-3.5 py-1 rounded-full bg-savings text-on-savings font-label text-[12px] font-semibold hover:opacity-90 active:scale-95 transition-transform shrink-0"
          >
            + Log Now
          </button>
        </section>
      )}

      {/* Main 12-Column Dense Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* Left 8 cols: 2-column Goal Cards (odd last card spans 2 cols) */}
        <section className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-3 content-start auto-rows-max overflow-y-auto min-h-0">
          {filteredGoals.map((goal, idx) => {
            const saved = getGoalSavedAmount(goal.id, transactions);
            const pct = Math.min(100, Math.round((saved / goal.targetAmount) * 100));
            const res = resolutions.find((r) => r.id === goal.resolutionId);
            const meta = CATEGORY_META[goal.category];
            const isOddLast = filteredGoals.length % 2 === 1 && idx === filteredGoals.length - 1;
            const monthOk = hasSavedThisMonth(goal.id, transactions, now);

            return (
              <article
                key={goal.id}
                className={cn(
                  'bento-glass rounded-[28px] bg-surface-container border p-5 flex justify-between gap-4',
                  isOddLast
                    ? 'md:col-span-2 flex-row items-center border-savings/60'
                    : 'flex-col border-outline',
                )}
              >
                <div className={cn('flex flex-col gap-2', isOddLast && 'flex-1')}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase',
                            meta.badgeClass,
                          )}
                        >
                          {meta.label}
                        </span>
                        {res && (
                          <span className="px-2.5 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px]">
                            #{res.categoryTag}
                          </span>
                        )}
                        {!monthOk && isOddLast && (
                          <span className="font-mono text-[10px] text-savings uppercase">
                            ₹0 LOGGED THIS MONTH
                          </span>
                        )}
                      </div>
                      <h2 className="font-title text-[18px] font-bold text-on-surface mt-1.5">
                        {goal.name}
                      </h2>
                    </div>

                    {!isOddLast && (
                      <button
                        type="button"
                        onClick={() => addSavingsDeposit(goal.id, 1000, 'Quick +₹1,000')}
                        className={cn(
                          'px-3 py-1 rounded-full font-label text-[12px] font-semibold hover:opacity-90 active:scale-95 transition-transform shrink-0',
                          meta.btnClass,
                        )}
                      >
                        + Add
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between">
                      <span
                        className={cn(
                          'font-display text-[32px] leading-none tabular-nums',
                          meta.textClass,
                        )}
                      >
                        {formatINR(saved)}
                      </span>
                      <span className="font-mono text-[12px] text-on-surface-muted tabular-nums">
                        / {formatINR(goal.targetAmount)} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-300', meta.barClass)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {isOddLast && (
                  <button
                    type="button"
                    onClick={() => addSavingsDeposit(goal.id, 1000, 'Quick +₹1,000')}
                    className="px-4 py-2 rounded-full bg-savings text-on-savings font-label text-[12px] font-semibold hover:opacity-90 shrink-0"
                  >
                    + Add ₹1,000
                  </button>
                )}
              </article>
            );
          })}
        </section>

        {/* Right Sidebar (4 cols): Recent Transactions + Monthly Allocation Summary */}
        <aside className="lg:col-span-4 flex flex-col gap-3 min-h-0">
          <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-3 flex-1 min-h-0">
            <header className="flex items-center justify-between gap-2 shrink-0">
              <div>
                <span className="font-mono text-[10px] text-savings uppercase block">
                  ACTIVITY FEED
                </span>
                <h2 className="font-title text-[18px] font-bold text-on-surface">
                  Recent Transactions
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-habit-container text-habit font-mono text-[10px] uppercase">
                UPI ON
              </span>
            </header>

            <div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0">
              {transactions
                .filter((t) => !t.deletedAt)
                .slice(0, 8)
                .map((tx) => {
                  const goal = savingsGoals.find((g) => g.id === tx.goalId);
                  const meta = goal ? CATEGORY_META[goal.category] : CATEGORY_META.need_to_buy;
                  return (
                    <div
                      key={tx.id}
                      className="rounded-2xl bg-surface-container-highest border border-outline p-3 flex items-center justify-between gap-2 shrink-0"
                    >
                      <div className="min-w-0">
                        <span className="font-title text-[14px] font-semibold text-on-surface block truncate">
                          {goal?.name ?? 'Goal'}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[10px] uppercase mt-0.5',
                            tx.source === 'notification'
                              ? 'bg-habit-container text-habit'
                              : 'bg-surface-container border border-outline text-on-surface-variant',
                          )}
                        >
                          {tx.source === 'notification' ? 'UPI Notification' : 'Manual'}
                        </span>
                      </div>
                      <span
                        className={cn(
                          'font-mono text-[13px] font-semibold tabular-nums shrink-0',
                          meta.textClass,
                        )}
                      >
                        +{formatINR(tx.amount)}
                      </span>
                    </div>
                  );
                })}
            </div>
          </article>

          {/* Monthly Allocation Summary */}
          <article className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex flex-col gap-2.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-on-surface-muted uppercase">
                PORTFOLIO ALLOCATION
              </span>
              <span className="font-mono text-[11px] text-savings tabular-nums">
                {formatINR(totalSaved)} TOTAL
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden flex gap-0.5">
              <div className="h-full bg-habit" style={{ width: `${investPct}%` }} />
              <div className="h-full bg-habit-cyan" style={{ width: `${savingsPct}%` }} />
              <div className="h-full bg-savings" style={{ width: `${buyPct}%` }} />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-habit">{investPct}% INVEST</span>
              <span className="text-habit-cyan">{savingsPct}% SAVINGS</span>
              <span className="text-savings">{buyPct}% BUY</span>
            </div>
          </article>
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

      {/* Add Deposit Modal */}
      {showDepositModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowDepositModal(false)}
        >
          <form
            onSubmit={handleDepositSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bento-glass w-full max-w-md rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-on-surface">Add Deposit</h2>
              <button
                type="button"
                onClick={() => setShowDepositModal(false)}
                className="text-on-surface-muted hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={depositGoalId}
              onChange={(e) => setDepositGoalId(e.target.value)}
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
            >
              {activeGoals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="Amount (₹)"
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
            />
            <input
              type="text"
              value={depositNote}
              onChange={(e) => setDepositNote(e.target.value)}
              placeholder="Note (optional)"
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-savings text-on-savings font-label text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Log Deposit
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
