import React, { memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';

function MacroBar({ label, eaten, target, color }) {
  const pct = target > 0 ? Math.min(Math.round((eaten / target) * 100), 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-baseline text-xs font-sans">
        <span className="font-semibold text-zinc-200">{label}</span>
        <span className="text-zinc-400">
          <span className="font-bold text-zinc-100" style={{ color }}>{eaten}g</span> / {target}g
        </span>
      </div>
      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export const MacrosCard = memo(function MacrosCard({ p = 0, c = 0, f = 0, targetP = 140, targetC = 215, targetF = 70 }) {
  return (
    <Card className="h-[240px] flex flex-col justify-between p-4 bg-[#121215] border border-white/10 rounded-2xl">
      <CardTitle className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          <span className="font-sans font-bold text-sm text-zinc-100">Macros</span>
        </div>
        <span className="text-xs font-sans font-semibold text-purple-300">{p}g / {targetP}g Protein</span>
      </CardTitle>

      <CardContent className="p-0 flex-1 flex flex-col justify-between pt-2 space-y-2">
        <MacroBar label="🥩 Protein" eaten={p} target={targetP} color="#9b51e0" />
        <MacroBar label="🌾 Carbs" eaten={c} target={targetC} color="#00D4FF" />
        <MacroBar label="🥑 Fats" eaten={f} target={targetF} color="#10b981" />

        <div className="pt-1.5 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="font-sans text-xs font-bold text-[#9b51e0]">{p}g</div>
            <div className="text-[9px] text-zinc-400">Protein</div>
          </div>
          <div>
            <div className="font-sans text-xs font-bold text-[#00D4FF]">{c}g</div>
            <div className="text-[9px] text-zinc-400">Carbs</div>
          </div>
          <div>
            <div className="font-sans text-xs font-bold text-emerald-400">{f}g</div>
            <div className="text-[9px] text-zinc-400">Fats</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
