import React, { useState, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Droplets } from 'lucide-react';

export const WaterCard = memo(function WaterCard() {
  const [glasses, setGlasses] = useState(Array(10).fill(false));

  const toggleGlass = (idx) => {
    setGlasses((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  };

  const filledCount = glasses.filter(Boolean).length;
  const currentL = (filledCount * 0.3).toFixed(1);

  return (
    <Card className="h-[280px] flex flex-col justify-between p-4 bg-[#121215] border border-white/10 rounded-2xl">
      <CardTitle className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          <span className="font-sans font-bold text-sm text-zinc-100">Water Intake</span>
        </div>
        <span className="text-xs font-sans font-semibold text-[#9b51e0]">{filledCount}/10 glasses</span>
      </CardTitle>

      <CardContent className="p-0 flex-1 flex flex-col justify-between pt-3">
        <div>
          <div className="font-sans text-3xl font-extrabold text-[#9b51e0]">{currentL} L</div>
          <div className="text-xs text-zinc-400 font-sans mt-0.5">Target: 3.0 L / day · 10 × 300ml</div>
        </div>

        <div className="grid grid-cols-5 gap-2 pt-2">
          {glasses.map((isFull, idx) => (
            <button
              key={idx}
              onClick={() => toggleGlass(idx)}
              className={`h-9 rounded-xl border flex items-center justify-center transition-all ${
                isFull
                  ? 'bg-[#9b51e0]/20 border-2 border-[#9b51e0] text-[#9b51e0] shadow-md shadow-purple-500/20 scale-105'
                  : 'bg-black/30 border-white/10 text-zinc-500 hover:border-white/20 hover:text-zinc-300'
              }`}
            >
              <Droplets className={`w-3.5 h-3.5 ${isFull ? 'fill-[#9b51e0]' : ''}`} />
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
