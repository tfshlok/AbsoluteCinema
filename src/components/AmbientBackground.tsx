import { useEffect } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

export function AmbientBackground() {
  const pointerX = useMotionValue(-1000);
  const pointerY = useMotionValue(-1000);

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 28, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 28, mass: 0.6 });

  const spotlight = useMotionTemplate`radial-gradient(640px circle at ${smoothX}px ${smoothY}px, rgba(139, 92, 246, 0.085), transparent 72%)`;

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [pointerX, pointerY]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base obsidian radial depth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#100d1c_0%,#050507_55%,#030305_100%)]" />

      {/* Animated drifting aurora blobs */}
      <div className="animate-blob-a absolute -left-48 -top-48 h-[560px] w-[560px] rounded-full bg-violet-700/20 blur-[170px]" />
      <div className="animate-blob-b absolute -bottom-48 -right-40 h-[540px] w-[540px] rounded-full bg-indigo-800/20 blur-[180px]" />
      <div className="animate-blob-c absolute left-1/3 top-1/2 h-[420px] w-[420px] rounded-full bg-fuchsia-900/10 blur-[180px]" />

      {/* Interactive pointer aura */}
      <motion.div className="absolute inset-0" style={{ background: spotlight }} />

      {/* Subtle film grain texture */}
      <div className="cinema-grain absolute inset-0 opacity-75 mix-blend-soft-light" />

      {/* Subtle top horizon glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/35 to-transparent" />
    </div>
  );
}
