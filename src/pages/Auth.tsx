import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackgroundRippleEffect } from "../components/background-ripple.tsx";

type Mode = 'login' | 'signup';

type AuthResponse = {
  token?: string;
  message?: string;
};

const API_BASE = 'https://typeduel-4.onrender.com';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export default function Auth() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    const e = email.trim();
    return e.length > 3 && e.includes('@') && password.length >= 6;
  }, [email, password]);

  async function submit() {
    if (!canSubmit || loading) return;
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/signup';
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json().catch(() => ({}))) as AuthResponse;

      if (!res.ok) {
        setError(data.message || 'Request failed');
        return;
      }

      if (mode === 'signup') {
        setNotice(data.message || 'Account created. You can log in now.');
        setMode('login');
        return;
      }

      if (data.token) {
        localStorage.setItem('typeduel_token', data.token);
        navigate('/lobby');
        return;
      }

      setError('Login succeeded but no token returned.');
    } catch {
      setError('Network error. Is the backend running on port 3000?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0f0f0f] text-zinc-100">
     <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
  {/* Aurora Background Effect */}
  <div
    className="absolute -inset-[30%] opacity-60 blur-3xl"
    style={{
      animation: 'td-aurora 14s ease-in-out infinite',
      background:
        'radial-gradient(45% 40% at 25% 30%, rgba(59,130,246,0.2), transparent 60%), radial-gradient(40% 35% at 75% 55%, rgba(255,255,255,0.08), transparent 62%)',
    }}
  />

  {/* Grid */}
  <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:72px_72px]" />

  {/* Dark fade */}
  <div className="absolute inset-0 bg-[radial-gradient(80%_75%_at_50%_100%,rgba(0,0,0,0),rgba(0,0,0,0.75)_70%,rgba(0,0,0,0.95))]" />

  {/* Ripple (NEW) - Moved after dark fade to be visible */}
  <div className="absolute inset-0 z-0">
    <BackgroundRippleEffect />
  </div>
</div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-16">
        <section className="w-full max-w-lg">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-7 shadow-[0_40px_140px_-70px_rgba(59,130,246,0.35)] backdrop-blur-xl sm:p-10">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="td-mono text-[11px] tracking-wide text-zinc-400 hover:text-zinc-200 transition"
              >
                ← BACK
              </button>
              <div className="td-mono text-[11px] tracking-wide text-zinc-500">
                {mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
              </div>
            </div>

            <h1 className="mt-6 text-3xl sm:text-4xl font-semibold tracking-tight">
              {mode === 'login' ? 'Login' : 'Sign up'}
            </h1>
            <p className="mt-2 text-zinc-400">
              {mode === 'login'
                ? 'Enter your credentials to jump into the lobby.'
                : 'Pick an email and password to start racing.'}
            </p>

            <div className="mt-7 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className={cx(
                  'rounded-xl px-3 py-2 text-sm font-semibold transition',
                  mode === 'login'
                    ? 'bg-white/10 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200',
                )}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setNotice(null);
                }}
                className={cx(
                  'rounded-xl px-3 py-2 text-sm font-semibold transition',
                  mode === 'signup'
                    ? 'bg-white/10 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200',
                )}
              >
                Sign up
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <label className="block">
                <span className="td-mono text-[11px] tracking-wide text-zinc-500">
                  EMAIL
                </span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={cx(
                    'mt-2 w-full rounded-2xl border bg-black/20 px-4 py-3',
                    'border-white/10 text-zinc-100 placeholder:text-zinc-600',
                    'outline-none transition',
                    'focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20',
                  )}
                />
              </label>

              <label className="block">
                <span className="td-mono text-[11px] tracking-wide text-zinc-500">
                  PASSWORD
                </span>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                  className={cx(
                    'mt-2 w-full rounded-2xl border bg-black/20 px-4 py-3',
                    'border-white/10 text-zinc-100 placeholder:text-zinc-600',
                    'outline-none transition',
                    'focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20',
                  )}
                />
                <div className="mt-2 text-xs text-zinc-500">
                  Minimum 6 characters.
                </div>
              </label>
            </div>

            {(error || notice) && (
              <div
                className={cx(
                  'mt-5 rounded-2xl border px-4 py-3 text-sm',
                  error
                    ? 'border-red-500/30 bg-red-500/10 text-red-200'
                    : 'border-blue-500/30 bg-blue-500/10 text-zinc-100',
                )}
              >
                {error || notice}
              </div>
            )}

            <button
              type="button"
              disabled={!canSubmit || loading}
              onClick={submit}
              className={cx(
                'mt-6 relative isolate overflow-hidden w-full rounded-2xl px-6 py-3.5',
                'font-semibold text-[15px] tracking-wide',
                'transition duration-200 ease-out',
                !canSubmit || loading
                  ? 'bg-white/8 text-zinc-500 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-400 shadow-[0_16px_44px_-20px_rgba(59,130,246,0.9)]',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f]',
                !canSubmit || loading ? '' : 'active:translate-y-px',
              )}
            >
              {!canSubmit || loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span
                    className="inline-block h-4 w-4 rounded-full border-2 border-white/20 border-t-white/70"
                    style={{ animation: loading ? 'spin 900ms linear infinite' : undefined }}
                  />
                  {loading ? 'Please wait…' : 'Enter valid credentials'}
                </span>
              ) : (
                <span className="inline-flex items-center justify-center gap-2">
                  {mode === 'login' ? 'Login' : 'Create account'}
                  <span aria-hidden="true">→</span>
                </span>
              )}
            </button>

            <div className="mt-6 text-center text-sm text-zinc-400">
              {mode === 'login' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    className="text-zinc-100 hover:text-white underline underline-offset-4 decoration-white/20 hover:decoration-white/40 transition"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-zinc-100 hover:text-white underline underline-offset-4 decoration-white/20 hover:decoration-white/40 transition"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

