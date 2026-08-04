import React from 'react';

export function Badge({ variant = 'default', children, className = '' }) {
  const base = 'inline-block text-[11px] font-sans font-semibold px-2.5 py-0.5 rounded-full border transition-colors';

  const variants = {
    default: 'bg-white/5 border-white/10 text-zinc-300',
    primary: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
    secondary: 'bg-zinc-800/80 border-white/10 text-zinc-200',
    destructive: 'bg-red-500/10 border-red-500/30 text-red-400',
    gold: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    ember: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
    green: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    cyan: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
  };

  return <span className={`${base} ${variants[variant] || variants.default} ${className}`}>{children}</span>;
}
