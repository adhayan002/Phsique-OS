import React, { memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';

export const CaloriesCard = memo(function CaloriesCard({ eaten = 0, target = 1990 }) {
  const pct = target > 0 ? Math.min(Math.round((eaten / target) * 100), 100) : 0;
  const remaining = Math.max(target - eaten, 0);
  const isOver = eaten > target;

  // SVG arc params
  const r = 45;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <Card className="h-[240px] flex flex-col justify-between p-4 bg-[#121215] border border-white/10 rounded-2xl">
      <CardTitle className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          <span className="font-sans font-bold text-sm text-zinc-100">Calories</span>
        </div>
        <span className="text-xs font-sans font-semibold text-[#9b51e0]">{pct}% consumed</span>
      </CardTitle>

      <CardContent className="p-0 flex-1 flex items-center justify-around pt-2">
        <div className="relative w-28 h-28 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
            <circle
              cx="55"
              cy="55"
              r={r}
              fill="none"
              stroke={isOver ? '#ef4444' : '#9b51e0'}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`font-sans text-lg font-extrabold ${isOver ? 'text-red-400' : 'text-zinc-100'}`}>
              {eaten}
            </div>
            <div className="text-[9px] text-zinc-400 font-sans">/ {target} kcal</div>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-xs font-sans text-center">
          <div>
            <div className="font-bold text-[#9b51e0] text-sm">{pct}%</div>
            <div className="text-[10px] text-zinc-400">Consumed</div>
          </div>
          <div>
            <div className={`font-bold text-sm ${isOver ? 'text-red-400' : 'text-emerald-400'}`}>
              {isOver ? `+${eaten - target}` : remaining}
            </div>
            <div className="text-[10px] text-zinc-400">{isOver ? 'Over Limit' : 'Remaining'}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
