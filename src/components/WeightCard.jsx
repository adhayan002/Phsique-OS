import React, { useState, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { TrendingDown, Edit2, Check } from 'lucide-react';

export const WeightCard = memo(function WeightCard({
  currentWeight = 86,
  targetWeight = 78,
  startWeight = 86,
  onUpdateWeight,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [weightVal, setWeightVal] = useState(currentWeight);

  const diff = (startWeight - currentWeight).toFixed(1);
  const totalToLose = Math.max(startWeight - targetWeight, 1);
  const lostSoFar = Math.max(startWeight - currentWeight, 0);
  const progressPct = Math.min(Math.max((lostSoFar / totalToLose) * 100, 2), 100).toFixed(0);

  const handleSave = () => {
    setIsEditing(false);
    const num = parseFloat(weightVal);
    if (!isNaN(num) && onUpdateWeight) {
      onUpdateWeight(num);
    }
  };

  return (
    <Card className="h-[240px] flex flex-col justify-between p-4 bg-[#121215] border border-white/10 rounded-2xl">
      <CardTitle className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          <span className="font-sans font-bold text-sm text-zinc-100">Body Weight</span>
        </div>
        <button
          onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
          className="text-xs text-purple-300 hover:text-white flex items-center gap-1"
        >
          {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5" />}
        </button>
      </CardTitle>

      <CardContent className="p-0 flex-1 flex flex-col justify-between pt-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            {isEditing ? (
              <input
                type="number"
                step="0.1"
                value={weightVal}
                onChange={(e) => setWeightVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                className="w-24 bg-white/5 border border-purple-500/50 rounded-lg px-2 py-1 text-2xl font-bold text-zinc-100 focus:outline-none"
              />
            ) : (
              <span className="font-sans text-3xl font-extrabold text-zinc-100 tracking-tight">
                {currentWeight}
              </span>
            )}
            <span className="font-sans text-xs text-zinc-400">kg</span>
          </div>

          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#9b51e0]/10 border border-[#9b51e0]/30 text-[#9b51e0] text-xs font-sans font-semibold">
            <TrendingDown className="w-3.5 h-3.5" />
            {diff >= 0 ? `↓ ${diff} kg` : `↑ ${Math.abs(diff)} kg`}
          </div>
        </div>

        <div className="text-xs text-zinc-400 font-sans">
          Start: {startWeight} kg · Goal: {targetWeight} kg
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-[#9b51e0] rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] font-sans text-zinc-400">
            <span>Start: {startWeight} kg</span>
            <span>Goal: {targetWeight} kg</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
