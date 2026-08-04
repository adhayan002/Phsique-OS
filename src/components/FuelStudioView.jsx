import React, { useState, useMemo, memo } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { InventoryManager } from './InventoryManager';
import { BudgetTracker } from './BudgetTracker';
import { MacroMatrix } from './MacroMatrix';
import { Plus, ArrowLeft, Check, Zap, Trash2, Utensils, Edit2 } from 'lucide-react';

export const FuelStudioView = memo(function FuelStudioView({
  meals = [],
  mealChecked = {},
  onToggleMeal,
  onOpenAddModal,
  onEditMeal,
  onDeleteMeal,
  inventory = [],
  onUpdateInventoryItem,
  onAddInventoryItem,
  onDeleteInventoryItem,
  budgetBought = [],
  onToggleBudget,
  onBackToDash,
  protocolTargets,
  userProfile,
}) {
  const [activeTab, setActiveTab] = useState('menu');
  const [selectedCat, setSelectedCat] = useState('All');

  const categories = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Custom'];

  const filteredMeals = useMemo(() => {
    return selectedCat === 'All'
      ? meals
      : meals.filter((m) => (m.category || 'Custom').toLowerCase().includes(selectedCat.toLowerCase()));
  }, [meals, selectedCat]);

  const { eatenCal, eatenP, eatenC, eatenF } = useMemo(() => {
    let cal = 0, p = 0, c = 0, f = 0;
    meals.forEach((m) => {
      if (mealChecked[m.id]) {
        cal += m.cal || 0;
        p += m.p || 0;
        c += m.c || 0;
        f += m.f || 0;
      }
    });
    return { eatenCal: cal, eatenP: p, eatenC: c, eatenF: f };
  }, [meals, mealChecked]);

  const totalMonthlyInventory = useMemo(() => {
    return inventory.reduce((sum, item) => {
      if (item.unit === 'pcs') return sum + item.monthlyQty * item.pricePerUnit;
      if (item.unit === 'pack' || item.unit === 'bottle' || item.unit === 'staple') return sum + item.pricePerUnit;
      return sum + item.monthlyQty * item.pricePerUnit;
    }, 0);
  }, [inventory]);

  const totalDailyInventory = totalMonthlyInventory / 30;
  const targetCal = protocolTargets?.cal || 1990;
  const targetP = protocolTargets?.protein || 140;
  const targetC = protocolTargets?.carbs || 215;
  const targetF = protocolTargets?.fats || 70;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Studio Hero Header */}
      <div className="rounded-2xl border border-white/10 bg-[#121215] p-6 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="font-unbounded text-2xl font-bold text-[#9b51e0]">
            🍱 Fuel & Stock Studio
          </h1>
          <p className="text-xs text-zinc-400 mt-1 font-sans">
            AI-Generated Meal Plan · Daily Cost · Monthly Stock Inventory & Budget Calculator
          </p>
        </div>
        <div className="flex items-center gap-3">
          {onBackToDash && (
            <Button variant="outline" onClick={onBackToDash}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Button>
          )}
          <Button variant="default" onClick={onOpenAddModal}>
            <Plus className="w-4 h-4 mr-2" /> Add Custom Meal
          </Button>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="rounded-xl border border-white/10 bg-[#121215] p-3 text-center">
          <div className="font-sans text-lg font-bold text-[#9b51e0]">{eatenCal} / {targetCal}</div>
          <div className="text-[10px] uppercase font-sans text-zinc-400">Calories (kcal)</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121215] p-3 text-center">
          <div className="font-sans text-lg font-bold text-[#9b51e0]">{eatenP} / {targetP}g</div>
          <div className="text-[10px] uppercase font-sans text-zinc-400">Protein</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121215] p-3 text-center">
          <div className="font-sans text-lg font-bold text-[#00D4FF]">{eatenC} / {targetC}g</div>
          <div className="text-[10px] uppercase font-sans text-zinc-400">Carbs</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121215] p-3 text-center">
          <div className="font-sans text-lg font-bold text-emerald-400">{eatenF} / {targetF}g</div>
          <div className="text-[10px] uppercase font-sans text-zinc-400">Fats</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#121215] p-3 text-center col-span-2 md:col-span-1">
          <div className="font-sans text-lg font-bold text-[#9b51e0]">₹{Math.round(totalDailyInventory)}/day</div>
          <div className="text-[10px] uppercase font-sans text-zinc-400">₹{Math.round(totalMonthlyInventory).toLocaleString('en-IN')}/mo</div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2 bg-[#121215] border border-white/10 p-1 rounded-xl">
        {[
          { key: 'menu', label: '🍱 Meal Menu' },
          { key: 'checklist', label: '💰 Daily Spend' },
          { key: 'inventory', label: '📦 Stock Manager' },
          { key: 'macros', label: '📊 Macro Matrix' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 rounded-lg text-xs font-sans font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-[#9b51e0]/20 border-2 border-[#9b51e0] text-purple-200 font-bold shadow-sm shadow-purple-500/20'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MEAL MENU */}
      {activeTab === 'menu' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-sans font-semibold transition-all whitespace-nowrap border ${
                  selectedCat === cat
                    ? 'bg-[#9b51e0]/20 border-2 border-[#9b51e0] text-purple-200 shadow-sm shadow-purple-500/20'
                    : 'bg-[#121215] border-white/10 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cat === 'All' ? 'All Meals' : cat}
              </button>
            ))}
          </div>

          {filteredMeals.length === 0 ? (
            <div className="text-center py-16 text-zinc-500 space-y-3 bg-[#121215] border border-white/10 rounded-2xl p-6">
              <Utensils className="w-10 h-10 mx-auto text-zinc-600" />
              <div className="font-sans font-bold text-zinc-200 text-base">No meals in this category yet</div>
              <div className="text-xs text-zinc-400 max-w-sm mx-auto">
                Add a custom meal manually or use the AI Wizard to generate your protocol.
              </div>
              <div className="pt-2 flex justify-center gap-2">
                <Button variant="default" onClick={onOpenAddModal}>
                  <Plus className="w-4 h-4 mr-1" /> Add Custom Meal
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredMeals.map((m) => {
                const isEaten = !!mealChecked[m.id];
                return (
                  <Card
                    key={m.id}
                    className={`flex flex-col justify-between transition-all ${
                      isEaten ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 shadow-md shadow-purple-500/20' : ''
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl">
                          {m.emoji || '🥣'}
                        </div>
                        <div className="text-right">
                          <Badge variant="default">{m.category || 'Custom'}</Badge>
                          <div className="text-[11px] font-sans text-zinc-400 mt-1">⏰ {m.time || '12:00 PM'}</div>
                        </div>
                      </div>

                      <h3 className="font-sans font-bold text-base text-zinc-100 mb-1">{m.name}</h3>
                      {m.items && (
                        <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-zinc-300 mb-3 leading-relaxed">
                          {m.items}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        <Badge variant="primary">🔥 {m.cal} kcal</Badge>
                        <Badge variant="primary">🥩 {m.p}g P</Badge>
                        <Badge variant="default">🌾 {m.c}g C</Badge>
                        <Badge variant="default">🥑 {m.f}g F</Badge>
                        {m.cost > 0 && <Badge variant="primary">₹{m.cost}/day</Badge>}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <Button
                        variant={isEaten ? 'secondary' : 'default'}
                        size="sm"
                        className="flex-1"
                        onClick={() => onToggleMeal(m.id)}
                      >
                        {isEaten ? (
                          <><Check className="w-3.5 h-3.5 mr-1 text-[#9b51e0]" /> Eaten Today</>
                        ) : (
                          <><Zap className="w-3.5 h-3.5 mr-1" /> Log Meal</>
                        )}
                      </Button>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => onEditMeal?.(m)} title="Edit meal details & macros">
                          <Edit2 className="w-3.5 h-3.5 text-zinc-400" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => onDeleteMeal?.(m.id)} title="Delete meal">
                          <Trash2 className="w-3.5 h-3.5 text-zinc-500 hover:text-red-400" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: DAILY SPEND */}
      {activeTab === 'checklist' && (
        <BudgetTracker
          inventory={inventory}
          budgetBought={budgetBought}
          onToggleBudget={onToggleBudget}
          monthlyBudget={userProfile?.monthlyBudget || 6500}
        />
      )}

      {/* TAB 3: STOCK MANAGER */}
      {activeTab === 'inventory' && (
        <InventoryManager
          inventory={inventory}
          onUpdateItem={onUpdateInventoryItem}
          onAddItem={onAddInventoryItem}
          onDeleteItem={onDeleteInventoryItem}
          monthlyBudget={userProfile?.monthlyBudget || 6500}
        />
      )}

      {/* TAB 4: MACRO MATRIX */}
      {activeTab === 'macros' && <MacroMatrix meals={meals} />}
    </div>
  );
});
