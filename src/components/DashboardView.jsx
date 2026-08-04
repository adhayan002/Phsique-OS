import React, { useMemo, memo } from 'react';
import { WeightCard } from './WeightCard';
import { WorkoutCard } from './WorkoutCard';
import { WaterCard } from './WaterCard';
import { SupplementsCard } from './SupplementsCard';
import { SleepCard } from './SleepCard';
import { InsightsCard } from './InsightsCard';
import { GeminiCoachCard } from './GeminiCoachCard';
import { CaloriesCard } from './CaloriesCard';
import { MacrosCard } from './MacrosCard';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { getTodayDateString, getTodayDayKey } from '../utils/dateUtils';
import { CheckCircle2, Circle, Utensils } from 'lucide-react';

export const DashboardView = memo(function DashboardView({
  workoutSchedule,
  onScheduleUpdate,
  protocolTargets,
  userProfile,
  user,
  supplements = [],
  supplementStackText = '',
  onUpdateWeight,
  onOpenGeminiModal,
  onAddSupplement,
  onDeleteSupplement,
  meals = [],
  mealChecked = {},
  onToggleMeal,
  onAddMeal,
  onOpenFuelStudio,
  inventory = [],
}) {
  const dateStr = getTodayDateString();
  const todayDayKey = getTodayDayKey();
  const activeSchedule = workoutSchedule || {};
  const todayWorkout = activeSchedule[todayDayKey] || { title: 'Workout Session', exercises: [] };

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

  const targetCal = protocolTargets?.cal || 1990;
  const targetP = protocolTargets?.protein || 140;
  const targetC = protocolTargets?.carbs || 215;
  const targetF = protocolTargets?.fats || 70;

  const totalMonthlyCost = useMemo(() => {
    return inventory.reduce((sum, item) => {
      if (item.unit === 'pcs') return sum + item.monthlyQty * item.pricePerUnit;
      if (item.unit === 'pack' || item.unit === 'bottle' || item.unit === 'staple') return sum + item.pricePerUnit;
      return sum + item.monthlyQty * item.pricePerUnit;
    }, 0);
  }, [inventory]);

  return (
    <Tabs defaultValue="overview" className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Gemini AI Coach */}
      <GeminiCoachCard
        dateStr={dateStr}
        todayWorkoutTitle={todayWorkout.title}
        todayDayKey={todayDayKey}
        eatenCal={eatenCal}
        eatenP={eatenP}
        eatenC={eatenC}
        eatenF={eatenF}
        loggedExCount={0}
        totalExCount={todayWorkout.exercises?.length || 5}
        userProfile={userProfile}
        supplements={supplements}
        supplementStackText={supplementStackText}
        meals={meals}
        inventory={inventory}
      />

      <TabsList className="grid w-full grid-cols-3 gap-2 mb-4">
        <TabsTrigger value="overview" className="flex-1">Overview</TabsTrigger>
        <TabsTrigger value="workout" className="flex-1">Workout</TabsTrigger>
        <TabsTrigger value="insights" className="flex-1">Insights</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        {/* Calories + Macros + Weight Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CaloriesCard eaten={eatenCal} target={targetCal} />
          <MacrosCard p={eatenP} c={eatenC} f={eatenF} targetP={targetP} targetC={targetC} targetF={targetF} />
          <WeightCard
            currentWeight={userProfile?.currentWeight || 86}
            targetWeight={userProfile?.targetWeight || 78}
            startWeight={userProfile?.startWeight || userProfile?.currentWeight || 86}
            onUpdateWeight={onUpdateWeight}
          />
        </div>

        {/* Quick Meal Tracker */}
        <div className="rounded-2xl border border-white/10 bg-[#121215] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
              <span className="text-sm font-sans font-bold text-zinc-100">Quick Meal Tracker</span>
              <Badge variant="primary">
                {Object.values(mealChecked).filter(Boolean).length}/{meals.length} eaten
              </Badge>
            </div>
            <Button variant="outline" size="sm" onClick={onOpenFuelStudio}>
              <Utensils className="w-3.5 h-3.5 mr-1" /> Open Fuel Studio
            </Button>
          </div>

          {meals.length === 0 ? (
            <div className="text-center py-6 text-zinc-500 text-xs font-sans">
              No meals generated yet. Run the AI Wizard to create your meal plan, or add a custom meal.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {meals.slice(0, 4).map((m) => {
                const isEaten = !!mealChecked[m.id];
                return (
                  <div
                    key={m.id}
                    onClick={() => onToggleMeal(m.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-2.5 ${
                      isEaten
                        ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 shadow-sm shadow-purple-500/20'
                        : 'bg-black/30 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {isEaten ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-[#9b51e0] shrink-0" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-zinc-500 shrink-0" />
                    )}
                    <span className="text-lg">{m.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className={`font-sans text-xs font-semibold truncate ${isEaten ? 'line-through text-purple-300/60' : 'text-zinc-200'}`}>
                        {m.name}
                      </div>
                      <div className="text-[10px] text-zinc-400 font-sans">
                        {m.cal} kcal · {m.p}g P · ₹{m.cost}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Water + Sleep + Supplements */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <WaterCard />
          <SleepCard userProfile={userProfile} />
          <SupplementsCard
            supplements={supplements}
            supplementStackText={supplementStackText}
            onAddSupplement={onAddSupplement}
            onDeleteSupplement={onDeleteSupplement}
            onAddMeal={onAddMeal}
          />
        </div>
      </TabsContent>

      <TabsContent value="workout" className="space-y-6">
        <WorkoutCard
          workoutSchedule={workoutSchedule}
          user={user}
          onScheduleUpdate={onScheduleUpdate}
        />
      </TabsContent>

      <TabsContent value="insights" className="space-y-6">
        <div className="grid grid-cols-12 gap-4">
          <InsightsCard
            userProfile={userProfile}
            protocolTargets={protocolTargets}
            workoutSchedule={workoutSchedule}
          />
        </div>
      </TabsContent>
    </Tabs>
  );
});
