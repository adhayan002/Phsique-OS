import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { FuelStudioView } from './components/FuelStudioView';
import { LandingView } from './components/LandingView';
import { AddMealModal } from './components/AddMealModal';
import { AIOnboardingModal } from './components/AIOnboardingModal';

import { WORKOUT_SCHEDULE, INITIAL_MEALS, INITIAL_INVENTORY } from './data/appData';
import { getTodayDateString } from './utils/dateUtils';
import { signInWithGoogle, signOutUser, getStoredUser, onAuthStateChange } from './utils/supabase';
import {
  fetchUserProtocolFromSupabase,
  saveUserProtocolToSupabase,
  fetchUserMeals,
  saveUserMeal,
  deleteUserMeal,
  deleteAllUserMeals,
  fetchUserInventory,
  saveUserInventoryItem,
  updateUserInventoryItem,
  deleteUserInventoryItem,
  deleteAllUserInventory,
  fetchUserSupplements,
  saveUserSupplement,
  deleteUserSupplement,
  saveUserExercisesBatch,
} from './lib/supabaseClient';

export function App() {
  const [activeView, setActiveView] = useState('dash');
  const [todayDateStr, setTodayDateStr] = useState(getTodayDateString);

  const [user, setUser] = useState(getStoredUser);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Clear any legacy localStorage immediately on mount
  useEffect(() => {
    try {
      localStorage.clear();
    } catch (e) { }
  }, []);

  // Dynamic state loaded from AI onboarding / Supabase
  const [workoutSchedule, setWorkoutSchedule] = useState(WORKOUT_SCHEDULE);

  const [protocolTargets, setProtocolTargets] = useState({ cal: 1990, protein: 140, carbs: 215, fats: 70 });

  const [userProfile, setUserProfile] = useState(() => ({
    name: user?.user_metadata?.full_name || 'User',
    currentWeight: 86,
    targetWeight: 78,
    startWeight: 86,
    goal: 'Fat Loss Cut',
    monthlyBudget: 6500,
  }));

  // Supplements loaded from Supabase
  const [supplements, setSupplements] = useState([]);
  const [supplementStackText, setSupplementStackText] = useState('');

  // Meals loaded from Supabase / AI Wizard / Initial defaults
  const [meals, setMeals] = useState(INITIAL_MEALS);
  const [mealChecked, setMealChecked] = useState({});

  // Inventory loaded from Supabase / AI Wizard / Initial defaults
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [budgetBought, setBudgetBought] = useState([]);

  const [isAddMealModalOpen, setIsAddMealModalOpen] = useState(false);
  const [isAIOnboardingOpen, setIsAIOnboardingOpen] = useState(false);

  // Load user-specific data from Supabase when user logs in
  useEffect(() => {
    if (!user || !user.id) return;

    let isMounted = true;

    // Fetch protocol
    fetchUserProtocolFromSupabase(user.id).then((savedProtocol) => {
      if (!isMounted) return;

      if (savedProtocol) {
        if (savedProtocol.workoutSchedule) {
          setWorkoutSchedule(savedProtocol.workoutSchedule);
        }
        if (savedProtocol.gymDayTargets) {
          setProtocolTargets(savedProtocol.gymDayTargets);
        }
        if (savedProtocol.userProfile) {
          setUserProfile(savedProtocol.userProfile);
        }
        if (savedProtocol.supplementStack) {
          setSupplementStackText(savedProtocol.supplementStack);
        }
      } else {
        setIsAIOnboardingOpen(true);
      }
    });

    // Fetch supplements
    fetchUserSupplements(user.id).then((dbSupps) => {
      if (isMounted && dbSupps.length > 0) {
        setSupplements(dbSupps);
      }
    });

    // Fetch meals
    fetchUserMeals(user.id).then((dbMeals) => {
      if (isMounted && dbMeals.length > 0) {
        const formatted = dbMeals.map((m) => ({
          id: m.id,
          name: m.name,
          emoji: m.emoji || '🥣',
          time: m.time || '',
          category: m.category || 'Custom',
          items: m.items || '',
          cal: m.cal || 0,
          p: m.p || 0,
          c: m.c || 0,
          f: m.f || 0,
          cost: m.cost || 0,
          isCustom: m.is_custom,
        }));
        setMeals(formatted);
      }
    });

    // Fetch inventory
    fetchUserInventory(user.id).then((dbInv) => {
      if (isMounted && dbInv.length > 0) {
        const formatted = dbInv.map((item) => ({
          id: item.id,
          name: item.name,
          emoji: item.emoji || '📦',
          dailyQty: item.daily_qty || '',
          monthlyQty: item.monthly_qty || 1,
          unit: item.unit || 'kg',
          pricePerUnit: item.price_per_unit || 0,
          category: item.category || 'Custom Grocery',
          proteinPerServing: item.protein_per_serving || 0,
        }));
        setInventory(formatted);
        setBudgetBought(new Array(formatted.length).fill(false));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChange((sessionUser) => {
      setUser(sessionUser);
    });
    return () => unsub();
  }, []);

  const handleSignInGoogle = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign in failed:', err);
    }
  }, []);

  const handleSignOut = useCallback(() => {
    signOutUser();
    setUser(null);
    setIsDemoMode(false);
  }, []);

  const handleUpdateWeight = useCallback((newWeight) => {
    setUserProfile((prev) => ({ ...prev, currentWeight: newWeight }));
  }, []);

  const handleApplyProtocol = useCallback(
    async (plan) => {
      if (!plan) return;

      if (plan.workoutSchedule) {
        setWorkoutSchedule(plan.workoutSchedule);
      }
      if (plan.gymDayTargets) {
        setProtocolTargets(plan.gymDayTargets);
      }
      if (plan.userProfile) {
        setUserProfile(plan.userProfile);
      }

      if (plan.userProfile?.supplementStack) {
        setSupplementStackText(plan.userProfile.supplementStack);
      }

      if (plan.meals && plan.meals.length > 0) {
        setMeals(plan.meals);
        const checked = {};
        plan.meals.forEach((m) => {
          checked[m.id] = false;
        });
        setMealChecked(checked);
      }

      if (plan.inventory && plan.inventory.length > 0) {
        setInventory(plan.inventory);
        setBudgetBought(new Array(plan.inventory.length).fill(false));
      }

      if (user && user.id) {
        const protocolToSave = { ...plan };
        if (plan.userProfile?.supplementStack) {
          protocolToSave.supplementStack = plan.userProfile.supplementStack;
        }
        saveUserProtocolToSupabase(user.id, protocolToSave);

        if (plan.workoutSchedule) {
          saveUserExercisesBatch(user.id, plan.workoutSchedule);
        }

        if (plan.meals && plan.meals.length > 0) {
          await deleteAllUserMeals(user.id);
          for (const meal of plan.meals) {
            await saveUserMeal(user.id, meal);
          }
        }

        if (plan.inventory && plan.inventory.length > 0) {
          await deleteAllUserInventory(user.id);
          for (const item of plan.inventory) {
            await saveUserInventoryItem(user.id, item);
          }
        }
      }
    },
    [user]
  );

  // Meal handlers
  const handleToggleMeal = useCallback((mealId) => {
    setMealChecked((prev) => ({ ...prev, [mealId]: !prev[mealId] }));
  }, []);

  const handleDeleteMeal = useCallback(async (mealId) => {
    setMeals((prev) => prev.filter((m) => m.id !== mealId));
    setMealChecked((prev) => {
      const updated = { ...prev };
      delete updated[mealId];
      return updated;
    });
    await deleteUserMeal(mealId);
  }, []);

  const handleAddMeal = useCallback(
    async (meal) => {
      const newMeal = {
        ...meal,
        id: `meal-${Date.now()}`,
        isCustom: true,
        calPer100g: meal.calPer100g || 0,
        pPer100g: meal.pPer100g || 0,
        cPer100g: meal.cPer100g || 0,
        fPer100g: meal.fPer100g || 0,
        servingSize: meal.servingSize || 100,
        servingUnit: meal.servingUnit || 'g',
      };
      setMeals((prev) => [...prev, newMeal]);
      setMealChecked((prev) => ({ ...prev, [newMeal.id]: false }));

      if (user?.id) {
        const result = await saveUserMeal(user.id, newMeal);
        if (result && result[0]) {
          setMeals((prev) => prev.map((m) => (m.id === newMeal.id ? { ...m, id: result[0].id } : m)));
          setMealChecked((prev) => {
            const updated = { ...prev };
            delete updated[newMeal.id];
            updated[result[0].id] = false;
            return updated;
          });
        }
      }
    },
    [user]
  );

  const [mealToEdit, setMealToEdit] = useState(null);

  const handleOpenAddModal = useCallback(() => {
    setMealToEdit(null);
    setIsAddMealModalOpen(true);
  }, []);

  const handleOpenEditMealModal = useCallback((meal) => {
    setMealToEdit(meal);
    setIsAddMealModalOpen(true);
  }, []);

  const handleCloseAddModal = useCallback(() => {
    setIsAddMealModalOpen(false);
    setMealToEdit(null);
  }, []);

  const handleUpdateMeal = useCallback(
    async (mealId, updatedFields) => {
      setMeals((prev) => prev.map((m) => (m.id === mealId ? { ...m, ...updatedFields } : m)));
      if (user?.id) {
        await saveUserMeal(user.id, { ...updatedFields, id: mealId });
      }
    },
    [user]
  );

  // Inventory handlers
  const handleUpdateInventoryItem = useCallback(
    async (itemId, updates) => {
      setInventory((prev) => prev.map((item) => (item.id === itemId ? { ...item, ...updates } : item)));
      if (user?.id) {
        await updateUserInventoryItem(user.id, itemId, updates);
      }
    },
    [user]
  );

  const handleAddInventoryItem = useCallback(
    async (item) => {
      const newItem = { ...item, id: `inv-${Date.now()}` };
      setInventory((prev) => [...prev, newItem]);
      setBudgetBought((prev) => [...prev, false]);

      if (user?.id) {
        const result = await saveUserInventoryItem(user.id, newItem);
        if (result && result[0]) {
          setInventory((prev) => prev.map((it) => (it.id === newItem.id ? { ...it, id: result[0].id } : it)));
        }
      }
    },
    [user]
  );

  const handleDeleteInventoryItem = useCallback(
    async (itemId) => {
      setInventory((prev) => prev.filter((it) => it.id !== itemId));
      if (user?.id) {
        await deleteUserInventoryItem(itemId);
      }
    },
    [user]
  );

  const handleToggleBudget = useCallback((idx) => {
    setBudgetBought((prev) => {
      const updated = [...prev];
      updated[idx] = !updated[idx];
      return updated;
    });
  }, []);

  // Supplement handlers
  const handleAddSupplement = useCallback(
    async (suppData) => {
      const newSupp = {
        id: `supp-${Date.now()}`,
        name: suppData.name,
        dose: suppData.dose || '',
        emoji: suppData.emoji || '💊',
      };
      setSupplements((prev) => [...prev, newSupp]);

      if (user?.id) {
        const result = await saveUserSupplement(user.id, newSupp);
        if (result && result[0]) {
          setSupplements((prev) => prev.map((s) => (s.id === newSupp.id ? { ...s, id: result[0].id } : s)));
        }
      }
    },
    [user]
  );

  const handleDeleteSupplement = useCallback(
    async (suppId) => {
      setSupplements((prev) => prev.filter((s) => s.id !== suppId));
      if (user?.id) {
        await deleteUserSupplement(suppId);
      }
    },
    [user]
  );

  const handleOpenFuelStudio = useCallback(() => {
    setActiveView('fuel');
  }, []);

  // If user is guest and hasn't started demo mode, render LandingView
  if (!user && !isDemoMode) {
    return (
      <LandingView
        onStartDemo={() => setIsDemoMode(true)}
        onSignInGoogle={handleSignInGoogle}
        onOpenOnboarding={() => {
          setIsDemoMode(true);
          setIsAIOnboardingOpen(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans antialiased selection:bg-[#9b51e0] selection:text-white">
      <Navbar
        activeView={activeView}
        onViewChange={setActiveView}
        onOpenOnboardingModal={() => setIsAIOnboardingOpen(true)}
        user={user}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
      />

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {activeView === 'dash' && (
          <DashboardView
            workoutSchedule={workoutSchedule}
            onScheduleUpdate={setWorkoutSchedule}
            protocolTargets={protocolTargets}
            userProfile={userProfile}
            user={user}
            supplements={supplements}
            supplementStackText={supplementStackText}
            onUpdateWeight={handleUpdateWeight}
            onAddSupplement={handleAddSupplement}
            onDeleteSupplement={handleDeleteSupplement}
            meals={meals}
            mealChecked={mealChecked}
            onToggleMeal={handleToggleMeal}
            onAddMeal={handleAddMeal}
            onOpenFuelStudio={handleOpenFuelStudio}
            inventory={inventory}
          />
        )}

        {activeView === 'fuel' && (
          <FuelStudioView
            meals={meals}
            mealChecked={mealChecked}
            onToggleMeal={handleToggleMeal}
            onDeleteMeal={handleDeleteMeal}
            onOpenAddModal={handleOpenAddModal}
            onOpenEditMealModal={handleOpenEditMealModal}
            inventory={inventory}
            onUpdateInventoryItem={handleUpdateInventoryItem}
            onAddInventoryItem={handleAddInventoryItem}
            onDeleteInventoryItem={handleDeleteInventoryItem}
            budgetBought={budgetBought}
            onToggleBudget={handleToggleBudget}
            userProfile={userProfile}
            workoutSchedule={workoutSchedule}
            onScheduleUpdate={setWorkoutSchedule}
            protocolTargets={protocolTargets}
            user={user}
            supplements={supplements}
            supplementStackText={supplementStackText}
            onUpdateWeight={handleUpdateWeight}
            onAddSupplement={handleAddSupplement}
            onDeleteSupplement={handleDeleteSupplement}
            onAddMeal={handleAddMeal}
            onOpenFuelStudio={handleOpenFuelStudio}
          />
        )}
      </main>

      <AIOnboardingModal
        open={isAIOnboardingOpen}
        onClose={() => setIsAIOnboardingOpen(false)}
        onApplyProtocol={handleApplyProtocol}
        userProfile={userProfile}
      />
      <AddMealModal
        open={isAddMealModalOpen}
        onClose={handleCloseAddModal}
        onAddMeal={handleAddMeal}
        onUpdateMeal={handleUpdateMeal}
        mealToEdit={mealToEdit}
        inventory={inventory}
      />
    </div>
  );
}

export default App;
