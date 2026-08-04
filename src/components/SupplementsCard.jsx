import React, { useState, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { CheckCircle2, Circle, Plus, Trash2, X, Sparkles } from 'lucide-react';

export const SupplementsCard = memo(function SupplementsCard({
  supplements = [],
  supplementStackText = '',
  onAddSupplement,
  onDeleteSupplement,
  onAddMeal,
}) {
  const [done, setDone] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDose, setNewDose] = useState('');
  const [newEmoji, setNewEmoji] = useState('💊');

  const toggle = (id) => {
    setDone((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogAsMeal = (supp) => {
    onAddMeal?.({
      name: `1 Scoop ${supp.name}`,
      emoji: supp.emoji || '🥤',
      time: '5:00 PM',
      category: 'Snack',
      items: `1 scoop ${supp.name} ${supp.dose ? `(${supp.dose})` : ''} + 250ml cold water / milk`,
      cal: 130,
      p: 25,
      c: 3,
      f: 1.5,
      cost: 65,
    });
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    onAddSupplement?.({
      name: newName.trim(),
      dose: newDose.trim(),
      emoji: newEmoji || '💊',
    });

    setNewName('');
    setNewDose('');
    setNewEmoji('💊');
    setShowAddForm(false);
  };

  const EMOJI_OPTIONS = ['💊', '🔵', '🥤', '⚡', '🌿', '🌙'];

  const hasStackText = supplementStackText && supplementStackText.trim().length > 0;
  const parsedStackItems = hasStackText
    ? supplementStackText.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <Card className="h-[280px] flex flex-col justify-between p-4 bg-[#121215] border border-white/10 rounded-2xl">
      <CardTitle className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          <span className="font-sans font-bold text-sm text-zinc-100">Supplements Stack</span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-[10px] h-7 px-2.5 rounded-lg border-white/10"
        >
          {showAddForm ? (
            <>
              <X className="w-3 h-3 mr-1" /> Cancel
            </>
          ) : (
            <>
              <Plus className="w-3 h-3 mr-1" /> Add Item
            </>
          )}
        </Button>
      </CardTitle>

      <CardContent className="p-0 flex-1 flex flex-col justify-between pt-3 overflow-hidden">
        {/* Add Form */}
        {showAddForm ? (
          <form
            onSubmit={handleAdd}
            className="p-2.5 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-2 text-xs"
          >
            <div className="text-[10px] font-sans font-bold text-purple-300 uppercase tracking-wider">
              + New Supplement
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <div className="space-y-1.5">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name (e.g. Creatine)"
                  className="text-xs h-7"
                  required
                />
                <Input
                  value={newDose}
                  onChange={(e) => setNewDose(e.target.value)}
                  placeholder="Dose (e.g. 5g)"
                  className="text-xs h-7"
                />
              </div>
              <div className="flex flex-wrap gap-1 w-16">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setNewEmoji(em)}
                    className={`w-6 h-6 rounded-md text-xs flex items-center justify-center ${
                      newEmoji === em ? 'bg-[#9b51e0] text-white' : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" size="sm" className="w-full h-7 text-xs bg-[#9b51e0] hover:bg-[#8b31d0]">
              Save Supplement
            </Button>
          </form>
        ) : (
          <div className="flex-1 overflow-y-auto pr-1 space-y-2 max-h-[190px]">
            {/* AI Protocol Stack (Always visible if stack text exists) */}
            {hasStackText && (
              <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 mb-2">
                <div className="text-[10px] text-purple-300 uppercase font-bold mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#9b51e0]" /> AI Protocol Stack
                </div>
                <div className="space-y-1">
                  {parsedStackItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-zinc-200 font-sans font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9b51e0] shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {supplements.length === 0 && !hasStackText && (
              <div className="py-8 text-center text-zinc-500 text-xs font-sans space-y-1">
                <div className="text-xl">💊</div>
                <div>No supplements added yet.</div>
                <div className="text-[10px] text-zinc-500">Tap "+ Add Item" to track your stack.</div>
              </div>
            )}

            {/* Custom Supplements List */}
            {supplements.map((s) => {
              const isDone = !!done[s.id];
              return (
                <div
                  key={s.id}
                  className={`p-2 rounded-xl border transition-all flex items-center justify-between group ${
                    isDone
                      ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 opacity-80 shadow-sm shadow-purple-500/20'
                      : 'bg-black/30 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div
                    className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                    onClick={() => toggle(s.id)}
                  >
                    <span className="text-base">{s.emoji || '💊'}</span>
                    <div className="truncate">
                      <div
                        className={`font-sans text-xs font-semibold truncate ${
                          isDone ? 'line-through text-purple-300/60' : 'text-zinc-200'
                        }`}
                      >
                        {s.name} {s.dose ? `(${s.dose})` : ''}
                      </div>
                      <div className="text-[9px] text-zinc-400 font-sans">Daily</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {(s.name?.toLowerCase().includes('whey') || s.name?.toLowerCase().includes('protein')) && onAddMeal && (
                      <button
                        onClick={() => handleLogAsMeal(s)}
                        className="px-1.5 py-0.5 rounded text-[9px] font-sans font-bold bg-[#9b51e0]/20 text-purple-200 border border-purple-500/40 hover:bg-[#9b51e0]/40 transition-all shrink-0"
                        title="Add 1 scoop to daily meals list"
                      >
                        + Meal
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteSupplement?.(s.id)}
                      className="w-5 h-5 rounded flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <button onClick={() => toggle(s.id)} className="shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-[#9b51e0]" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-500" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
});
