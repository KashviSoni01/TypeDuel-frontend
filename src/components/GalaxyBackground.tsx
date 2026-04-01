import { useEffect, useRef } from 'react';

export default function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let stars: any[] = [];
    const starCount = 400;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const initStars = () => {
      stars = [];

      for (let i = 0; i < starCount; i++) {
        const radius = Math.random() * Math.max(canvas.width, canvas.height) * 0.8;
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.0002 + Math.random() * 0.0005;
        const size = 0.5 + Math.random() * 2;
        
        // Spiral logic
        const branch = (i % 3) * ((Math.PI * 2) / 3);
        const spin = radius * 0.002;

        stars.push({
          x: 0,
          y: 0,
          radius,
          angle: angle + spin + branch,
          speed,
          size,
          opacity: 0.1 + Math.random() * 0.8,
          twinkleSpeed: 0.01 + Math.random() * 0.03,
          twinkleDir: Math.random() > 0.5 ? 1 : -1
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      stars.forEach((star) => {
        // Update angle for rotation
        star.angle += star.speed;

        // Twinkle effect
        star.opacity += star.twinkleSpeed * star.twinkleDir;
        if (star.opacity > 1 || star.opacity < 0.1) {
          star.twinkleDir *= -1;
        }

        // Convert polar to cartesian
        const x = centerX + Math.cos(star.angle) * star.radius;
        const y = centerY + Math.sin(star.angle) * star.radius;

        // Draw star with glow
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        
        // Use a nice vibrant blue/violet mix
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, star.size * 4);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${star.opacity})`);
        gradient.addColorStop(0.2, `rgba(59, 130, 246, ${star.opacity * 0.8})`);
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
