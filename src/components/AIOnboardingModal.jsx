import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button, AceternityMagicButton } from './ui/button';
import { Input } from './ui/input';
import { Sparkles, Dumbbell, Utensils, ArrowRight, Check, X, Moon, Pill, Plus } from 'lucide-react';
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

const stepVariants = {
  enter: (dir) => ({
    x: dir > 0 ? 24 : -24,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir) => ({
    x: dir > 0 ? -24 : 24,
    opacity: 0,
  }),
};

export function AIOnboardingModal({ open, onClose, onApplyProtocol, userProfile }) {
  const [step, setStep] = useState(1);
  const [unlockedStep, setUnlockedStep] = useState(1);
  const [direction, setDirection] = useState(1);

  const [goal, setGoal] = useState('Fat Loss Cut');
  const [currentWeight, setCurrentWeight] = useState('86');
  const [targetWeight, setTargetWeight] = useState('78');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [gymDays, setGymDays] = useState(5);
  const [dietPreference, setDietPreference] = useState('🥗 Pure Vegetarian');
  const [monthlyBudget, setMonthlyBudget] = useState('6500');
  const [supplementStackText, setSupplementStackText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (userProfile) {
        if (userProfile.goal) setGoal(userProfile.goal);
        if (userProfile.currentWeight) setCurrentWeight(String(userProfile.currentWeight));
        if (userProfile.targetWeight) setTargetWeight(String(userProfile.targetWeight));
        if (userProfile.sleepHours) setSleepHours(String(userProfile.sleepHours));
        if (userProfile.gymDays) setGymDays(userProfile.gymDays);
        if (userProfile.dietPreference) setDietPreference(userProfile.dietPreference);
        if (userProfile.monthlyBudget) setMonthlyBudget(String(userProfile.monthlyBudget));
        if (userProfile.supplementStack) setSupplementStackText(userProfile.supplementStack);
      }
      setStep(1);
      setUnlockedStep(userProfile?.currentWeight ? 3 : 1);
      setDirection(1);
    }
  }, [open, userProfile]);

  if (!open) return null;

  const isStep1Valid = Boolean(
    goal &&
    currentWeight &&
    parseFloat(currentWeight) > 0 &&
    targetWeight &&
    parseFloat(targetWeight) > 0 &&
    sleepHours &&
    parseFloat(sleepHours) > 0
  );

  const isStep2Valid = Boolean(dietPreference && gymDays && gymDays > 0);

  const isStep3Valid = Boolean(monthlyBudget && parseFloat(monthlyBudget) > 0);

  const changeStep = (targetStep) => {
    if (targetStep === step) return;
    setDirection(targetStep > step ? 1 : -1);
    setStep(targetStep);
  };

  const handleNextToStep2 = () => {
    if (isStep1Valid) {
      setUnlockedStep((prev) => Math.max(prev, 2));
      changeStep(2);
    }
  };

  const handleNextToStep3 = () => {
    if (isStep2Valid) {
      setUnlockedStep((prev) => Math.max(prev, 3));
      changeStep(3);
    }
  };

  const addQuickSupp = (supp) => {
    const entry = `${supp.name} ${supp.dose}`;
    setSupplementStackText((prev) => {
      if (prev.toLowerCase().includes(supp.name.toLowerCase())) return prev;
      return prev ? `${prev}, ${entry}` : entry;
    });
  };

  const handleGenerate = async () => {
    if (!isStep3Valid) return;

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

      const fullPlan = plan
        ? { ...plan, userProfile: updatedProfile }
        : getFallbackProtocolPlan(updatedProfile);

      onApplyProtocol(fullPlan);
      onClose();
    } catch (err) {
      console.error('Error generating AI plan:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150 transform-gpu gpu-hardware">
      <Card className="w-full max-w-xl max-h-[88vh] flex flex-col border border-white/10 bg-[#0d0d10] shadow-[0_0_50px_rgba(155,81,224,0.15)] rounded-3xl overflow-hidden transform-gpu gpu-hardware">
        <CardTitle className="shrink-0 flex items-center justify-between border-b border-white/10 p-5 sm:px-6 sm:py-4">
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

        <CardContent className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar pb-8 overflow-x-hidden transform-gpu">
          <LayoutGroup id="ai-wizard-modal">
            {/* Stepper Pills */}
            <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-[#121215] border border-white/10 rounded-2xl relative transform-gpu">
              {[
                { s: 1, label: '1. Stats' },
                { s: 2, label: '2. Diet' },
                { s: 3, label: '3. Budget' },
              ].map((item) => {
                const isActive = step === item.s;
                const isUnlocked = item.s <= unlockedStep;
                const isDone = item.s < step;

                return (
                  <button
                    key={item.s}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => isUnlocked && changeStep(item.s)}
                    className={`relative py-2.5 px-3 rounded-xl text-xs font-sans font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap transform-gpu ${
                      isActive
                        ? 'text-white font-extrabold'
                        : isUnlocked
                          ? 'text-zinc-400 hover:text-zinc-200 cursor-pointer'
                          : 'text-zinc-600 cursor-not-allowed opacity-40'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="wizardStepTabPill"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#9b51e0] to-[#7b2cbf] border border-purple-400/50 shadow-md shadow-purple-500/30 z-0 transform-gpu gpu-hardware"
                        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {isDone && !isActive && <Check className="w-3.5 h-3.5 text-purple-300 shrink-0" />}
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence custom={direction} mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.12, ease: 'easeOut' }}
                  className="space-y-5"
                >
                  <div>
                    <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2.5">Select Primary Fitness Goal</label>
                    <div className="grid grid-cols-3 gap-2.5 relative">
                      {['Fat Loss Cut', 'Body Recomp', 'Lean Bulk'].map((g) => {
                        const isSelected = goal === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setGoal(g)}
                            className={`relative p-3.5 rounded-2xl text-xs font-sans text-center transition-colors ${
                              isSelected
                                ? 'text-white font-extrabold'
                                : 'bg-white/5 border border-white/10 text-zinc-400 font-semibold hover:text-zinc-200'
                            }`}
                          >
                            {isSelected && (
                              <motion.div
                                layoutId="wizardGoalCardPill"
                                className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#9b51e0] to-[#7b2cbf] border border-purple-400/50 shadow-md shadow-purple-500/30 z-0"
                                transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                              />
                            )}
                            <span className="relative z-10">{g}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-zinc-400 font-semibold block mb-1.5">Current Weight (kg)</label>
                      <Input
                        type="number"
                        value={currentWeight}
                        onChange={(e) => setCurrentWeight(e.target.value)}
                        placeholder="e.g. 86"
                        className={`bg-black/50 rounded-2xl p-3 text-sm font-bold transition-all ${
                          !currentWeight || parseFloat(currentWeight) <= 0 ? 'border-amber-500/40 focus:border-amber-500' : 'border-white/10'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 font-semibold block mb-1.5">Target Weight (kg)</label>
                      <Input
                        type="number"
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(e.target.value)}
                        placeholder="e.g. 78"
                        className={`bg-black/50 rounded-2xl p-3 text-sm font-bold transition-all ${
                          !targetWeight || parseFloat(targetWeight) <= 0 ? 'border-amber-500/40 focus:border-amber-500' : 'border-white/10'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5 mb-1.5">
                      <Moon className="w-4 h-4 text-purple-400" /> Daily Sleep Duration (Hours/Night)
                    </label>
                    <Input
                      type="number"
                      step="0.5"
                      value={sleepHours}
                      onChange={(e) => setSleepHours(e.target.value)}
                      placeholder="e.g. 7.5"
                      className={`bg-black/50 rounded-2xl p-3 text-sm font-bold transition-all ${
                        !sleepHours || parseFloat(sleepHours) <= 0 ? 'border-amber-500/40 focus:border-amber-500' : 'border-white/10'
                      }`}
                    />
                  </div>

                  <div className="pt-3">
                    <AceternityMagicButton
                      disabled={!isStep1Valid}
                      className={`w-full h-11 text-xs font-bold transition-opacity ${!isStep1Valid ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={handleNextToStep2}
                      icon={ArrowRight}
                    >
                      Next
                    </AceternityMagicButton>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.12, ease: 'easeOut' }}
                  className="space-y-5"
                >
                  <div>
                    <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2.5 flex items-center gap-1.5"><Utensils className="w-4 h-4 text-purple-400" /> Select Diet Preference</label>
                    <div className="grid grid-cols-2 gap-2.5 relative">
                      {DIET_OPTIONS.map((opt) => {
                        const isSelected = dietPreference === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setDietPreference(opt)}
                            className={`relative p-3.5 rounded-2xl text-xs font-sans text-left transition-colors ${
                              isSelected
                                ? 'text-white font-extrabold'
                                : 'bg-white/5 border border-white/10 text-zinc-400 font-semibold hover:text-zinc-200'
                            }`}
                          >
                            {isSelected && (
                              <motion.div
                                layoutId="wizardDietCardPill"
                                className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#9b51e0] to-[#7b2cbf] border border-purple-400/50 shadow-md shadow-purple-500/30 z-0"
                                transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                              />
                            )}
                            <span className="relative z-10">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2.5">Training Days per Week</label>
                    <div className="grid grid-cols-4 gap-2.5 relative">
                      {[3, 4, 5, 6].map((days) => {
                        const isSelected = gymDays === days;
                        return (
                          <button
                            key={days}
                            type="button"
                            onClick={() => setGymDays(days)}
                            className={`relative p-3.5 rounded-2xl text-xs font-sans text-center transition-colors ${
                              isSelected
                                ? 'text-white font-extrabold'
                                : 'bg-white/5 border border-white/10 text-zinc-400 font-semibold hover:text-zinc-200'
                            }`}
                          >
                            {isSelected && (
                              <motion.div
                                layoutId="wizardGymDaysCardPill"
                                className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#9b51e0] to-[#7b2cbf] border border-purple-400/50 shadow-md shadow-purple-500/30 z-0"
                                transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                              />
                            )}
                            <div className="relative z-10 flex flex-col items-center">
                              <Dumbbell className={`w-4 h-4 mb-1 ${isSelected ? 'text-white' : 'text-purple-300'}`} />
                              {days} Days / wk
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3">
                    <Button variant="outline" className="h-11 rounded-2xl text-xs font-bold" onClick={() => changeStep(1)}>Back</Button>
                    <AceternityMagicButton
                      disabled={!isStep2Valid}
                      className={`w-full h-11 text-xs font-bold transition-opacity ${!isStep2Valid ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={handleNextToStep3}
                      icon={ArrowRight}
                    >
                      Next
                    </AceternityMagicButton>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.12, ease: 'easeOut' }}
                  className="space-y-5"
                >
                  <div>
                    <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2 flex items-center gap-1.5"><span className="text-purple-400 font-extrabold text-sm">₹</span> Target Monthly Budget</label>
                    <div className="relative flex items-center">
                      <span className="w-4 h-4 absolute left-3.5 text-purple-400 font-extrabold text-sm flex items-center justify-center pointer-events-none z-10">₹</span>
                      <Input
                        type="number"
                        value={monthlyBudget}
                        onChange={(e) => setMonthlyBudget(e.target.value)}
                        className={`pl-10 pr-4 py-3.5 text-base font-bold font-sans bg-black/50 rounded-2xl transition-all ${
                          !monthlyBudget || parseFloat(monthlyBudget) <= 0 ? 'border-amber-500/40 focus:border-amber-500' : 'border-white/10'
                        }`}
                        placeholder="6500"
                      />
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-2">Gemini AI will generate a daily grocery shopping inventory list that strictly stays under this monthly budget limit.</p>
                  </div>

                  <div>
                    <label className="text-[10px] text-zinc-400 font-sans font-bold uppercase tracking-widest block mb-2 flex items-center gap-1.5"><Pill className="w-4 h-4 text-purple-400" /> Your Supplement Stack</label>
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      {QUICK_SUPPS.map((s) => (
                        <button key={s.name} type="button" onClick={() => addQuickSupp(s)} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] font-sans font-semibold text-zinc-300 hover:text-purple-200 hover:border-purple-500/40 hover:bg-purple-500/10 transition-all flex items-center gap-1.5">
                          <span>{s.emoji}</span>
                          <span>{s.name}</span>
                          <Plus className="w-3.5 h-3.5 text-purple-400" />
                        </button>
                      ))}
                    </div>
                    <textarea value={supplementStackText} onChange={(e) => setSupplementStackText(e.target.value)} placeholder="e.g. Creatine 5g daily..." rows={3} className="w-full rounded-2xl border border-white/10 bg-black/50 text-xs text-zinc-200 font-sans p-3.5 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#9b51e0]/50 focus:border-[#9b51e0]/50 resize-none transition-all" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3">
                    <Button variant="outline" className="h-11 rounded-2xl text-xs font-bold" onClick={() => changeStep(2)}>Back</Button>
                    <AceternityMagicButton
                      disabled={loading || !isStep3Valid}
                      className={`w-full h-11 text-xs font-bold transition-opacity ${!isStep3Valid ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={handleGenerate}
                      icon={Sparkles}
                    >
                      {loading ? 'Generating...' : 'Generate'}
                    </AceternityMagicButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        </CardContent>
      </Card>
    </div>
  );
}
