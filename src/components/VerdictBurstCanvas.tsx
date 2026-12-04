import { useEffect, useRef } from 'react';
import type { VerdictTier } from '../types';

interface VerdictBurstCanvasProps {
  triggerKey: string;
  verdict: VerdictTier;
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  alpha: number;
  decay: number;
  shape: 'rect' | 'star' | 'circle';
}

const VERDICT_PALETTES: Record<VerdictTier, readonly string[]> = {
  easy: ['#23c778', '#f5b82e', '#fff6dc', '#38bdf8'],
  stretch: ['#f5b82e', '#fb923c', '#fde68a', '#f4f0e8'],
  risky: ['#ff3b5c', '#f59e0b', '#fb7185', '#fde047'],
  disaster: ['#ff2a4b', '#f97316', '#f5b82e', '#fff1f2'],
};

export function VerdictBurstCanvas({ triggerKey, verdict, active }: VerdictBurstCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = VERDICT_PALETTES[verdict];
    const originX = width * 0.5;
    const originY = height * 0.34;
    const count = width < 560 ? 34 : 52;

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 3.2 + Math.random() * 6.8;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: 4 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        color: palette[i % palette.length],
        alpha: 1,
        decay: 0.014 + Math.random() * 0.012,
        shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'rect' : 'circle',
      };
    });

    let rafId = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        if (p.alpha <= 0.02) continue;
        alive += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.14;
        p.rotation += p.vr;
        p.alpha = Math.max(0, p.alpha - p.decay);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // 4-point cinema sparkle star
          const r = p.size * 0.68;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.quadraticCurveTo(0, 0, 0, r);
          ctx.quadraticCurveTo(0, 0, -r, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r);
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, triggerKey, verdict]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="verdict-burst-canvas" aria-hidden="true" />;
}
