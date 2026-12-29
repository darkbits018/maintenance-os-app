import { useRef, useState } from 'react';
import { ArrowUp, PiggyBank, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  getDailyCompletionStats,
  getGoalSavedAmount,
  getHabitStreak,
  getScheduledHabitsForDate,
} from '@/store/selectors';
import { formatINR, getWeekStartDate, toLocalDateKey } from '@/lib/utils';
import { HabitRow } from '@/components/ui/HabitRow';
import { RadialRing } from '@/components/ui/RadialRing';

type EmbeddedCard =
  | { type: 'today_summary' }
  | { type: 'habit_added'; title: string; habitId?: string }
  | { type: 'savings_updated'; goalId: string; amount: number }
  | { type: 'resolution_added'; title: string; tag: string }
  | { type: 'shopping_list' };

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  card?: EmbeddedCard;
}

const SUGGESTIONS = [
  'Add jogging 10 mins to daily task',
  'Log ₹1,000 to Camera',
  'Show my today progress',
  'Add learn Rust to resolutions',
  "What's on my shopping list?",
];

export function AiCoachView() {
  const {
    habits,
    habitLogs,
    savingsGoals,
    transactions,
    currentWeekShoppingList,
    toggleHabitToday,
    addHabit,
    addSavingsDeposit,
    addResolution,
    setShoppingItemStatus,
  } = useAppStore();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: 'Tell me what to add, log, or check—I can update your habits, savings, resolutions, and shopping list using live interactive cards right here.',
      card: { type: 'today_summary' },
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const weekStart = getWeekStartDate(now);

  const handleSend = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };

    const lower = text.toLowerCase();
    let reply: ChatMessage;

    // 1. Add habit / daily task
    const habitMatch = text.match(/add\s+(.+?)\s+(?:to\s+)?(?:daily\s*tasks?|habits?)/i);
    if (habitMatch) {
      const title = habitMatch[1].trim();
      const formatted = title.charAt(0).toUpperCase() + title.slice(1);
      addHabit(formatted, 127, null);
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Added "${formatted}" to your daily tasks. You can tick it off right here:`,
        card: { type: 'habit_added', title: formatted },
      };
    }
    // 2. Log savings deposit
    else if (/(log|save|add)\s+₹?\s*([\d,]+)/i.test(text)) {
      const amtMatch = text.match(/(?:log|save|add)\s+₹?\s*([\d,]+)/i);
      const amount = Number((amtMatch?.[1] ?? '1000').replace(/,/g, '')) || 1000;
      const matchedGoal =
        savingsGoals.find(
          (g) => !g.deletedAt && lower.includes(g.name.toLowerCase().split(' ')[0]),
        ) ?? savingsGoals.find((g) => !g.deletedAt);

      if (matchedGoal) {
        addSavingsDeposit(matchedGoal.id, amount, 'AI Assistant');
        reply = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: `Logged ${formatINR(amount)} toward ${matchedGoal.name}:`,
          card: { type: 'savings_updated', goalId: matchedGoal.id, amount },
        };
      } else {
        reply = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'No active savings goals found yet. Create one in the Savings tab first.',
        };
      }
    }
    // 3. Add resolution
    else if (/add\s+(.+?)\s+to\s+(?:2026\s+)?resolutions?/i.test(text)) {
      const resMatch = text.match(/add\s+(.+?)\s+to\s+(?:2026\s+)?resolutions?/i);
      const title = (resMatch?.[1] ?? text).trim();
      const formatted = title.charAt(0).toUpperCase() + title.slice(1);
      addResolution(formatted, 'Personal');
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Added "${formatted}" to your 2026 Resolutions:`,
        card: { type: 'resolution_added', title: formatted, tag: 'Personal' },
      };
    }
    // 4. Shopping list
    else if (lower.includes('shopping') || lower.includes('grocery') || lower.includes('buy')) {
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: 'Here is your auto-combined weekly shopping list—tap items to mark them Bought:',
        card: { type: 'shopping_list' },
      };
    }
    // 5. Today summary / fallback
    else {
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: 'Here is your live Today telemetry. Try asking me to add a habit, log a deposit, add a resolution, or show your shopping list.',
        card: { type: 'today_summary' },
      };
    }

    setMessages((prev) => [...prev, userMsg, reply]);
    if (!rawText) setInput('');
    setTimeout(() => bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' }), 50);
  };

  const renderCard = (card: EmbeddedCard) => {
    if (card.type === 'today_summary') {
      const stats = getDailyCompletionStats(habits, habitLogs, now);
      const scheduled = getScheduledHabitsForDate(habits, now);
      return (
        <div className="mt-3 rounded-2xl bg-surface-container border border-outline p-4 flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <RadialRing pct={stats.pct} subLabel={`${stats.completed}/${stats.total}`} size={78} />
            <div>
              <span className="font-mono text-[10px] text-habit uppercase block">
                LIVE TODAY TELEMETRY
              </span>
              <span className="font-title text-[16px] font-bold text-on-surface">
                {stats.pct}% Daily Habits Completed
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {scheduled.slice(0, 4).map((h) => {
              const done = habitLogs.some(
                (l) => !l.deletedAt && l.habitId === h.id && l.logDate === todayKey && l.completed,
              );
              return (
                <HabitRow
                  key={h.id}
                  title={h.title}
                  completed={done}
                  streak={getHabitStreak(h, habitLogs, now)}
                  weekDots={[true, true, true, true, true, true, done]}
                  onToggle={() => toggleHabitToday(h.id, todayKey)}
                />
              );
            })}
          </div>
        </div>
      );
    }

    if (card.type === 'habit_added') {
      const matched = habits.find((h) => !h.deletedAt && h.title === card.title);
      const done = matched
        ? habitLogs.some(
            (l) => !l.deletedAt && l.habitId === matched.id && l.logDate === todayKey && l.completed,
          )
        : false;
      return (
        <div className="mt-3 rounded-2xl bg-surface-container border border-habit/40 p-3">
          {matched && (
            <HabitRow
              title={matched.title}
              completed={done}
              streak={getHabitStreak(matched, habitLogs, now)}
              weekDots={[false, false, false, false, false, false, done]}
              onToggle={() => toggleHabitToday(matched.id, todayKey)}
            />
          )}
        </div>
      );
    }

    if (card.type === 'savings_updated') {
      const goal = savingsGoals.find((g) => g.id === card.goalId);
      if (!goal) return null;
      const saved = getGoalSavedAmount(goal.id, transactions);
      const pct = Math.min(100, Math.round((saved / goal.targetAmount) * 100));
      return (
        <div className="mt-3 rounded-2xl bg-surface-container border border-savings/40 p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-title text-[15px] font-bold text-on-surface">
              <PiggyBank className="w-4 h-4 text-savings" />
              {goal.name}
            </span>
            <span className="font-mono text-[12px] text-savings tabular-nums">
              {formatINR(saved)} / {formatINR(goal.targetAmount)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
            <div className="h-full rounded-full bg-savings" style={{ width: `${pct}%` }} />
          </div>
        </div>
      );
    }

    if (card.type === 'resolution_added') {
      return (
        <div className="mt-3 rounded-2xl bg-surface-container border border-resolution/40 p-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-title text-[15px] font-bold text-on-surface">
            <Star className="w-4 h-4 text-resolution" />
            {card.title}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px] uppercase">
            {card.tag}
          </span>
        </div>
      );
    }

    if (card.type === 'shopping_list') {
      return (
        <div className="mt-3 rounded-2xl bg-surface-container border border-meal/40 p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 font-mono text-[11px] text-meal uppercase">
            <ShoppingBag className="w-3.5 h-3.5" />
            Weekly Shopping List
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {currentWeekShoppingList.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setShoppingItemStatus(
                    weekStart,
                    item.ingredientName,
                    item.unit,
                    item.status === 'bought' ? 'needed' : 'bought',
                  )
                }
                className="rounded-xl bg-surface-container-highest border border-outline px-3 py-2 flex items-center justify-between text-left"
              >
                <span className="font-body text-[13px] text-on-surface capitalize">
                  {item.ingredientName} ({item.totalQuantity} {item.unit})
                </span>
                <span className="font-mono text-[10px] text-meal uppercase">
                  {item.status === 'bought' ? 'BOUGHT ✓' : 'BUY'}
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full min-h-0 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="bento-glass review-glow rounded-[28px] bg-surface-container border border-outline px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-review-container text-on-review-container">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <span className="font-mono text-[10px] text-review uppercase block">
              INTERACTIVE ASSISTANT
            </span>
            <h1 className="font-title text-[19px] font-bold text-on-surface">
              Maintenance OS AI
            </h1>
          </div>
        </div>
        <span className="font-mono text-[11px] text-on-surface-muted uppercase">
          IN-CHAT LIVE COMPONENTS
        </span>
      </div>

      {/* Chat Messages */}
      <div className="bento-glass rounded-[28px] bg-surface-container border border-outline p-5 flex-1 min-h-0 overflow-y-auto flex flex-col gap-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              msg.role === 'user'
                ? 'self-end max-w-xl rounded-2xl bg-surface-container-highest border border-outline px-4 py-3'
                : 'self-start w-full max-w-2xl rounded-2xl bg-surface-container-high border border-outline px-4 py-3.5'
            }
          >
            <span className="font-mono text-[10px] text-on-surface-muted uppercase block mb-1">
              {msg.role === 'user' ? 'YOU' : 'MAINTENANCE OS'}
            </span>
            <p className="font-body text-[14px] text-on-surface">{msg.text}</p>
            {msg.card && renderCard(msg.card)}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompt Chips + Input */}
      <div className="flex flex-col gap-2.5 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSend(s)}
              className="px-3.5 py-1.5 rounded-full bg-surface-container border border-outline hover:border-review/60 font-label text-[12px] text-on-surface-variant whitespace-nowrap transition-colors"
            >
              “{s}”
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="rounded-full bg-surface-container border border-outline focus-within:border-review/60 p-1.5 pl-5 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI: e.g., Add jogging 10 mins to daily task..."
            className="flex-1 bg-transparent text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="w-9 h-9 rounded-full bg-review text-on-review flex items-center justify-center hover:bg-review-ember transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
