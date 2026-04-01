import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BallpitBackground from '../components/BallpitBackground';
import TextType from '../components/TextType/TextType';

type BlurInTextProps = {
  text: string;
  className?: string;
  staggerMs?: number;
};

function BlurInText({ text, className, staggerMs = 22 }: BlurInTextProps) {
  const [mounted, setMounted] = useState(false);
  const parts = useMemo(() => Array.from(text), [text]);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 50);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <span className={className} aria-label={text} role="text">
      {parts.map((part, i) => {
        if (part === ' ') return <span key={`ws-${i}`}>{part}</span>;

        const delayMs = i * staggerMs;
        return (
          <span
            key={`t-${i}`}
            className={[
              'inline-block will-change-[filter,opacity,transform] transition-[filter,opacity,transform]',
              'duration-600 ease-out',
              mounted
                ? 'opacity-100 blur-0 translate-y-0'
                : 'opacity-0 blur-md translate-y-1',
            ].join(' ')}
            style={{ transitionDelay: `${delayMs}ms` }}
          >
            {part}
          </span>
        );
      })}
    </span>
  );
}

function TypeDuelTitle() {
  return (
    <div className="inline-flex flex-col items-center">
      <div className="relative inline-flex items-center gap-4">
        <div
          aria-hidden="true"
          className="relative grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_18px_55px_-30px_rgba(59,130,246,0.8)]"
          style={{ animation: 'td-float 4.4s ease-in-out infinite' }}
        >
          <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(70%_70%_at_30%_20%,rgba(59,130,246,0.30),rgba(0,0,0,0)_60%)]" />
          <span className="relative text-xl text-zinc-100">⚔</span>
        </div>

        <div className="text-left leading-[0.92]">
          <BlurInText
            text="TYPE"
            className={[
              'td-mono td-outline block font-semibold',
              'text-5xl sm:text-6xl md:text-7xl',
              'tracking-[0.12em]',
            ].join(' ')}
          />
          <BlurInText
            text="DUEL"
            className={[
              'block font-extrabold',
              'text-6xl sm:text-7xl md:text-8xl',
              'tracking-[-0.04em]',
              'text-zinc-100',
              'drop-shadow-[0_28px_80px_rgba(0,0,0,0.55)]',
            ].join(' ')}
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-5 h-px w-[min(520px,86vw)] bg-gradient-to-r from-transparent via-blue-500/55 to-transparent"
      />
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 30);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0f0f0f] text-zinc-100 selection:bg-blue-500/30 selection:text-zinc-50">
      {/* React Bits-inspired "ballpit" backdrop (grey spheres). */}
      <BallpitBackground
        className="absolute inset-0 opacity-60 [filter:saturate(0)_contrast(1.08)]"
        ballCount={42}
        opacity={0.58}
      />

      {/* Animated aurora */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[35%] opacity-70 blur-3xl"
        style={{
          animation: 'td-aurora 14s ease-in-out infinite',
          background:
            'radial-gradient(40% 35% at 35% 35%, rgba(59,130,246,0.35), rgba(0,0,0,0) 60%), radial-gradient(35% 30% at 65% 55%, rgba(255,255,255,0.10), rgba(0,0,0,0) 62%), radial-gradient(30% 26% at 55% 25%, rgba(59,130,246,0.16), rgba(0,0,0,0) 60%)',
        }}
      />

      {/* Subtle grid + vignette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:64px_64px]" />
        <div className="absolute inset-0 bg-[radial-gradient(55%_55%_at_50%_15%,rgba(59,130,246,0.18),rgba(0,0,0,0)_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(80%_75%_at_50%_100%,rgba(0,0,0,0),rgba(0,0,0,0.65)_70%,rgba(0,0,0,0.92))]" />
      </div>

      <div
        className={[
          'relative flex min-h-screen items-center justify-center px-6 py-16',
          'transition-all duration-700 ease-out',
          ready ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      >
        <section className="w-full max-w-5xl">
          <div className="mx-auto rounded-[28px] border border-white/10 bg-white/[0.04] p-8 shadow-[0_40px_160px_-70px_rgba(59,130,246,0.35)] backdrop-blur-xl sm:p-12">
            <div className="flex items-center justify-center gap-2">
              <span className="td-mono inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] tracking-wide text-zinc-300">
                <span
                  className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                  style={{ animation: 'td-float 3.8s ease-in-out infinite' }}
                />
                REAL‑TIME MULTIPLAYER • LOW LATENCY
              </span>
            </div>

            <div className="mt-7 text-center">
              <div className="relative inline-block">
                <TypeDuelTitle />
                <div
                  aria-hidden="true"
                  className="mx-auto mt-3 h-px w-[72%] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"
                />
              </div>

              <div className="mt-6 w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <TextType
                  as="p"
                  text="Real-time typing races with clean matchmaking, smooth sync, and a focus-first UI."
                  className="text-type--single-line mx-auto block w-max max-w-none text-center text-base sm:text-lg md:text-xl text-zinc-300/80"
                  typingSpeed={28}
                  loop={false}
                  initialDelay={450}
                  startOnVisible
                  showCursor
                  cursorCharacter={
                    <span
                      aria-hidden
                      className="inline-block h-[1.05em] w-[3px] translate-y-[0.1em] rounded-sm bg-blue-500/90 align-middle"
                    />
                  }
                  cursorClassName="ml-1.5 align-middle"
                />
              </div>

              <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => navigate('/lobby')}
                  className={[
                    'relative isolate overflow-hidden',
                    'group inline-flex items-center justify-center rounded-2xl px-7 py-3.5',
                    'bg-blue-500 text-white',
                    'shadow-[0_12px_34px_-14px_rgba(59,130,246,0.85)]',
                    'transition duration-200 ease-out',
                    'hover:bg-blue-400 hover:shadow-[0_18px_48px_-18px_rgba(59,130,246,0.95)]',
                    'active:translate-y-px active:bg-blue-500/95',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f]',
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(60% 90% at 50% 0%, rgba(255,255,255,0.24), rgba(255,255,255,0) 55%)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%] bg-white/40 blur-md"
                    style={{ animation: 'td-shimmer 1.8s ease-in-out infinite' }}
                  />
                  <span className="text-[15px] font-semibold tracking-wide">
                    Get Started
                  </span>
                  <span className="ml-2 inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                    →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className={[
                    'group relative inline-flex items-center justify-center overflow-hidden rounded-2xl px-7 py-3.5',
                    'border border-white/10 bg-white/5 text-zinc-100',
                    'transition duration-200 ease-out',
                    'hover:bg-white/8 hover:border-white/15',
                    'active:translate-y-px active:bg-white/6',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f]',
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(55% 80% at 50% 0%, rgba(59,130,246,0.18), rgba(0,0,0,0) 60%)',
                    }}
                  />
                  <span className="text-[15px] font-semibold tracking-wide">
                    Login / Signup
                  </span>
                </button>
              </div>

              <div className="td-mono mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] tracking-wide text-zinc-500">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.03] px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-500/60" />
                  Low-latency races
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.03] px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-500/60" />
                  Anti-cheat ready
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.03] px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-500/60" />
                  Clean, focused UI
                </span>
              </div>
            </div>
          </div>

          {/* Floating accents */}
          <div aria-hidden="true" className="pointer-events-none relative mx-auto mt-10 h-16 max-w-3xl">
            <div
              className="absolute left-[18%] top-2 h-3 w-3 rounded-full bg-blue-500/70 blur-[0.5px]"
              style={{ animation: 'td-float 3.6s ease-in-out infinite' }}
            />
            <div
              className="absolute left-[52%] top-8 h-2.5 w-2.5 rounded-full bg-white/35 blur-[0.2px]"
              style={{ animation: 'td-float 4.4s ease-in-out infinite' }}
            />
            <div
              className="absolute left-[78%] top-3 h-3 w-3 rounded-full bg-blue-500/35 blur-[0.6px]"
              style={{ animation: 'td-float 3.9s ease-in-out infinite' }}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

