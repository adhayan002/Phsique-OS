import React from 'react';

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#121215] text-zinc-100 p-5 shadow-sm transition-all ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children, ...props }) {
  return (
    <div className={`font-sans font-bold text-sm text-zinc-200 flex items-center mb-3.5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardContent({ className = '', children, ...props }) {
  return (
    <div className={`p-0 ${className}`} {...props}>
      {children}
    </div>
  );
}
