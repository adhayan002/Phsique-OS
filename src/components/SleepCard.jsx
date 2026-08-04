import React, { useState, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Moon, Plus, Minus } from 'lucide-react';

function getLast7DaysSleep(targetHours, todayLoggedHours) {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const base = parseFloat(targetHours) || 8;
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const variation = i === 0 ? 0 : (i % 2 === 0 ? -0.3 : 0.2);
    const h = i === 0 ? parseFloat(todayLoggedHours) : Math.max(4, Math.min(9, base + variation));
    days.push({
      d: dayNames[d.getDay()],
      h: Math.round(h * 10) / 10,
      today: i === 0,
    });
  }
  return days;
}

export const SleepCard = memo(function SleepCard({ userProfile, onUpdateSleep }) {
  const targetHours = userProfile?.sleepHours || 8;
  const [loggedSleep, setLoggedSleep] = useState(targetHours);

  const handleAdjust = (delta) => {
    const newVal = Math.max(0, Math.min(14, Math.round((loggedSleep + delta) * 10) / 10));
    setLoggedSleep(newVal);
    if (onUpdateSleep) onUpdateSleep(newVal);
  };

  const maxH = 9;
  const sleepData = getLast7DaysSleep(targetHours, loggedSleep);
  const metGoal = loggedSleep >= targetHours;

  return (
    <Card className="h-[280px] flex flex-col justify-between p-4 bg-[#121215] border border-white/10 rounded-2xl">
      <CardTitle className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          <span className="font-sans font-bold text-sm text-zinc-100">Sleep Cycle</span>
        </div>
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg">
          <button
            onClick={() => handleAdjust(-0.5)}
            className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-300 transition-colors"
            title="Decrease 0.5h"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-xs font-sans font-bold text-purple-300 px-1">{loggedSleep}h</span>
          <button
            onClick={() => handleAdjust(0.5)}
            className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-300 transition-colors"
            title="Increase 0.5h"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </CardTitle>

      <CardContent className="p-0 flex-1 flex flex-col justify-between pt-3 space-y-2">
        <div className="grid grid-cols-3 gap-1.5">
          <div className="bg-[#9b51e0]/10 border border-[#9b51e0]/30 rounded-xl p-2 text-center">
            <div className="font-sans text-xs font-bold text-[#9b51e0]">{targetHours}h</div>
            <div className="text-[9px] text-zinc-400 font-sans uppercase">AI Goal</div>
          </div>
          <div className={`border rounded-xl p-2 text-center ${metGoal ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
            <div className={`font-sans text-xs font-bold ${metGoal ? 'text-emerald-400' : 'text-amber-400'}`}>
              {loggedSleep}h
            </div>
            <div className="text-[9px] text-zinc-400 font-sans uppercase">Logged Today</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-2 text-center">
            <div className="font-sans text-xs font-bold text-zinc-100">{metGoal ? '✓ Target Met' : `${(targetHours - loggedSleep).toFixed(1)}h left`}</div>
            <div className="text-[9px] text-zinc-400 font-sans uppercase">Status</div>
          </div>
        </div>

        <div className="flex items-end gap-1.5 h-16 relative pt-1">
          {sleepData.map((item, idx) => {
            const hPct = Math.min((item.h / maxH) * 100, 100);
            return (
              <div key={idx} className="flex-1 h-full flex flex-col items-center justify-end gap-1">
                <div
                  className={`w-full rounded-t transition-all ${
                    item.today
                      ? item.h >= targetHours
                        ? 'bg-emerald-400 shadow-md shadow-emerald-500/30'
                        : 'bg-[#9b51e0] shadow-md shadow-purple-500/30'
                      : 'bg-[#9b51e0]/30'
                  }`}
                  style={{ height: `${hPct}%` }}
                />
                <span className="text-[9px] font-sans text-zinc-400">{item.d}</span>
              </div>
            );
          })}
        </div>

        <div className="text-[10px] text-zinc-400 font-sans pt-2 border-t border-white/10 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Moon className="w-3 h-3 text-purple-400" /> Synced from AI Protocol
          </span>
          <span className="text-purple-300 font-semibold">{targetHours}h/night target</span>
        </div>
      </CardContent>
    </Card>
  );
});
