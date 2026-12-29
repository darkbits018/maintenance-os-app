import { useRef, useState } from 'react';
import { PiggyBank, Send, ShoppingBag, Sparkles, Star } from 'lucide-react';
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
  | { type: 'habit_added'; title: string }
  | { type: 'savings_updated'; goalId: string; amount: number }
  | { type: 'resolution_added'; title: string; tag: string }
  | { type: 'shopping_list' };

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  badge?: string;
  badgeColor?: 'habit' | 'savings' | 'resolution' | 'meal';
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
      text: 'Tell me what to add, log, or check—I update your habits, savings, resolutions, and shopping list with live interactive cards right here:',
      badge: 'TODAY TELEMETRY',
      badgeColor: 'habit',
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

    const habitMatch = text.match(/add\s+(.+?)\s+(?:to\s+)?(?:daily\s*tasks?|habits?)/i);
    if (habitMatch) {
      const title = habitMatch[1].trim();
      const formatted = title.charAt(0).toUpperCase() + title.slice(1);
      addHabit(formatted, 127, null);
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: 'Added to your daily schedule. Tap to check it off right here:',
        badge: 'HABIT CREATED',
        badgeColor: 'habit',
        card: { type: 'habit_added', title: formatted },
      };
    } else if (/(log|save|add)\s+₹?\s*([\d,]+)/i.test(text)) {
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
          text: `Logged ${formatINR(amount)} deposit. Progress updated:`,
          badge: `+${formatINR(amount)} LOGGED`,
          badgeColor: 'savings',
          card: { type: 'savings_updated', goalId: matchedGoal.id, amount },
        };
      } else {
        reply = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'No active savings goals found yet. Create one in the Savings tab first.',
        };
      }
    } else if (/add\s+(.+?)\s+to\s+(?:2026\s+)?resolutions?/i.test(text)) {
      const resMatch = text.match(/add\s+(.+?)\s+to\s+(?:2026\s+)?resolutions?/i);
      const title = (resMatch?.[1] ?? text).trim();
      const formatted = title.charAt(0).toUpperCase() + title.slice(1);
      addResolution(formatted, 'Personal');
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: `Added "${formatted}" to your 2026 Resolutions:`,
        badge: 'RESOLUTION ADDED',
        badgeColor: 'resolution',
        card: { type: 'resolution_added', title: formatted, tag: 'Personal' },
      };
    } else if (lower.includes('shopping') || lower.includes('grocery') || lower.includes('buy')) {
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: 'Here is your auto-combined weekly shopping list—tap items to mark them Bought:',
        badge: 'SHOPPING LIST',
        badgeColor: 'meal',
        card: { type: 'shopping_list' },
      };
    } else {
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: 'Here is your live Today telemetry. Ask me to add a habit, log a deposit, add a resolution, or check your shopping list.',
        badge: 'TODAY TELEMETRY',
        badgeColor: 'habit',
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
        <div className="rounded-2xl bg-surface-container border border-outline p-4 flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <RadialRing pct={stats.pct} subLabel={`${stats.completed}/${stats.total}`} size={72} />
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
      return matched ? (
        <HabitRow
          title={matched.title}
          completed={done}
          streak={getHabitStreak(matched, habitLogs, now)}
          weekDots={[false, false, false, false, false, false, done]}
          onToggle={() => toggleHabitToday(matched.id, todayKey)}
        />
      ) : null;
    }

    if (card.type === 'savings_updated') {
      const goal = savingsGoals.find((g) => g.id === card.goalId);
      if (!goal) return null;
      const saved = getGoalSavedAmount(goal.id, transactions);
      const pct = Math.min(100, Math.round((saved / goal.targetAmount) * 100));
      return (
        <div className="rounded-2xl bg-surface-container-highest border border-outline p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] text-savings uppercase block">
                NEED TO BUY / GOAL
              </span>
              <span className="inline-flex items-center gap-2 font-title text-[16px] font-bold text-on-surface">
                <PiggyBank className="w-4 h-4 text-savings" />
                {goal.name} — {formatINR(saved)} / {formatINR(goal.targetAmount)}
              </span>
            </div>
            <span className="font-mono text-[12px] text-savings tabular-nums">{pct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
            <div className="h-full rounded-full bg-savings" style={{ width: `${pct}%` }} />
          </div>
        </div>
      );
    }

    if (card.type === 'resolution_added') {
      return (
        <div className="rounded-2xl bg-surface-container-highest border border-outline p-4 flex items-center justify-between gap-3">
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
        <div className="rounded-2xl bg-surface-container-highest border border-outline p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 font-mono text-[10px] text-meal uppercase">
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
                className="rounded-xl bg-surface-container border border-outline px-3 py-2 flex items-center justify-between text-left"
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
    <div className="lg:h-full min-h-0 flex flex-col items-center justify-center">
      {/* Centered Dark Bento AI Workspace */}
      <section
        aria-label="Maintenance OS AI Workspace"
        className="bento-glass review-glow w-full max-w-4xl rounded-[28px] bg-surface-container border border-outline p-6 flex flex-col justify-between gap-4 flex-1 min-h-0"
      >
        {/* Workspace Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-review-container border border-review/40 text-on-review-container">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h1 className="font-title text-[19px] font-bold text-on-surface">
                Maintenance OS AI
              </h1>
              <span className="font-mono text-[11px] text-on-surface-muted uppercase">
                LOCAL-FIRST COMMAND & TELEMETRY AGENT
              </span>
            </div>
          </div>
          <span className="font-mono text-[10px] text-habit-cyan bg-habit-container/60 border border-habit/30 px-3 py-1.5 rounded-full uppercase">
            IN-CHAT LIVE COMPONENTS
          </span>
        </div>

        {/* Chat Thread */}
        <div className="flex flex-col gap-3.5 flex-1 min-h-0 overflow-y-auto py-1">
          {messages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-lg rounded-[24px] bg-surface-container-highest border border-outline-variant px-5 py-2.5">
                  <span className="font-body text-[14px] text-on-surface">{msg.text}</span>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="w-full max-w-2xl rounded-[24px] bg-surface-container-high border border-outline p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-body text-[14px] text-on-surface-variant">{msg.text}</span>
                    {msg.badge && (
                      <span className="font-mono text-[10px] text-habit uppercase shrink-0">
                        {msg.badge}
                      </span>
                    )}
                  </div>
                  {msg.card && renderCard(msg.card)}
                </div>
              </div>
            ),
          )}
          <div ref={bottomRef} />
        </div>

        {/* Bottom Quick-Prompt Chips & Input Bar */}
        <div className="flex flex-col gap-3 pt-3 border-t border-outline shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSend(s)}
                className="px-3.5 py-1.5 rounded-full bg-surface-container-highest border border-outline hover:border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-[12px] whitespace-nowrap transition-colors"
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
            className="flex items-center gap-3 rounded-full bg-surface-container-highest border border-outline p-1.5 pl-5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Maintenance OS to log habits, deposits, meals, or resolutions..."
              className="flex-1 bg-transparent border-0 focus:outline-none text-[14px] text-on-surface placeholder:text-on-surface-muted font-body"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-review text-on-review font-label text-[13px] font-semibold hover:bg-review-ember shadow-[0_0_20px_rgba(255,77,0,0.4)] shrink-0 transition-colors"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
