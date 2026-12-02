import { useEffect, useRef } from 'react';
import type { ToneId } from '../types/archive';

const TONE_ACCENT_HEX: Record<ToneId, string> = {
  mono: '#f4f4f5',
  amber: '#f59e0b',
  crimson: '#f43f5e',
  emerald: '#10b981',
  cyan: '#38bdf8',
  violet: '#8b5cf6',
};

interface DustParticle {
  angle: number;
  orbit: number;
  speed: number;
  size: number;
  alpha: number;
  tinted: boolean;
}

/**
 * Lightweight 2D canvas background inspired by the user's Portfolio EclipseCanvas:
 * pure black void with subtle slow-orbiting dust particles tinted by the selected tone.
 */
export function AmbientBackground({ tone }: { tone: ToneId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toneRef = useRef<ToneId>(tone);

  useEffect(() => {
    toneRef.current = tone;
  }, [tone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const particles: DustParticle[] = Array.from({ length: 55 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      orbit: 0.14 + Math.random() * 0.72,
      speed: (Math.random() * 0.00038 + 0.0001) * (Math.random() > 0.15 ? 1 : -1),
      size: Math.random() * 1.3 + 0.4,
      alpha: Math.random() * 0.28 + 0.06,
      tinted: i % 4 === 0,
    }));

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', onResize, { passive: true });

    const renderFrame = () => {
      const accent = TONE_ACCENT_HEX[toneRef.current];
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.42;
      const maxOrbit = Math.max(w, h) * 0.65;

      // Subtle atmospheric aura at center-top
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxOrbit * 0.65);
      glow.addColorStop(0, `${accent}0a`);
      glow.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.angle += p.speed;
        }
        const rx = cx + Math.cos(p.angle) * (p.orbit * maxOrbit);
        const ry = cy + Math.sin(p.angle) * (p.orbit * maxOrbit * 0.58);
        ctx.fillStyle = p.tinted ? accent : '#e4e4e7';
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(rx, ry, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        raf = requestAnimationFrame(renderFrame);
      }
    };

    raf = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full bg-[#050505]"
    />
  );
}
