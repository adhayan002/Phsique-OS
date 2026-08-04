import React, { useState, useEffect } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button, AceternityMagicButton } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Sparkles, Dumbbell, Utensils, IndianRupee, ArrowRight, Check, X, Moon, Pill, Plus, RefreshCw } from 'lucide-react';
import CurrencyTag from './ui/CurrencyTag';
import { generateAIProtocolPlan } from '../lib/geminiClient';
import { getFallbackProtocolPlan } from '../data/appData';

const DIET_OPTIONS = [
  '🥗 Pure Vegetarian',
  '🥚 Eggetarian',
  '🍗 Non-Vegetarian',
  '🥩 High Protein Cut',
  '🥑 Keto / Low-Carb',
  '🥛 Dairy-Free',
];

const QUICK_SUPPS = [
  { emoji: '🔵', name: 'Creatine Monohydrate', dose: '5g' },
  { emoji: '🥤', name: 'Whey Protein', dose: '1 scoop' },
  { emoji: '⚡', name: 'Pre-Workout', dose: '1 scoop' },
  { emoji: '💊', name: 'Multivitamin & Omega-3', dose: '1 cap' },
  { emoji: '🌙', name: 'Magnesium Glycinate', dose: '400mg' },
  { emoji: '🌿', name: 'Ashwagandha KSM-66', dose: '500mg' },
];

// Unified Aceternity Design System Tokens
const OPTION_ACTIVE_CLASS =
  'bg-gradient-to-br from-[#9b51e0] to-[#7b2cbf] border border-purple-400 text-white font-extrabold shadow-lg shadow-purple-500/35 scale-[1.02] transition-all duration-200';

const OPTION_INACTIVE_CLASS =
  'bg-white/5 border border-white/10 text-zinc-400 font-semibold hover:text-zinc-200 hover:border-purple-500/40 hover:bg-white/10 transition-all duration-200';

