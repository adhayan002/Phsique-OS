import React, { useState, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Edit2, Check, Plus, Package, Sparkles, Trash2 } from 'lucide-react';
import { estimateGroceryItemDetails } from '../lib/geminiClient';

export const InventoryManager = memo(function InventoryManager({
  inventory = [],
  onUpdateItem,
  onAddItem,
  onDeleteItem,
  monthlyBudget = 6500,
}) {
  const budgetLimit = monthlyBudget || 6500;
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQty, setEditQty] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('📦');
  const [newDailyQty, setNewDailyQty] = useState('100g');
  const [newMonthlyQty, setNewMonthlyQty] = useState('3.0');
  const [newUnit, setNewUnit] = useState('kg');
  const [newPrice, setNewPrice] = useState('100');
  const [newProtein, setNewProtein] = useState('10');
  const [newCalPer100g, setNewCalPer100g] = useState('');
  const [newCarbsPer100g, setNewCarbsPer100g] = useState('');
  const [newFatsPer100g, setNewFatsPer100g] = useState('');
  const [showAiSuggest, setShowAiSuggest] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const handleAiAutofillGrocery = async () => {
    if (!newName.trim()) return;
    setAiLoading(true);
    try {
      const res = await estimateGroceryItemDetails(newName);
      if (res) {
        if (res.name) setNewName(res.name);
        if (res.emoji) setNewEmoji(res.emoji);
        if (res.dailyQty) setNewDailyQty(res.dailyQty);
        if (res.monthlyQty) setNewMonthlyQty(String(res.monthlyQty));
        if (res.unit) setNewUnit(res.unit);
        if (res.pricePerUnit) setNewPrice(String(res.pricePerUnit));
        if (res.proteinPerServing) setNewProtein(String(res.proteinPerServing));
        if (res.calPer100g) setNewCalPer100g(String(res.calPer100g));
        if (res.carbsPer100g) setNewCarbsPer100g(String(res.carbsPer100g));
        if (res.fatsPer100g) setNewFatsPer100g(String(res.fatsPer100g));
      }
    } catch (e) {
      console.error('Error auto-filling grocery item:', e);
    } finally {
      setAiLoading(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditPrice(String(item.pricePerUnit));
    setEditQty(String(item.monthlyQty));
  };

  const saveEdit = (id) => {
    onUpdateItem(id, {
      pricePerUnit: parseFloat(editPrice) || 0,
      monthlyQty: parseFloat(editQty) || 0,
    });
    setEditingId(null);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newName) return;
    onAddItem({
      id: `inv-${Date.now()}`,
      name: newName,
      emoji: newEmoji,
      dailyQty: newDailyQty,
      monthlyQty: parseFloat(newMonthlyQty) || 1,
      unit: newUnit,
      pricePerUnit: parseFloat(newPrice) || 0,
      category: 'Custom Grocery',
      proteinPerServing: parseInt(newProtein) || 0,
      calPer100g: parseFloat(newCalPer100g) || 0,
      carbsPer100g: parseFloat(newCarbsPer100g) || 0,
      fatsPer100g: parseFloat(newFatsPer100g) || 0,
    });
    setNewName('');
    setShowAddForm(false);
    setNewCalPer100g('');
    setNewCarbsPer100g('');
    setNewFatsPer100g('');
  };

  const getItemTotal = (item) => {
    if (item.unit === 'pcs') return item.monthlyQty * item.pricePerUnit;
    if (item.unit === 'pack' || item.unit === 'bottle' || item.unit === 'staple') return item.pricePerUnit;
    return item.monthlyQty * item.pricePerUnit;
  };

  const foodItems = inventory.filter((item) => item.category !== 'Supplements');
  const supplementItems = inventory.filter((item) => item.category === 'Supplements');

  const foodMonthlyCost = foodItems.reduce((sum, item) => sum + getItemTotal(item), 0);
  const foodDailyCost = foodMonthlyCost / 30;

  const suppMonthlyCost = supplementItems.reduce((sum, item) => sum + getItemTotal(item), 0);

  const isOverBudget = foodMonthlyCost > budgetLimit;

  return (
    <Card className="max-w-5xl mx-auto space-y-4">
      <CardTitle className="justify-between items-center flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-[#9b51e0]" />
          Monthly Food Stock & Daily Cost Calculator
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">₹{Math.round(foodDailyCost)}/day Food</Badge>
          <Badge variant={isOverBudget ? 'destructive' : 'primary'}>
            ₹{Math.round(foodMonthlyCost).toLocaleString('en-IN')} / ₹{budgetLimit.toLocaleString('en-IN')}/mo Food
          </Badge>
          <Button size="sm" variant="outline" onClick={() => setShowAiSuggest(!showAiSuggest)}>
            <Sparkles className="w-3.5 h-3.5 mr-1" /> AI Suggest
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
          </Button>
        </div>
      </CardTitle>

      <CardContent className="p-0 space-y-4">
        {/* Summary Banner */}
        <div className="p-4 bg-[#121215] border border-white/10 rounded-xl flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="text-xs font-sans uppercase text-zinc-400 font-semibold tracking-wider">
              Food Grocery Cost (Supplements Tracked Separately)
            </div>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-2xl font-sans font-extrabold text-[#9b51e0]">
                ₹{Math.round(foodDailyCost)}<span className="text-xs font-normal text-zinc-400">/day</span>
              </span>
              <span className="text-lg font-sans font-bold text-zinc-100">
                (₹{Math.round(foodMonthlyCost).toLocaleString('en-IN')}<span className="text-xs font-normal text-zinc-400">/month food</span>)
              </span>
              {suppMonthlyCost > 0 && (
                <span className="text-xs font-sans text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded">
                  + ₹{Math.round(suppMonthlyCost).toLocaleString('en-IN')}/mo Supplements
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-sans text-zinc-400">Grocery Budget (₹{budgetLimit.toLocaleString('en-IN')}/mo)</div>
            <div className={`text-sm font-sans font-bold ${isOverBudget ? 'text-red-400' : 'text-emerald-400'}`}>
              {isOverBudget
                ? `₹${Math.round(foodMonthlyCost - budgetLimit).toLocaleString('en-IN')} over food limit`
                : `₹${Math.round(budgetLimit - foodMonthlyCost).toLocaleString('en-IN')} under budget ✓`}
            </div>
          </div>
        </div>

        {/* AI Suggestions (Vegetarian & Healthy Staples) */}
        {showAiSuggest && (
          <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl">
            <div className="text-xs font-sans font-bold text-purple-300 uppercase tracking-wider mb-3">AI Suggested Grocery Items</div>
            <p className="text-xs text-zinc-400 mb-3">These are AI-suggested items based on your diet. Click to add them to your inventory. You can edit prices and quantities after adding.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                { name: 'Paneer (Low-Fat)', emoji: '🧀', cal: 265, protein: 36, carbs: 4, fats: 15 },
                { name: 'Basmati Rice', emoji: '🌾', cal: 130, protein: 5, carbs: 28, fats: 0.3 },
                { name: 'Fresh Curd', emoji: '🍧', cal: 60, protein: 6, carbs: 3, fats: 3 },
                { name: 'Soya Chunks', emoji: '🫘', cal: 400, protein: 52, carbs: 30, fats: 1 },
                { name: 'Peanut Butter', emoji: '🥜', cal: 588, protein: 25, carbs: 20, fats: 50 },
              ].map((sugg, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{sugg.emoji}</span>
                    <div>
                      <div className="text-xs font-sans font-semibold text-zinc-200">{sugg.name}</div>
                      <div className="text-[10px] text-zinc-400 font-sans">{sugg.cal} cal/100g · {sugg.protein}g P</div>
                    </div>
                  </div>
                  <Button size="sm" variant="default" onClick={() => {
                    onAddItem({
                      id: `inv-ai-${Date.now()}-${idx}`,
                      name: sugg.name,
                      emoji: sugg.emoji,
                      dailyQty: '100g',
                      monthlyQty: 3,
                      unit: 'kg',
                      pricePerUnit: 120,
                      category: 'AI Suggested',
                      proteinPerServing: sugg.protein,
                      calPer100g: sugg.cal,
                      carbsPer100g: sugg.carbs,
                      fatsPer100g: sugg.fats,
                    });
                  }}>
                    <Plus className="w-3 h-3 mr-1" /> Add
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Item Form */}
        {showAddForm && (
          <form onSubmit={handleAddSubmit} className="p-4 bg-[#121215] border border-purple-500/30 rounded-xl space-y-3">
            <div className="flex justify-between items-center">
              <div className="text-xs font-sans font-bold text-purple-300 uppercase tracking-wider">+ Add Custom Grocery Item</div>
              <button
                type="button"
                disabled={aiLoading || !newName.trim()}
                onClick={handleAiAutofillGrocery}
                className="text-[10px] text-purple-300 font-sans font-bold flex items-center gap-1 hover:text-purple-200 disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3 text-[#9b51e0]" />
                {aiLoading ? 'Estimating...' : '✨ AI Autofill Price & Macros'}
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Item Name</label>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Peanut Butter" required />
              </div>
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Daily Qty</label>
                <Input value={newDailyQty} onChange={(e) => setNewDailyQty(e.target.value)} placeholder="30g" />
              </div>
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Monthly Qty</label>
                <Input value={newMonthlyQty} onChange={(e) => setNewMonthlyQty(e.target.value)} placeholder="1.0" />
              </div>
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Price/Unit (₹)</label>
                <Input value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="450" />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Calories/100g</label>
                <Input type="number" value={newCalPer100g} onChange={(e) => setNewCalPer100g(e.target.value)} placeholder="400" />
              </div>
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Carbs/100g</label>
                <Input type="number" value={newCarbsPer100g} onChange={(e) => setNewCarbsPer100g(e.target.value)} placeholder="50" />
              </div>
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Fats/100g</label>
                <Input type="number" value={newFatsPer100g} onChange={(e) => setNewFatsPer100g(e.target.value)} placeholder="20" />
              </div>
              <div>
                <label className="text-[10px] font-sans text-zinc-400 uppercase">Protein/100g</label>
                <Input type="number" value={newProtein} onChange={(e) => setNewProtein(e.target.value)} placeholder="10" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
              <Button type="submit" variant="default" size="sm">Save Item</Button>
            </div>
          </form>
        )}

        {/* Inventory Table */}
        {inventory.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs font-sans">
            <Package className="w-8 h-8 mx-auto text-zinc-600 mb-2" />
            No inventory items yet. Run the AI Wizard to generate a grocery list.
          </div>
        ) : (
          <div className="overflow-x-auto border border-white/10 rounded-xl">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-zinc-400 font-sans uppercase text-[10px]">
                  <th className="p-3">Item</th>
                  <th className="p-3">Daily Portion</th>
                  <th className="p-3">Daily Cost</th>
                  <th className="p-3">Monthly Stock</th>
                  <th className="p-3">Unit Rate</th>
                  <th className="p-3">Macros/100g</th>
                  <th className="p-3">Monthly Cost</th>
                  <th className="p-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {inventory.map((item) => {
                  const isEditing = editingId === item.id;
                  const itemTotal = getItemTotal(item);
                  const dailyCost = itemTotal / 30;

                  return (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-semibold text-zinc-100 flex items-center gap-2">
                        <span className="text-lg">{item.emoji || '📦'}</span>
                        <div>
                          <div>{item.name}</div>
                          <div className="text-[10px] text-zinc-400 font-normal">{item.category}</div>
                        </div>
                      </td>
                      <td className="p-3 text-zinc-300">{item.dailyQty}</td>
                      <td className="p-3 font-bold text-[#9b51e0]">
                        {dailyCost > 0 ? `₹${dailyCost.toFixed(1)}/day` : 'FREE'}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <Input value={editQty} onChange={(e) => setEditQty(e.target.value)} className="h-7 w-20 text-xs" />
                        ) : (
                          <span className="text-zinc-200">{item.monthlyQty} {item.unit}</span>
                        )}
                      </td>
                      <td className="p-3">
                        {isEditing ? (
                          <Input value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="h-7 w-24 text-xs" />
                        ) : (
                          <span className="text-zinc-300">₹{item.pricePerUnit} / {item.unit}</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="text-[10px] text-zinc-300 font-sans">
                          {item.calPer100g ? `${item.calPer100g}cal` : '—'} · {item.proteinPerServing ? `${item.proteinPerServing}g P` : '—'}
                        </div>
                      </td>
                      <td className="p-3 font-bold text-zinc-100">₹{Math.round(itemTotal).toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right">
                        {isEditing ? (
                          <Button size="sm" variant="default" onClick={() => saveEdit(item.id)}>
                            <Check className="w-3.5 h-3.5" />
                          </Button>
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => startEdit(item)} title="Edit price or quantity">
                              <Edit2 className="w-3.5 h-3.5 text-zinc-400" />
                            </Button>
                            {onDeleteItem && (
                              <Button size="sm" variant="ghost" onClick={() => onDeleteItem(item.id)} title="Delete item">
                                <Trash2 className="w-3.5 h-3.5 text-zinc-500 hover:text-red-400" />
                              </Button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
