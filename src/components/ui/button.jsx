import React from 'react';

export function Button({ variant = 'default', size = 'default', className = '', children, ...props }) {
  const base =
    'inline-flex items-center justify-center font-sans font-semibold transition-all rounded-xl cursor-pointer disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap shrink-0';

  const variants = {
    default:
      'bg-[#9b51e0] text-white hover:bg-[#8b41d0] shadow-md shadow-purple-500/20 active:scale-[0.98]',
    secondary: 'bg-white/5 border border-white/10 text-zinc-200 hover:bg-white/10 hover:text-white',
    outline: 'border border-white/10 bg-[#121215] text-zinc-300 hover:border-white/20 hover:bg-white/5',
    ghost: 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5',
    destructive: 'bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30',
  };

  const sizes = {
    default: 'px-4 py-2 text-xs',
    sm: 'px-3 py-1.5 text-[11px]',
    lg: 'px-5 py-2.5 text-sm',
  };

  return (
    <button className={`${base} ${variants[variant] || variants.default} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

// Aceternity UI Magic Glowing Animated Border Button
export function AceternityMagicButton({ children, onClick, className = '', icon: Icon, ...props }) {
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex h-8 sm:h-10 overflow-hidden rounded-xl p-[1px] focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-slate-900 group transition-transform active:scale-95 shrink-0 ${className}`}
      {...props}
    >
      <span className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#9b51e0_0%,#3b82f6_50%,#9b51e0_100%)]" />
      <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-xl bg-[#09090b]/90 px-2.5 sm:px-4 py-1 sm:py-2 text-[11px] sm:text-xs font-sans font-bold text-white backdrop-blur-3xl gap-1.5 sm:gap-2 group-hover:bg-[#121215]/80 transition-colors whitespace-nowrap">
        {Icon && <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400 group-hover:scale-110 transition-transform" />}
        {children}
      </span>
    </button>
  );
}

// Aceternity UI Shimmer Animated Button
export function AceternityShimmerButton({ children, onClick, className = '', icon: Icon, ...props }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex h-8 sm:h-10 animate-shimmer items-center justify-center rounded-xl border border-white/10 bg-[linear-gradient(110deg,#09090b,45%,#1e1b4b,55%,#09090b)] bg-[length:200%_100%] px-2.5 sm:px-4 py-1 sm:py-2 text-[11px] sm:text-xs font-sans font-semibold text-zinc-300 transition-colors hover:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 shadow-sm ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400" />}
      {children}
    </button>
  );
}
