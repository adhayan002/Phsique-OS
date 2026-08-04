import React, { useState, useEffect, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { getTodayDateString, getTodayDayKey } from '../utils/dateUtils';
import { supabase } from '../utils/supabase';
import { CheckCircle2, Circle, Dumbbell, Activity, StretchHorizontal, RotateCcw, Cloud, Plus, Trash2, X } from 'lucide-react';
import { Badge } from './ui/badge';
import { saveUserExercise, deleteUserExercise } from '../lib/supabaseClient';

export const WorkoutCard = memo(function WorkoutCard({ workoutSchedule, user, onScheduleUpdate }) {
  const activeSchedule = workoutSchedule || {};
  const [currentDateStr, setCurrentDateStr] = useState(getTodayDateString);
  const [todayKey, setTodayKey] = useState(getTodayDayKey);
  const [selectedDayKey, setSelectedDayKey] = useState(getTodayDayKey);

  const [completedEx, setCompletedEx] = useState({});
  const [cardioDone, setCardioDone] = useState({});
  const [stretchingDone, setStretchingDone] = useState({});

  const [showAddEx, setShowAddEx] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState('');
  const [newExReps, setNewExReps] = useState('');
  const [newExWeight, setNewExWeight] = useState('');
  const [newExMuscles, setNewExMuscles] = useState('');
  const [showAddCardio, setShowAddCardio] = useState(false);
  const [newCardioText, setNewCardioText] = useState('');

  useEffect(() => {
    // Synced directly via Supabase real-time cloud tables
  }, [completedEx]);

  useEffect(() => {
    const interval = setInterval(() => {
      const liveDateStr = getTodayDateString();
      const liveKey = getTodayDayKey();
      setCurrentDateStr((prevDate) => {
        if (prevDate !== liveDateStr) {
          setTodayKey(liveKey);
          setSelectedDayKey(liveKey);
          return liveDateStr;
        }
        return prevDate;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const dayData = activeSchedule[selectedDayKey] || { exercises: [], cardio: '', stretching: '' };
  const exercises = dayData.exercises || [];

  const getLogKey = (itemKey) => `${currentDateStr}:${selectedDayKey}:${itemKey}`;

  const toggleEx = (exId) => {
    const key = getLogKey(exId);
    const nextVal = !completedEx[key];
    setCompletedEx((prev) => ({ ...prev, [key]: nextVal }));
    supabase.from('workout_logs').upsert({
      id: key,
      user_id: user?.id || null,
      date: currentDateStr,
      day_key: selectedDayKey,
      ex_id: exId,
      completed: nextVal,
      timestamp: Date.now(),
    });
  };

  const toggleCardio = (dKey) => {
    const key = `${currentDateStr}:${dKey}:cardio`;
    const nextVal = !cardioDone[key];
    setCardioDone((prev) => ({ ...prev, [key]: nextVal }));
    supabase.from('workout_logs').upsert({
      id: key,
      user_id: user?.id || null,
      date: currentDateStr,
      day_key: dKey,
      completed: nextVal,
      timestamp: Date.now(),
    });
  };

  const toggleStretching = (dKey) => {
    const key = `${currentDateStr}:${dKey}:stretching`;
    const nextVal = !stretchingDone[key];
    setStretchingDone((prev) => ({ ...prev, [key]: nextVal }));
    supabase.from('workout_logs').upsert({
      id: key,
      user_id: user?.id || null,
      date: currentDateStr,
      day_key: dKey,
      completed: nextVal,
      timestamp: Date.now(),
    });
  };

  const resetTodayLog = () => {
    setCompletedEx((prev) => {
      const next = { ...prev };
      exercises.forEach((ex) => {
        const k = getLogKey(ex.id);
        delete next[k];
      });
      return next;
    });
  };

  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    const newEx = {
      id: `ex-${Date.now()}`,
      name: newExName.trim(),
      sets: newExSets ? parseInt(newExSets) : null,
      reps: newExReps || '',
      targetWeight: newExWeight || '',
      muscles: newExMuscles ? newExMuscles.split(',').map(m => m.trim()).filter(Boolean) : [],
    };

    const updatedSchedule = {
      ...activeSchedule,
      [selectedDayKey]: {
        ...dayData,
        exercises: [...exercises, newEx],
      },
    };

    setWorkoutSchedule(updatedSchedule);
    if (onScheduleUpdate) onScheduleUpdate(updatedSchedule);

    if (user?.id) {
      await saveUserExercise(user.id, { ...newEx, day_key: selectedDayKey });
    }

    setNewExName('');
    setNewExSets('');
    setNewExReps('');
    setNewExWeight('');
    setNewExMuscles('');
    setShowAddEx(false);
  };

  const handleDeleteExercise = async (exId) => {
    const updatedSchedule = {
      ...activeSchedule,
      [selectedDayKey]: {
        ...dayData,
        exercises: exercises.filter(ex => ex.id !== exId),
      },
    };

    setWorkoutSchedule(updatedSchedule);
    if (onScheduleUpdate) onScheduleUpdate(updatedSchedule);

    if (user?.id) {
      await deleteUserExercise(exId);
    }
  };

  const handleAddCardio = async (e) => {
    e.preventDefault();
    if (!newCardioText.trim()) return;

    const updatedSchedule = {
      ...activeSchedule,
      [selectedDayKey]: {
        ...dayData,
        cardio: newCardioText.trim(),
      },
    };

    setWorkoutSchedule(updatedSchedule);
    if (onScheduleUpdate) onScheduleUpdate(updatedSchedule);
    setShowAddCardio(false);
    setNewCardioText('');
  };

  const currentCompletedCount = exercises.filter((ex) => completedEx[getLogKey(ex.id)]).length;
  const totalItems = exercises.length + (dayData.cardio ? 1 : 0) + (dayData.stretching ? 1 : 0);
  const isCardioFinished = !!cardioDone[`${currentDateStr}:${selectedDayKey}:cardio`];
  const isStretchFinished = !!stretchingDone[`${currentDateStr}:${selectedDayKey}:stretching`];
  const totalCompleted = currentCompletedCount + (isCardioFinished ? 1 : 0) + (isStretchFinished ? 1 : 0);
  const pct = totalItems > 0 ? Math.round((totalCompleted / totalItems) * 100) : 100;

  return (
    <Card className="col-span-12">
      <CardTitle className="justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block" />
          5-Day Gym Protocol · Daily Workout & Recovery Tracker
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary">
            <Cloud className="w-3 h-3 mr-1 text-purple-300" /> Supabase Active
          </Badge>
          <span className="text-xs text-purple-300 font-sans font-semibold">
            {totalCompleted} / {totalItems} Logged ({pct}%)
          </span>
        </div>
      </CardTitle>

      <CardContent className="p-0 space-y-4">
        {/* Day Selector Pill Bar */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-white/10">
          {Object.keys(activeSchedule).map((dKey) => {
            const dInfo = activeSchedule[dKey];
            const isSelected = selectedDayKey === dKey;
            const isToday = todayKey === dKey;
            return (
              <button
                key={dKey}
                onClick={() => setSelectedDayKey(dKey)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 relative ${
                  isSelected
                    ? 'bg-[#9b51e0]/20 border-2 border-[#9b51e0] text-purple-200 shadow-md shadow-purple-500/20'
                    : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-zinc-200 hover:bg-white/10'
                }`}
              >
                <span>{dInfo.day ? dInfo.day.slice(0, 3) : dKey}</span>
                <span className="text-[10px] text-zinc-400">· {dInfo.type || dInfo.title}</span>
                {isToday && (
                  <span className="text-[9px] bg-[#9b51e0] text-white px-1.5 py-0.2 rounded-full font-bold ml-1">TODAY</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Day Header */}
        <div className="flex flex-wrap justify-between items-center bg-[#121215] border border-white/10 p-3.5 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-[#9b51e0]">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-base text-zinc-100 flex items-center gap-2">
                {dayData.title}
                {selectedDayKey === todayKey && (
                  <span className="text-[10px] bg-purple-500/20 border border-purple-500/40 text-purple-300 px-2 py-0.5 rounded-full font-bold">
                    Session ({currentDateStr})
                  </span>
                )}
              </h3>
              <p className="text-xs text-zinc-400 font-sans mt-0.5">{dayData.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {totalCompleted > 0 && (
              <button
                onClick={resetTodayLog}
                className="text-[11px] text-zinc-400 hover:text-purple-300 flex items-center gap-1 bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-lg border border-white/10"
              >
                <RotateCcw className="w-3 h-3" /> Reset Session
              </button>
            )}
            <div className="w-32 bg-white/10 h-2 rounded-full overflow-hidden relative">
              <div className="h-full bg-[#9b51e0] rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        {/* Add Exercise Form */}
        {showAddEx && (
          <form onSubmit={handleAddExercise} className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-2">
            <div className="text-[10px] font-sans font-bold text-purple-300 uppercase tracking-wider">+ Add Exercise</div>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
              <Input value={newExName} onChange={(e) => setNewExName(e.target.value)} placeholder="Exercise name" className="text-xs md:col-span-2" required />
              <Input type="number" value={newExSets} onChange={(e) => setNewExSets(e.target.value)} placeholder="Sets (opt)" className="text-xs" />
              <Input value={newExReps} onChange={(e) => setNewExReps(e.target.value)} placeholder="Reps (opt)" className="text-xs" />
              <Input value={newExWeight} onChange={(e) => setNewExWeight(e.target.value)} placeholder="Weight" className="text-xs" />
              <Input value={newExMuscles} onChange={(e) => setNewExMuscles(e.target.value)} placeholder="Muscles" className="text-xs" />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="bg-[#9b51e0] hover:bg-[#8b31d0]">Save Exercise</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShowAddEx(false)}>Cancel</Button>
            </div>
          </form>
        )}

        {!showAddEx && (
          <Button size="sm" variant="outline" onClick={() => setShowAddEx(true)} className="w-full">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Exercise
          </Button>
        )}

        {/* Exercises Grid */}
        {exercises.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {exercises.map((ex) => {
              const isDone = !!completedEx[getLogKey(ex.id)];
              return (
                <div
                  key={ex.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                    isDone
                      ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 shadow-sm shadow-purple-500/20'
                      : 'border border-white/10 bg-[#121215] hover:border-white/20 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 cursor-pointer flex-1" onClick={() => toggleEx(ex.id)}>
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-[#9b51e0] shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-zinc-500 shrink-0" />
                      )}
                      <div>
                        <div className={`font-sans text-sm font-semibold ${isDone ? 'line-through text-purple-300/60' : 'text-zinc-100'}`}>
                          {ex.name}
                        </div>
                        <div className="text-[11px] text-zinc-400 font-sans mt-0.5">
                          {ex.sets ? `${ex.sets} sets` : 'Sets: —'} × {ex.reps || '—'} reps
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDeleteExercise(ex.id)}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete exercise"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                      <span className="font-sans text-xs font-bold text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 shrink-0">
                        {ex.targetWeight}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-white/10">
                    {(ex.muscles || []).map((m) => (
                      <span key={m} className="text-[10px] font-sans text-zinc-400 bg-white/5 px-1.5 py-0.5 rounded">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Cardio Form */}
        {showAddCardio && (
          <form onSubmit={handleAddCardio} className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-2">
            <div className="text-[10px] font-sans font-bold text-purple-300 uppercase tracking-wider">+ Add Cardio</div>
            <Input value={newCardioText} onChange={(e) => setNewCardioText(e.target.value)} placeholder="e.g. 20 min treadmill, 3.5 mph, 8% incline" className="text-xs" required />
            <div className="flex gap-2">
              <Button type="submit" size="sm" className="bg-[#9b51e0] hover:bg-[#8b31d0]">Save Cardio</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShowAddCardio(false)}>Cancel</Button>
            </div>
          </form>
        )}

        {!showAddCardio && (
          <Button size="sm" variant="outline" onClick={() => setShowAddCardio(true)} className="w-full">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Cardio
          </Button>
        )}

        {/* Cardio & Recovery Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {dayData.cardio && (
            <div
              onClick={() => toggleCardio(selectedDayKey)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                isCardioFinished
                  ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 shadow-sm shadow-purple-500/20'
                  : 'border border-white/10 bg-[#121215] hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3">
                {isCardioFinished ? (
                  <CheckCircle2 className="w-5 h-5 text-[#9b51e0]" />
                ) : (
                  <Activity className="w-5 h-5 text-[#9b51e0]" />
                )}
                <div>
                  <div className="font-sans text-xs font-semibold text-zinc-200">Cardio Protocol</div>
                  <div className="text-xs text-zinc-400 font-sans">{dayData.cardio}</div>
                </div>
              </div>
              <Badge variant="primary">Cardio</Badge>
            </div>
          )}

          {dayData.stretching && (
            <div
              onClick={() => toggleStretching(selectedDayKey)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                isStretchFinished
                  ? 'border-2 border-[#9b51e0] bg-[#9b51e0]/15 shadow-sm shadow-purple-500/20'
                  : 'border border-white/10 bg-[#121215] hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3">
                {isStretchFinished ? (
                  <CheckCircle2 className="w-5 h-5 text-[#9b51e0]" />
                ) : (
                  <StretchHorizontal className="w-5 h-5 text-[#9b51e0]" />
                )}
                <div>
                  <div className="font-sans text-xs font-semibold text-zinc-200">Active Recovery & Stretching</div>
                  <div className="text-xs text-zinc-400 font-sans">{dayData.stretching}</div>
                </div>
              </div>
              <Badge variant="secondary">Stretching</Badge>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
});