export function AIOnboardingModal({ open, onClose, onApplyProtocol, userProfile }) {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState('Fat Loss Cut');
  const [currentWeight, setCurrentWeight] = useState('86');
  const [targetWeight, setTargetWeight] = useState('78');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [gymDays, setGymDays] = useState(5);
  const [dietPreference, setDietPreference] = useState('🥗 Pure Vegetarian');
  const [monthlyBudget, setMonthlyBudget] = useState('6500');
  const [supplementStackText, setSupplementStackText] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);

  // Pre-fill fields whenever modal opens or userProfile updates (supports re-running multiple times)
  useEffect(() => {
    if (open && userProfile) {
      if (userProfile.goal) setGoal(userProfile.goal);
      if (userProfile.currentWeight) setCurrentWeight(String(userProfile.currentWeight));
      if (userProfile.targetWeight) setTargetWeight(String(userProfile.targetWeight));
      if (userProfile.sleepHours) setSleepHours(String(userProfile.sleepHours));
      if (userProfile.gymDays) setGymDays(userProfile.gymDays);
      if (userProfile.dietPreference) setDietPreference(userProfile.dietPreference);
      if (userProfile.monthlyBudget) setMonthlyBudget(String(userProfile.monthlyBudget));
      if (userProfile.supplementStack) setSupplementStackText(userProfile.supplementStack);
      setStep(1);
      setGeneratedPlan(null);
    }
  }, [open, userProfile]);

  if (!open) return null;

  const addQuickSupp = (supp) => {
    const entry = `${supp.name} ${supp.dose}`;
    setSupplementStackText((prev) => {
      if (prev.toLowerCase().includes(supp.name.toLowerCase())) return prev;
      return prev ? `${prev}, ${entry}` : entry;
    });
  };

  const handleGenerate = async () => {
    setLoading(true);
    const updatedProfile = {
      goal,
      currentWeight: parseFloat(currentWeight) || 86,
      targetWeight: parseFloat(targetWeight) || 78,
      startWeight: userProfile?.startWeight || parseFloat(currentWeight) || 86,
      sleepHours: parseFloat(sleepHours) || 7.5,
      gymDays,
      dietPreference,
      monthlyBudget: parseFloat(monthlyBudget) || 6500,
      supplementStack: supplementStackText,
    };

    try {
      const plan = await generateAIProtocolPlan({
        goal,
        currentWeight,
        targetWeight,
        sleepHours,
        gymDays,
        dietPreference,
        supplementStack: supplementStackText,
        monthlyBudget,
      });

      if (plan) {
        const fullPlan = { ...plan, userProfile: updatedProfile };
        setGeneratedPlan(fullPlan);
        setStep(4);
      } else {
        const defaultPlan = getFallbackProtocolPlan(updatedProfile);
        setGeneratedPlan(defaultPlan);
        setStep(4);
      }
    } catch (err) {
      console.error('Error generating AI plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedPlan) {
      onApplyProtocol(generatedPlan);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <Card className="border border-purple-500/40 bg-[#0d0d10]/95 backdrop-blur-2xl shadow-[0_0_50px_rgba(155,81,224,0.15)] rounded-3xl overflow-hidden">
          <CardTitle className="justify-between items-center border-b border-white/10 pb-4 p-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                <Sparkles className="w-4.5 h-4.5 text-[#9b51e0] animate-pulse" />
              </div>
              <div>
                <h3 className="font-sans text-base font-bold text-zinc-100">AI Protocol & Diet Setup Wizard</h3>
                <p className="text-[10px] text-zinc-400 font-sans">Customize your AI bodybuilding split & budget targets</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </CardTitle>

          <CardContent className="p-5 space-y-6">
            {/* Aceternity UI Unified Step Pill Tabs */}
            <div className="flex gap-2 p-1.5 bg-black/60 border border-white/10 rounded-2xl">
              {[
                { s: 1, label: '1. Stats' },
                { s: 2, label: '2. Diet' },
                { s: 3, label: '3. Budget' },
                { s: 4, label: '4. Review' },
              ].map((item) => {
                const isActive = step === item.s;
                const isDone = step > item.s;
                return (
                  <button
                    key={item.s}
                    type="button"
                    onClick={() => {
                      if (step > item.s || generatedPlan) setStep(item.s);
                    }}
                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-sans transition-all duration-200 flex items-center justify-center gap-1.5 whitespace-nowrap ${isActive
                        ? OPTION_ACTIVE_CLASS
                        : isDone
                          ? 'bg-purple-500/15 border border-purple-500/30 text-purple-200 font-bold hover:bg-purple-500/25'
                          : 'text-zinc-500 hover:text-zinc-300 font-semibold'
                      }`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5 text-purple-300 shrink-0" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2.5">
                    Select Primary Fitness Goal
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {['Fat Loss Cut', 'Body Recomp', 'Lean Bulk'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGoal(g)}
                        className={`p-3.5 rounded-2xl text-xs font-sans transition-all text-center ${goal === g ? OPTION_ACTIVE_CLASS : OPTION_INACTIVE_CLASS
                          }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-semibold block mb-1.5">Current Weight (kg)</label>
                    <Input type="number" value={currentWeight} onChange={(e) => setCurrentWeight(e.target.value)} placeholder="86" className="bg-black/50 border-white/10 rounded-2xl p-3 text-sm font-bold" />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-400 font-semibold block mb-1.5">Target Weight (kg)</label>
                    <Input type="number" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} placeholder="78" className="bg-black/50 border-white/10 rounded-2xl p-3 text-sm font-bold" />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5 mb-1.5">
                    <Moon className="w-4 h-4 text-purple-400" /> Daily Sleep Duration (Hours/Night)
                  </label>
                  <Input type="number" step="0.5" value={sleepHours} onChange={(e) => setSleepHours(e.target.value)} placeholder="7.5" className="bg-black/50 border-white/10 rounded-2xl p-3 text-sm font-bold" />
                  <p className="text-[11px] text-zinc-400 mt-1.5">Gemini AI will adjust rest-day calorie targets and recovery guidance based on your sleep depth.</p>
                </div>

                <div className="pt-3">
                  <AceternityMagicButton className="w-full h-11 text-sm font-bold" onClick={() => setStep(2)} icon={ArrowRight}>
                    Next: Diet & Schedule
                  </AceternityMagicButton>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2.5 flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-purple-400" /> Select Diet Preference
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {DIET_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDietPreference(opt)}
                        className={`p-3.5 rounded-2xl text-xs font-sans transition-all text-left ${dietPreference === opt ? OPTION_ACTIVE_CLASS : OPTION_INACTIVE_CLASS
                          }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2.5">Training Days per Week</label>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[3, 4, 5, 6].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setGymDays(days)}
                        className={`p-3.5 rounded-2xl text-xs font-sans transition-all text-center ${gymDays === days ? OPTION_ACTIVE_CLASS : OPTION_INACTIVE_CLASS
                          }`}
                      >
                        <Dumbbell className={`w-4 h-4 mx-auto mb-1 ${gymDays === days ? 'text-white' : 'text-purple-300'}`} />
                        {days} Days / wk
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3">
                  <Button variant="outline" className="h-11 rounded-xl text-xs font-bold" onClick={() => setStep(1)}>Back</Button>
                  <AceternityMagicButton className="w-full h-11 text-xs font-bold" onClick={() => setStep(3)} icon={ArrowRight}>
                    Next: Target Budget
                  </AceternityMagicButton>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2 flex items-center gap-1.5">
                    <IndianRupee className="w-4 h-4 text-purple-400" /> Target Monthly Budget
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-4 h-4 absolute left-3.5 top-3.5 text-purple-400" />
                    <Input
                      type="number"
                      value={monthlyBudget}
                      onChange={(e) => setMonthlyBudget(e.target.value)}
                      className="pl-10 text-base font-bold font-sans bg-black/50 border-white/10 rounded-2xl p-3.5"
                      placeholder="6500"
                    />
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-2">
                    Gemini AI will generate a daily grocery shopping inventory list that strictly stays under this monthly budget limit.
                  </p>
                </div>

                <div>
                  <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-purple-400" /> Your Supplement Stack
                  </label>

                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {QUICK_SUPPS.map((s) => (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => addQuickSupp(s)}
                        className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] font-sans font-semibold text-zinc-300 hover:text-purple-200 hover:border-purple-500/40 hover:bg-purple-500/10 transition-all flex items-center gap-1.5"
                      >
                        <span>{s.emoji}</span>
                        <span>{s.name}</span>
                        <Plus className="w-3.5 h-3.5 text-purple-400" />
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={supplementStackText}
                    onChange={(e) => setSupplementStackText(e.target.value)}
                    placeholder="e.g. Creatine 5g daily, Whey Protein 1 scoop post-workout, Ashwagandha 500mg before bed..."
                    rows={3}
                    className="w-full rounded-2xl border border-white/10 bg-black/50 text-xs text-zinc-200 font-sans p-3.5 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#9b51e0]/50 focus:border-[#9b51e0]/50 resize-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3">
                  <Button variant="outline" className="h-11 rounded-xl text-xs font-bold" onClick={() => setStep(2)}>Back</Button>
                  <AceternityMagicButton disabled={loading} className="w-full h-11 text-xs font-bold" onClick={handleGenerate} icon={Sparkles}>
                    {loading ? 'Generating Plan...' : '✨ Generate Protocol'}
                  </AceternityMagicButton>
                </div>
              </div>
            )}

            {step === 4 && generatedPlan && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-xs text-purple-200 leading-relaxed font-sans">
                  ⚡ <strong>AI Protocol Ready!</strong> Tailored for {dietPreference} diet, {sleepHours}h sleep, and {gymDays}-Day split under <CurrencyTag amount={monthlyBudget} />/mo.
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="font-extrabold text-[#9b51e0] text-xl">{generatedPlan.gymDayTargets?.cal || 1990} kcal</div>
                    <div className="text-[10px] text-zinc-400 uppercase font-sans font-bold mt-1">Gym Day Target</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="font-extrabold text-[#00D4FF] text-xl">{generatedPlan.restDayTargets?.cal || 1650} kcal</div>
                    <div className="text-[10px] text-zinc-400 uppercase font-sans font-bold mt-1">Rest Day Target</div>
                  </div>
                </div>

                {supplementStackText && (
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-[10px] text-zinc-400 uppercase font-sans font-bold mb-1">Supplement Stack</div>
                    <div className="text-xs text-zinc-200 font-sans">{supplementStackText}</div>
                  </div>
                )}

                <div className="pt-2">
                  <AceternityMagicButton className="w-full h-12 text-sm font-bold" onClick={handleApply} icon={Sparkles}>
                    🚀 Apply & Launch Protocol
                  </AceternityMagicButton>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
