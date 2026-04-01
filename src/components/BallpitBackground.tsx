import { useEffect, useRef } from 'react';

type BallpitBackgroundProps = {
  className?: string;
  ballCount?: number;
  /** 0..1 overall opacity of balls */
  opacity?: number;
};

type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function BallpitBackground({
  className,
  ballCount = 34,
  opacity = 0.55,
}: BallpitBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Keep stable non-null references for inner functions (TS strict mode).
    const c = canvas;
    const context = ctx;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    )?.matches;

    let raf = 0;
    let w = 1;
    let h = 1;
    let dpr = 1;

    const pointer = { x: 0, y: 0, active: false };

    const balls: Ball[] = [];

    function resize() {
      const parent = c.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : c.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = clamp(window.devicePixelRatio || 1, 1, 2);
      c.width = Math.floor(w * dpr);
      c.height = Math.floor(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      balls.length = 0;
      const minDim = Math.min(w, h);
      const baseR = clamp(minDim / 42, 8, 18);
      for (let i = 0; i < ballCount; i++) {
        const r = baseR * (0.75 + Math.random() * 0.65);
        balls.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.7,
          vy: (Math.random() - 0.5) * 0.7,
          r,
        });
      }
    }

    function onMove(e: PointerEvent) {
      const rect = c.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }
    function onLeave() {
      pointer.active = false;
    }

    window.addEventListener('resize', resize);
    c.addEventListener('pointermove', onMove);
    c.addEventListener('pointerleave', onLeave);

    resize();
    seed();

    let last = performance.now();

    function tick(now: number) {
      const dt = clamp((now - last) / 16.67, 0.5, 2.2);
      last = now;

      context.clearRect(0, 0, w, h);

      // Soft vignette over the balls to keep contrast.
      const vignette = context.createRadialGradient(
        w * 0.5,
        h * 0.45,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.7,
      );
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.55)');

      for (const b of balls) {
        // Pointer repulsion
        if (pointer.active && !prefersReducedMotion) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const radius = 140;
          if (dist < radius) {
            const force = (1 - dist / radius) * 0.9;
            b.vx += (dx / dist) * force * 0.12;
            b.vy += (dy / dist) * force * 0.12;
          }
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Gentle damping
        b.vx *= 0.992;
        b.vy *= 0.992;

        // Bounds
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * 0.95;
        } else if (b.x + b.r > w) {
          b.x = w - b.r;
          b.vx = -Math.abs(b.vx) * 0.95;
        }
        if (b.y - b.r < 0) {
          b.y = b.r;
          b.vy = Math.abs(b.vy) * 0.95;
        } else if (b.y + b.r > h) {
          b.y = h - b.r;
          b.vy = -Math.abs(b.vy) * 0.95;
        }

        // Ball render: grey glassy sphere
        const g = context.createRadialGradient(
          b.x - b.r * 0.35,
          b.y - b.r * 0.35,
          b.r * 0.15,
          b.x,
          b.y,
          b.r,
        );
        g.addColorStop(0, `rgba(255,255,255,${0.20 * opacity})`);
        g.addColorStop(0.45, `rgba(180,180,180,${0.12 * opacity})`);
        g.addColorStop(1, `rgba(120,120,120,${0.08 * opacity})`);

        context.beginPath();
        context.fillStyle = g;
        context.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = `rgba(255,255,255,${0.06 * opacity})`;
        context.lineWidth = 1;
        context.stroke();
      }

      context.fillStyle = vignette;
      context.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      c.removeEventListener('pointermove', onMove);
      c.removeEventListener('pointerleave', onLeave);
    };
  }, [ballCount, opacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
    />
  );
}

