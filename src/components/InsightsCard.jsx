import React, { memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';

export const InsightsCard = memo(function InsightsCard({ userProfile, protocolTargets, workoutSchedule }) {
  const budget = userProfile?.monthlyBudget || 6500;
  const currentWeight = userProfile?.currentWeight || 86;
  const targetWeight = userProfile?.targetWeight || 78;
  const goal = userProfile?.goal || 'Fat Loss Cut';
  const gymDays = userProfile?.gymDays || 5;
  const calTarget = protocolTargets?.cal || userProfile?.targetCal || 1990;

  const dynamicInsights = [
    {
      emoji: '🎯',
      title: `${goal} Protocol Active`,
      text: `Targeting ${currentWeight}kg → ${targetWeight}kg with a daily intake of ~${calTarget} kcal. Stick to consistency for maximum lean mass retention.`,
    },
    {
      emoji: '💰',
      title: `Verified Budget — ₹${budget.toLocaleString()}/Month`,
      text: `Your grocery inventory & meal plan are structured around a ₹${budget.toLocaleString()} monthly limit. Adjust individual ingredient costs in Fuel Studio as prices fluctuate.`,
    },
    {
      emoji: '🏋️',
      title: `${gymDays}-Day Training Schedule`,
      text: `Your ${gymDays}-day workout protocol is active. Log your weights and progressive overload reps to ensure continuous muscle stimulus.`,
    },
    {
      emoji: '⚡',
      title: 'AI Coach Guidance',
      text: 'Use the Gemini AI Coach panel at the top of your dashboard to ask questions about meal timing, supplement stacking, or workout adjustments anytime.',
    },
  ];

  return (
    <Card className="col-span-12 border-purple-500/20 bg-purple-500/5">
      <CardTitle>
        <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
        Coach Forge · Personalized Protocol Insights
      </CardTitle>
      <CardContent className="p-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {dynamicInsights.map((ins, idx) => (
          <div key={idx} className="p-3.5 rounded-xl border border-white/10 bg-[#121215]">
            <span className="text-2xl mb-2 block">{ins.emoji}</span>
            <div className="font-sans text-xs font-bold text-[#9b51e0] mb-1">{ins.title}</div>
            <div className="text-xs text-zinc-400 leading-relaxed font-sans">{ins.text}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
});

