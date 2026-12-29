import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HabitRowProps {
  title: string;
  completed: boolean;
  streak: number;
  weekDots: boolean[];
  resolutionTag?: string | null;
  onToggle: () => void;
}

export function HabitRow({
  title,
  completed,
  streak,
  weekDots,
  resolutionTag,
  onToggle,
}: HabitRowProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={completed}
      className={cn(
        'w-full rounded-2xl bg-surface-container-highest border px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-all duration-100 active:scale-[0.985]',
        completed ? 'border-habit/40' : 'border-outline hover:border-habit/60',
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            'w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150',
            completed
              ? 'bg-habit text-on-habit'
              : 'border-2 border-outline-variant bg-transparent',
          )}
        >
          {completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
        </span>
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn(
              'font-title text-[15px] font-semibold truncate',
              completed ? 'text-on-surface' : 'text-on-surface-variant',
            )}
          >
            {title}
          </span>
          {resolutionTag && (
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-resolution-container text-on-resolution-container font-mono text-[10px] uppercase shrink-0">
              #{resolutionTag}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div className="flex items-center gap-1" aria-label="7 day streak">
          {weekDots.map((dot, idx) => (
            <span
              key={idx}
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                dot
                  ? idx === weekDots.length - 1
                    ? 'bg-habit-cyan'
                    : 'bg-habit'
                  : 'bg-outline-variant',
              )}
            />
          ))}
        </div>
        <span
          className={cn(
            'font-mono text-[12px] tabular-nums w-8 text-right',
            completed ? 'text-habit' : 'text-on-surface-muted',
          )}
        >
          {streak}d
        </span>
      </div>
    </button>
  );
}
