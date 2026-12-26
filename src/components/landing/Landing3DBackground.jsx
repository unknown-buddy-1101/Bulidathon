import { useEffect, useState } from 'react';

export default function Landing3DBackground() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = null;

    const handleMouseMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        setMouse({ x: nx, y: ny });
        rafId = null;
      });
    };

    const handleScroll = () => {
      setScrollY(window.scrollY || 0);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const tx = reducedMotion ? 0 : mouse.x * 16;
  const ty = reducedMotion ? 0 : mouse.y * 12;
  const py = reducedMotion ? 0 : Math.min(scrollY * 0.12, 120);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      style={{ perspective: '1200px' }}
    >
      {/* Ambient Radial Lighting */}
      <div
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full blur-3xl opacity-20 transition-transform duration-300"
        style={{
          background: 'radial-gradient(circle, var(--ds-primary), transparent 70%)',
          transform: `translate3d(${tx * 0.8}px, ${ty * 0.8 - py * 0.4}px, 0)`,
        }}
      />
      <div
        className="absolute top-1/3 -right-28 w-[460px] h-[460px] rounded-full blur-3xl opacity-20 transition-transform duration-300"
        style={{
          background: 'radial-gradient(circle, #06B6D4, var(--ds-secondary), transparent 70%)',
          transform: `translate3d(${-tx * 0.9}px, ${-ty * 0.9 - py * 0.3}px, 0)`,
        }}
      />

      {/* Subtle 3D Grid Floor */}
      <div
        className="hidden md:block absolute inset-x-0 bottom-0 h-72 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--ds-border) 1px, transparent 1px), linear-gradient(to bottom, var(--ds-border) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          transform: 'rotateX(65deg) translateY(80px)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
        }}
      />

      {/* Floating 3D Geometric Cube (Top Right) */}
      <div
        className="hidden sm:block absolute top-28 right-[12%] w-24 h-24 rounded-2xl border backdrop-blur-xs opacity-45 transition-transform duration-300"
        style={{
          borderColor: 'var(--ds-primary)',
          background:
            'linear-gradient(135deg, rgba(109,92,232,0.18), rgba(6,182,212,0.08))',
          boxShadow: '0 20px 45px rgba(109, 92, 232, 0.2)',
          transform: `translate3d(${tx * 1.4}px, ${ty * 1.4 - py * 0.6}px, 40px) rotateX(${
            24 + mouse.y * 10
          }deg) rotateY(${-28 + mouse.x * 12}deg)`,
        }}
      />

      {/* Floating 3D Ring (Mid Left) */}
      <div
        className="hidden md:block absolute top-[45%] left-[6%] w-28 h-28 rounded-full border-2 opacity-30 transition-transform duration-300"
        style={{
          borderColor: '#06B6D4',
          boxShadow: '0 0 30px rgba(6, 182, 212, 0.25)',
          transform: `translate3d(${-tx * 1.1}px, ${ty * 1.1 - py * 0.5}px, 20px) rotateX(55deg) rotateZ(${
            mouse.x * 15
          }deg)`,
        }}
      />

      {/* Floating 3D Diamond Prism (Bottom Right) */}
      <div
        className="hidden lg:block absolute bottom-28 right-[18%] w-16 h-16 rounded-xl border opacity-35 transition-transform duration-300"
        style={{
          borderColor: 'var(--ds-secondary)',
          background: 'linear-gradient(135deg, rgba(59,130,246,0.22), rgba(109,92,232,0.12))',
          transform: `translate3d(${tx * 1.2}px, ${-ty * 1.2 - py * 0.4}px, 30px) rotate(45deg) rotateX(${
            mouse.y * 14
          }deg)`,
        }}
      />
    </div>
  );
}
