import React, { memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import CurrencyTag from './ui/CurrencyTag';
import { Badge } from './ui/badge';

export const MacroMatrix = memo(function MacroMatrix({ meals = [] }) {
  const totalCal = meals.reduce((s, m) => s + (m.cal || 0), 0);
  const totalP = meals.reduce((s, m) => s + (m.p || 0), 0);
  const totalC = meals.reduce((s, m) => s + (m.c || 0), 0);
  const totalF = meals.reduce((s, m) => s + (m.f || 0), 0);
  const totalCost = meals.reduce((s, m) => s + (m.cost || 0), 0);

  return (
    <Card className="max-w-5xl mx-auto">
      <CardTitle className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
        Macro Contribution Matrix
      </CardTitle>
      <CardContent className="p-0">
        {meals.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs font-sans">
            No meals tracked yet. Add meals in the Meal Menu tab to see macro breakdown.
          </div>
        ) : (
          <div className="overflow-x-auto border border-white/10 rounded-xl">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-zinc-400 font-sans uppercase text-[10px]">
                  <th className="p-3">Meal</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Time</th>
                  <th className="p-3 text-right">Calories</th>
                  <th className="p-3 text-right">Protein (g)</th>
                  <th className="p-3 text-right">Carbs (g)</th>
                  <th className="p-3 text-right">Fats (g)</th>
                  <th className="p-3 text-right">Cost (₹/day)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {meals.map((m, idx) => (
                  <tr key={m.id ?? idx} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-semibold text-zinc-100 flex items-center gap-2">
                      <span className="text-lg">{m.emoji || '🍽️'}</span>
                      <span>{m.name}</span>
                    </td>
                    <td className="p-3"><Badge variant="default">{m.category || 'Custom'}</Badge></td>
                    <td className="p-3 text-zinc-400">{m.time || '—'}</td>
                    <td className="p-3 text-right font-bold text-[#9b51e0]">{m.cal}</td>
                    <td className="p-3 text-right font-semibold text-purple-300">{m.p}g</td>
                    <td className="p-3 text-right text-[#00D4FF]">{m.c}g</td>
                    <td className="p-3 text-right text-emerald-400">{m.f}g</td>
                    <td className="p-3 text-right text-zinc-200"><CurrencyTag amount={m.cost || 0} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#9b51e0]/40 bg-[#9b51e0]/5 font-bold text-zinc-100">
                  <td className="p-3" colSpan={3}>Daily Total</td>
                  <td className="p-3 text-right text-[#9b51e0]">{totalCal}</td>
                  <td className="p-3 text-right text-purple-300">{totalP}g</td>
                  <td className="p-3 text-right text-[#00D4FF]">{totalC}g</td>
                  <td className="p-3 text-right text-emerald-400">{totalF}g</td>
                  <td className="p-3 text-right"><CurrencyTag amount={totalCost} /></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
