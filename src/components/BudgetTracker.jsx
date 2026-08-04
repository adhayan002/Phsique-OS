import React, { memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { CheckCircle2, Circle } from 'lucide-react';
import { Badge } from './ui/badge';

export const BudgetTracker = memo(function BudgetTracker({
  inventory = [],
  budgetBought = [],
  onToggleBudget,
  monthlyBudget = 6500,
}) {
  const foodItems = inventory.filter((item) => item.category !== 'Supplements');

  const totalDailyCost = foodItems.reduce((sum, item) => {
    let itemTotal = 0;
    if (item.unit === 'pcs') itemTotal = item.monthlyQty * item.pricePerUnit;
    else if (item.unit === 'pack' || item.unit === 'bottle' || item.unit === 'staple') itemTotal = item.pricePerUnit;
    else itemTotal = item.monthlyQty * item.pricePerUnit;
    return sum + itemTotal / 30;
  }, 0);

  const totalMonthlyCost = totalDailyCost * 30;
  const budgetLimit = monthlyBudget || 6500;

  const spentToday = foodItems.reduce((sum, item) => {
    const originalIdx = inventory.findIndex((it) => it.id === item.id);
    if (originalIdx === -1 || !budgetBought[originalIdx]) return sum;
    let itemTotal = 0;
    if (item.unit === 'pcs') itemTotal = item.monthlyQty * item.pricePerUnit;
    else if (item.unit === 'pack' || item.unit === 'bottle' || item.unit === 'staple') itemTotal = item.pricePerUnit;
    else itemTotal = item.monthlyQty * item.pricePerUnit;
    return sum + itemTotal / 30;
  }, 0);

  const checkedCount = foodItems.filter((item) => {
    const originalIdx = inventory.findIndex((it) => it.id === item.id);
    return originalIdx !== -1 && budgetBought[originalIdx];
  }).length;

  return (
    <Card className="max-w-5xl mx-auto">
      <CardTitle className="justify-between items-center flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          Daily Spend Checklist
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">₹{Math.round(spentToday)} spent</Badge>
          <Badge variant="default">₹{Math.round(totalDailyCost)}/day target</Badge>
          <span className="text-xs text-zinc-400 font-sans">{checkedCount}/{foodItems.length} food items checked</span>
        </div>
      </CardTitle>

      <CardContent className="p-0 space-y-2">
        {/* Summary Banner */}
        <div className="p-3.5 rounded-xl bg-[#121215] border border-white/10 flex flex-wrap justify-between items-center gap-3">
          <div>
            <div className="text-xs font-sans uppercase text-zinc-400 font-semibold">Today's Food Spend Progress</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-sans font-extrabold text-[#9b51e0]">
                ₹{Math.round(spentToday)}
              </span>
              <span className="text-xs text-zinc-400">/ ₹{Math.round(totalDailyCost)} daily budget</span>
            </div>
          </div>
          <div className="w-40 bg-white/10 h-2.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#9b51e0] rounded-full transition-all duration-300"
              style={{ width: `${totalDailyCost > 0 ? Math.min((spentToday / totalDailyCost) * 100, 100) : 0}%` }}
            />
          </div>
        </div>

        {/* Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {foodItems.map((item) => {
            const originalIdx = inventory.findIndex((it) => it.id === item.id);
            const isChecked = originalIdx !== -1 && !!budgetBought[originalIdx];
            let itemMonthly = 0;
            if (item.unit === 'pcs') itemMonthly = item.monthlyQty * item.pricePerUnit;
            else if (item.unit === 'pack' || item.unit === 'bottle' || item.unit === 'staple') itemMonthly = item.pricePerUnit;
            else itemMonthly = item.monthlyQty * item.pricePerUnit;
            const dailyCost = itemMonthly / 30;

            return (
              <div
                key={item.id}
                onClick={() => originalIdx !== -1 && onToggleBudget(originalIdx)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isChecked
                    ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 shadow-sm shadow-purple-500/20'
                    : 'bg-[#121215] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {isChecked ? (
                    <CheckCircle2 className="w-5 h-5 text-[#9b51e0] shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-500 shrink-0" />
                  )}
                  <span className="text-lg">{item.emoji || '📦'}</span>
                  <div>
                    <div className={`font-sans text-xs font-semibold ${isChecked ? 'line-through text-purple-300/60' : 'text-zinc-200'}`}>
                      {item.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 font-sans">{item.dailyQty} · {item.category}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-sans text-xs font-bold text-[#9b51e0]">₹{dailyCost.toFixed(1)}/day</div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
});
