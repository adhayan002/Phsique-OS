import React, { useState, useEffect } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { X, Plus, Sparkles, Edit2, Utensils, Check } from 'lucide-react';
import { estimateMealMacrosAndCost, buildMealFromInventory } from '../lib/geminiClient';

const CATEGORY_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Pre-Workout', 'Post-Workout'];
const EMOJI_OPTIONS = ['🥣', '🧀', '🥗', '🍛', '🥤', '🍌', '🥜', '🫘', '🍞', '🥚', '🍲', '🥑'];

export function AddMealModal({ open, onClose, onAddMeal, onUpdateMeal, mealToEdit, inventory = [] }) {
  const [activeTab, setActiveTab] = useState('custom'); // 'custom' | 'stock'
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🥣');
  const [time, setTime] = useState('12:00 PM');
  const [category, setCategory] = useState('Lunch');
  const [items, setItems] = useState('');
  const [servingSize, setServingSize] = useState('100');
  const [servingUnit, setServingUnit] = useState('g');
  const [calPer100g, setCalPer100g] = useState('');
  const [pPer100g, setPPer100g] = useState('');
  const [cPer100g, setCPer100g] = useState('');
  const [fPer100g, setFPer100g] = useState('');
  const [cost, setCost] = useState('');
  const [directCal, setDirectCal] = useState('');
  const [directP, setDirectP] = useState('');
  const [directC, setDirectC] = useState('');
  const [directF, setDirectF] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [selectedStockIds, setSelectedStockIds] = useState([]);

  useEffect(() => {
    if (mealToEdit) {
      setName(mealToEdit.name || '');
      setEmoji(mealToEdit.emoji || '🥣');
      setTime(mealToEdit.time || '12:00 PM');
      setCategory(mealToEdit.category || 'Lunch');
      setItems(mealToEdit.items || '');
      setCost(mealToEdit.cost ? String(mealToEdit.cost) : '');
      setDirectCal(mealToEdit.cal ? String(mealToEdit.cal) : '');
      setDirectP(mealToEdit.p ? String(mealToEdit.p) : '');
      setDirectC(mealToEdit.c ? String(mealToEdit.c) : '');
      setDirectF(mealToEdit.f ? String(mealToEdit.f) : '');
    } else {
      setName('');
      setEmoji('🥣');
      setTime('12:00 PM');
      setCategory('Lunch');
      setItems('');
      setCost('');
      setCalPer100g('');
      setPPer100g('');
      setCPer100g('');
      setFPer100g('');
      setDirectCal('');
      setDirectP('');
      setDirectC('');
      setDirectF('');
    }
  }, [mealToEdit, open]);

  if (!open) return null;

  const calculateActuals = () => {
    if (directCal || directP || directC || directF) {
      return {
        cal: parseInt(directCal) || 0,
        p: parseFloat(directP) || 0,
        c: parseFloat(directC) || 0,
        f: parseFloat(directF) || 0,
      };
    }
    const size = parseFloat(servingSize) || 100;
    const cal = Math.round((parseFloat(calPer100g) || 0) * (size / 100));
    const p = Math.round((parseFloat(pPer100g) || 0) * (size / 100) * 10) / 10;
    const c = Math.round((parseFloat(cPer100g) || 0) * (size / 100) * 10) / 10;
    const f = Math.round((parseFloat(fPer100g) || 0) * (size / 100) * 10) / 10;
    return { cal, p, c, f };
  };

  const actuals = calculateActuals();

  const handleAiEstimate = async () => {
    if (!name.trim()) return;
    setAiLoading(true);
    try {
      const res = await estimateMealMacrosAndCost(name, items);
      if (res) {
        if (res.emoji) setEmoji(res.emoji);
        if (res.category && CATEGORY_OPTIONS.includes(res.category)) setCategory(res.category);
        if (res.items) setItems(res.items);
        if (res.cal) setDirectCal(String(res.cal));
        if (res.p) setDirectP(String(res.p));
        if (res.c) setDirectC(String(res.c));
        if (res.f) setDirectF(String(res.f));
        if (res.cost) setCost(String(res.cost));
        if (res.calPer100g) setCalPer100g(String(res.calPer100g));
        if (res.pPer100g) setPPer100g(String(res.pPer100g));
        if (res.cPer100g) setCPer100g(String(res.cPer100g));
        if (res.fPer100g) setFPer100g(String(res.fPer100g));
      }
    } catch (e) {
      console.error('Error estimating meal macros:', e);
    } finally {
      setAiLoading(false);
    }
  };

  const toggleStockSelect = (id) => {
    setSelectedStockIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBuildFromStock = async () => {
    const selectedItems = inventory.filter((item) => selectedStockIds.includes(item.id));
    if (selectedItems.length === 0) return;

    setAiLoading(true);
    try {
      const res = await buildMealFromInventory(selectedItems, category);
      if (res) {
        setName(res.name || '');
        if (res.emoji) setEmoji(res.emoji);
        if (res.category) setCategory(res.category);
        if (res.time) setTime(res.time);
        if (res.items) setItems(res.items);
        if (res.cal) setDirectCal(String(res.cal));
        if (res.p) setDirectP(String(res.p));
        if (res.c) setDirectC(String(res.c));
        if (res.f) setDirectF(String(res.f));
        if (res.cost) setCost(String(res.cost));
        setActiveTab('custom');
      }
    } catch (e) {
      console.error('Error building meal from stock:', e);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const mealData = {
      name: name.trim(),
      emoji,
      time,
      category,
      items: items.trim(),
      cal: actuals.cal,
      p: actuals.p,
      c: actuals.c,
      f: actuals.f,
      cost: parseInt(cost) || 0,
      servingSize: parseFloat(servingSize) || 100,
      servingUnit,
    };

    if (mealToEdit && onUpdateMeal) {
      onUpdateMeal(mealToEdit.id, mealData);
    } else if (onAddMeal) {
      onAddMeal(mealData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <Card className="border-purple-500/50 bg-[#121215] shadow-2xl">
          <CardTitle className="justify-between items-center border-b border-white/10 pb-3 p-4">
            <div className="flex items-center gap-2">
              {mealToEdit ? (
                <>
                  <Edit2 className="w-5 h-5 text-[#9b51e0]" />
                  Edit Meal
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 text-[#9b51e0]" />
                  Add Meal
                </>
              )}
            </div>
            <button onClick={onClose} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </CardTitle>

          <CardContent className="p-4 space-y-4">
            {/* Sub-tab selection */}
            {!mealToEdit && (
              <div className="flex gap-2 bg-[#121215] border border-white/10 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('custom')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all ${
                    activeTab === 'custom'
                      ? 'bg-[#9b51e0]/20 border border-[#9b51e0] text-purple-200 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Custom Meal Form
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('stock')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all flex items-center justify-center gap-1 ${
                    activeTab === 'stock'
                      ? 'bg-[#9b51e0]/20 border border-[#9b51e0] text-purple-200 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" /> AI Build from Stock
                </button>
              </div>
            )}

            {activeTab === 'stock' && !mealToEdit ? (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-200">
                  ✨ Select items from your daily grocery checklist/stock to combine into a high-protein recipe.
                </div>

                {inventory.length === 0 ? (
                  <div className="text-center py-6 text-xs text-zinc-500 font-sans">
                    No grocery stock items in your inventory. Add items to your inventory first.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {inventory.map((item) => {
                      const isSelected = selectedStockIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => toggleStockSelect(item.id)}
                          className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 text-purple-200'
                              : 'bg-white/5 border-white/10 text-zinc-300 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.emoji || '📦'}</span>
                            <div>
                              <div className="text-xs font-semibold">{item.name}</div>
                              <div className="text-[10px] text-zinc-400">{item.dailyQty} · ₹{item.pricePerUnit}/{item.unit}</div>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-[#9b51e0]" />}
                        </div>
                      );
                    })}
                  </div>
                )}

                <Button
                  type="button"
                  disabled={aiLoading || selectedStockIds.length === 0}
                  onClick={handleBuildFromStock}
                  className="w-full bg-[#9b51e0] hover:bg-[#8b31d0]"
                >
                  {aiLoading ? '✨ AI Building Recipe...' : '✨ Generate Meal with AI'}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Emoji picker */}
                <div>
                  <label className="text-[10px] font-sans text-zinc-400 uppercase block mb-1">Meal Icon</label>
                  <div className="flex flex-wrap gap-1.5">
                    {EMOJI_OPTIONS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEmoji(em)}
                        className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all ${
                          emoji === em
                            ? 'bg-[#9b51e0]/20 border-2 border-[#9b51e0] scale-110'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name + AI Autofill */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-sans text-zinc-400 uppercase">Meal Name</label>
                    <button
                      type="button"
                      disabled={aiLoading || !name.trim()}
                      onClick={handleAiEstimate}
                      className="text-[10px] text-purple-300 font-sans font-bold flex items-center gap-1 hover:text-purple-200 disabled:opacity-50"
                    >
                      <Sparkles className="w-3 h-3 text-[#9b51e0]" />
                      {aiLoading ? 'Estimating...' : 'AI Autofill Macros & Cost'}
                    </button>
                  </div>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 200g Paneer Bhurji + 3 Roti" required />
                </div>

                {/* Time & Category */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-sans text-zinc-400 uppercase block mb-1">Time</label>
                    <Input value={time} onChange={(e) => setTime(e.target.value)} placeholder="1:30 PM" />
                  </div>
                  <div>
                    <label className="text-[10px] font-sans text-zinc-400 uppercase block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/40 text-xs text-zinc-200 font-sans p-2.5"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Direct Macros inputs */}
                <div>
                  <label className="text-[10px] font-sans text-zinc-400 uppercase block mb-1">Meal Macros & Daily Cost (₹)</label>
                  <div className="grid grid-cols-5 gap-2">
                    <div>
                      <div className="text-[9px] text-zinc-500 text-center mb-0.5">Cal (kcal)</div>
                      <Input type="number" value={directCal} onChange={(e) => setDirectCal(e.target.value)} placeholder="550" className="text-center text-xs" />
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-500 text-center mb-0.5">Protein (g)</div>
                      <Input type="number" value={directP} onChange={(e) => setDirectP(e.target.value)} placeholder="45" className="text-center text-xs" />
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-500 text-center mb-0.5">Carbs (g)</div>
                      <Input type="number" value={directC} onChange={(e) => setDirectC(e.target.value)} placeholder="60" className="text-center text-xs" />
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-500 text-center mb-0.5">Fats (g)</div>
                      <Input type="number" value={directF} onChange={(e) => setDirectF(e.target.value)} placeholder="12" className="text-center text-xs" />
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-500 text-center mb-0.5">Cost (₹)</div>
                      <Input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="65" className="text-center text-xs" />
                    </div>
                  </div>
                </div>

                {/* Items description */}
                <div>
                  <label className="text-[10px] font-sans text-zinc-400 uppercase block mb-1">Ingredients Breakdown</label>
                  <textarea
                    value={items}
                    onChange={(e) => setItems(e.target.value)}
                    placeholder="e.g. 200g low-fat paneer, 3 whole wheat chapatis, 100g fresh curd, salad"
                    rows={2}
                    className="w-full rounded-xl border border-white/10 bg-black/40 text-xs text-zinc-200 font-sans p-3 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#9b51e0]/50 resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button type="button" variant="outline" className="w-1/2" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" className="w-1/2 bg-[#9b51e0] hover:bg-[#8b31d0]">
                    {mealToEdit ? 'Save Changes' : 'Save Meal'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
