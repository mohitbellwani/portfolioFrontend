import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function SpotlightCard({
  children,
  className = '',
  isDark = true,
  onClick,
  variants,
  hoverEffect = true,
  style = {},
}) {
  const cardRef = useRef(null);
  const [canHover] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches
  );

  const handleMouseMove = (e) => {
    if (!canHover || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    cardRef.current.style.setProperty('--spot-opacity', '1');
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--spot-opacity', '0');
  };

  return (
    <motion.div
      ref={cardRef}
      variants={variants}
      whileHover={hoverEffect && canHover ? { y: -4 } : undefined}
      whileTap={hoverEffect ? { scale: 0.99 } : undefined}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative rounded-2xl border transition-colors duration-300 overflow-hidden ${
        isDark
          ? 'bg-[#0f111a]/88 border-white/[0.08] hover:border-cyan-500/40 text-slate-100'
          : 'bg-white/92 border-black/[0.08] hover:border-amber-500/40 text-slate-900 shadow-sm'
      }`}
      style={{
        '--spot-x': '0px',
        '--spot-y': '0px',
        '--spot-opacity': 0,
        boxShadow: isDark
          ? '0 4px 24px -1px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
          : '0 4px 20px -2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1)',
        ...style,
      }}
    >
      {/* Dynamic Cursor Spotlight Overlay (zero-rerender CSS var driven) */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background: isDark
            ? 'radial-gradient(350px circle at var(--spot-x) var(--spot-y), rgba(0, 229, 255, 0.09), transparent 70%)'
            : 'radial-gradient(300px circle at var(--spot-x) var(--spot-y), rgba(245, 158, 11, 0.08), transparent 70%)',
        }}
      />

      {/* Hairline Border Illumination */}
      <div
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background: isDark
            ? 'radial-gradient(220px circle at var(--spot-x) var(--spot-y), rgba(0, 229, 255, 0.4), transparent 70%)'
            : 'radial-gradient(220px circle at var(--spot-x) var(--spot-y), rgba(245, 158, 11, 0.35), transparent 70%)',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
          padding: '1px',
        }}
      />

      {/* Card Content container directly receives the layout styling */}
      <div className={`relative z-10 w-full h-full ${className}`}>{children}</div>
    </motion.div>
  );
}
