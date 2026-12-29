import { useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

export function AuthView() {
  const { signIn, timezone, setTimezone } = useAppStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('abhay@maintenance.os');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    signIn(email.trim());
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-surface">
      <div className="bento-glass hero-glow w-full max-w-md rounded-[28px] bg-surface-container border border-outline p-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-surface-container-high border border-outline text-habit">
              <LayoutGrid className="w-4 h-4" />
            </span>
            <span className="font-mono text-[12px] text-on-surface uppercase tracking-wider">
              MAINTENANCE OS
            </span>
          </div>
          <div className="inline-flex p-1 rounded-full bg-surface-container-highest border border-outline">
            {(['signin', 'signup'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  'px-3 py-1 rounded-full font-label text-[11px] font-semibold',
                  mode === m ? 'bg-on-surface text-surface' : 'text-on-surface-muted',
                )}
              >
                {m === 'signin' ? 'Sign In' : 'Create'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1 className="font-display text-[44px] leading-none text-on-surface uppercase">
            {mode === 'signin' ? 'WELCOME BACK' : 'START YOUR OS'}
          </h1>
          <p className="font-body text-[13px] text-on-surface-muted mt-1">
            Local-first personal OS synced across Desktop, Web & Android.
          </p>
        </div>

        <button
          type="button"
          onClick={() => signIn(email || 'google-user@maintenance.os')}
          className="w-full py-2.5 px-4 rounded-full bg-on-surface text-surface font-label text-[13px] font-semibold hover:opacity-90 transition-opacity"
        >
          Continue with Google
        </button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-outline" />
          <span className="font-mono text-[10px] text-on-surface-muted uppercase">OR EMAIL</span>
          <div className="h-px flex-1 bg-outline" />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (Argon2id protected)"
            className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[14px] text-on-surface"
          />
          {mode === 'signup' && (
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="rounded-xl bg-surface-container-highest border border-outline px-3.5 py-2.5 text-[13px] text-on-surface-variant"
            >
              <option value="Asia/Kolkata">Asia/Kolkata — Midnight Reset 00:00</option>
              <option value="America/New_York">America/New_York — Midnight Reset 00:00</option>
              <option value="Europe/London">Europe/London — Midnight Reset 00:00</option>
            </select>
          )}
          <button
            type="submit"
            className="mt-1 w-full py-2.5 px-4 rounded-full bg-habit text-on-habit font-label text-[13px] font-semibold hover:opacity-90"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
