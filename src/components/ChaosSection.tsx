import { useEffect, useRef, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { trackEvent } from '../lib/api';
import type { SiteContent } from '../types';

interface ChaosSectionProps {
  content: SiteContent;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export function ChaosSection({ content }: ChaosSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const [burstCount, setBurstCount] = useState(0);
  const [cursorOffset, setCursorOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const resize = () => {
      canvas.width = canvas.offsetWidth * Math.min(window.devicePixelRatio, 2);
      canvas.height = canvas.offsetHeight * Math.min(window.devicePixelRatio, 2);
      ctx.setTransform(
        Math.min(window.devicePixelRatio, 2),
        0,
        0,
        Math.min(window.devicePixelRatio, 2),
        0,
        0
      );
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const render = () => {
      rafId = requestAnimationFrame(render);
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.fillStyle = 'rgba(5, 5, 5, 0.22)';
      ctx.fillRect(0, 0, w, h);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.vy += 0.04;
        p.life -= 1;

        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }

        const alpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 0.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (list.length > (isMobile ? 220 : 600)) {
        list.splice(0, list.length - (isMobile ? 220 : 600));
      }
    };
    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const spawnBurst = (x: number, y: number, count: number) => {
    const colors = ['#c8ff00', '#ffffff', '#d8dbe0', '#9ef000'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 6.5;
      const maxLife = 40 + Math.random() * 45;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: maxLife,
        maxLife,
        size: 1.5 + Math.random() * 3.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;
    spawnBurst(e.clientX - rect.left, e.clientY - rect.top, isMobile ? 26 : 55);
    setBurstCount((c) => c + 1);
    trackEvent('chaos_burst', 'chaos');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    spawnBurst(lx, ly, window.innerWidth < 768 ? 2 : 4);
    setCursorOffset({
      x: (lx / rect.width - 0.5) * 32,
      y: (ly / rect.height - 0.5) * 20,
    });
  };

  return (
    <section
      id="chaos"
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      data-cursor="DETONATE"
      className="relative flex min-h-screen w-full cursor-crosshair flex-col justify-between overflow-hidden border-t border-white/10 bg-[#050505] px-6 py-24 select-none md:px-14"
    >
      <canvas ref={canvasRef} className="absolute inset-0 z-0 h-full w-full" />

      <div className="pointer-events-none relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-[#8a8d93]">
        <span>03 / PLAYGROUND</span>
        <span className="flex items-center gap-2 text-[#c8ff00]">
          <Sparkles className="h-3.5 w-3.5" />
          BURSTS: {burstCount.toString().padStart(3, '0')}
        </span>
      </div>

      <div
        className="pointer-events-none relative z-10 mx-auto max-w-5xl text-center transition-transform duration-150"
        style={{
          transform: `translate3d(${cursorOffset.x}px, ${cursorOffset.y}px, 0)`,
        }}
      >
        <h2 className="text-monumental font-display font-bold uppercase text-white">
          {content.chaosTitle}
        </h2>
        <p className="mx-auto mt-6 max-w-xl font-mono text-xs uppercase tracking-[0.22em] text-[#9b9ea5] md:text-sm">
          {content.chaosSubtitle}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5">
        <span className="pointer-events-none font-mono text-[10px] uppercase tracking-[0.26em] text-[#6d7076]">
          CLICK OR DRAG ANYWHERE TO GENERATE PARTICLES
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            particlesRef.current = [];
            setBurstCount(0);
          }}
          className="flex items-center gap-1.5 border border-white/15 bg-[#050505]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#d8dbe0] transition-colors hover:border-[#c8ff00] hover:text-[#c8ff00]"
        >
          <Trash2 className="h-3 w-3" />
          CLEAR
        </button>
      </div>
    </section>
  );
}
