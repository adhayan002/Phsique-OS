import { supabaseFetch, getSupabaseUrl, getSupabaseKey } from '../utils/supabase';

export function setSupabaseConfig(url, key) {
  // Config state in memory
}

export function isSupabaseConnected() {
  return Boolean(getSupabaseUrl() && getSupabaseKey());
}

export function getSupabaseConfig() {
  return { url: getSupabaseUrl(), key: getSupabaseKey() };
}

// ──────────────────────────────────────────────
// Workout Log Cloud Sync
// ──────────────────────────────────────────────
export async function syncWorkoutLogToCloud(logData) {
  if (!isSupabaseConnected()) return;
  return supabaseFetch('workout_logs', {
    method: 'POST',
    body: logData,
  });
}

export async function fetchWorkoutLogsFromCloud(dateStr) {
  if (!isSupabaseConnected()) return null;
  return supabaseFetch('workout_logs', {
    queryParams: `date=eq.${dateStr}`,
  });
}

// ──────────────────────────────────────────────
// User Protocol
// ──────────────────────────────────────────────
export async function fetchUserProtocolFromSupabase(userId) {
  if (!isSupabaseConnected() || !userId) return null;

  const res = await supabaseFetch('user_protocols', {
    queryParams: `user_id=eq.${userId}&limit=1`,
  });

  if (res && res.length > 0) {
    return res[0].protocol;
  }
  return null;
}

export async function saveUserProtocolToSupabase(userId, protocol) {
  if (!userId || !isSupabaseConnected()) return;

  const userProfile = protocol?.userProfile || {};

  return supabaseFetch('user_protocols', {
    method: 'POST',
    body: {
      user_id: userId,
      diet_preference: userProfile.dietPreference || 'Pure Vegetarian',
      goal: userProfile.goal || 'Fat Loss Cut',
      current_weight: userProfile.currentWeight || 86,
      target_weight: userProfile.targetWeight || 78,
      sleep_hours: userProfile.sleepHours || 7.5,
      monthly_budget: userProfile.monthlyBudget || 6500,
      gym_days: userProfile.gymDays || 5,
      protocol,
      updated_at: new Date().toISOString(),
    },
    queryParams: 'on_conflict=user_id',
    customHeaders: {
      'Prefer': 'return=representation, resolution=merge-duplicates',
    },
  });
}

// ──────────────────────────────────────────────
// Exercises CRUD (user-scoped via RLS)
// ──────────────────────────────────────────────
export async function fetchUserExercises(userId) {
  if (!isSupabaseConnected() || !userId) return [];
  const res = await supabaseFetch('exercises', {
    queryParams: `user_id=eq.${userId}&order=day_key.asc,sort_order.asc`,
  });
  return Array.isArray(res) ? res : [];
}

export async function saveUserExercise(userId, exercise) {
  if (!isSupabaseConnected() || !userId) return null;
  return supabaseFetch('exercises', {
    method: 'POST',
    body: {
      user_id: userId,
      name: exercise.name,
      sets: exercise.sets || 3,
      reps: exercise.reps || '8-10',
      target_weight: exercise.targetWeight || exercise.target_weight || '',
      muscles: exercise.muscles || [],
      day_key: exercise.day_key || exercise.dayKey || 'Mon',
      sort_order: exercise.sort_order ?? exercise.sortOrder ?? 0,
    },
    customHeaders: {
      'Prefer': 'return=representation',
    },
  });
}

export async function saveUserExercisesBatch(userId, exercisesByDay) {
  if (!isSupabaseConnected() || !userId) return;

  const rows = [];
  for (const [dayKey, dayData] of Object.entries(exercisesByDay)) {
    if (!dayData.exercises) continue;
    dayData.exercises.forEach((ex, idx) => {
      rows.push({
        user_id: userId,
        name: ex.name,
        sets: ex.sets || 3,
        reps: ex.reps || '8-10',
        target_weight: ex.targetWeight || '',
        muscles: ex.muscles || [],
        day_key: dayKey,
        sort_order: idx,
      });
    });
  }

  if (rows.length === 0) return;

  await supabaseFetch('exercises', {
    method: 'DELETE',
    queryParams: `user_id=eq.${userId}`,
  });

  return supabaseFetch('exercises', {
    method: 'POST',
    body: rows,
    customHeaders: {
      'Prefer': 'return=representation',
    },
  });
}

export async function deleteUserExercise(exerciseId) {
  if (!isSupabaseConnected() || !exerciseId) return null;
  return supabaseFetch('exercises', {
    method: 'DELETE',
    queryParams: `id=eq.${exerciseId}`,
  });
}

// ──────────────────────────────────────────────
// Supplements CRUD (user-scoped via RLS)
// ──────────────────────────────────────────────
export async function fetchUserSupplements(userId) {
  if (!isSupabaseConnected() || !userId) return [];
  const res = await supabaseFetch('user_supplements', {
    queryParams: `user_id=eq.${userId}&order=created_at.asc`,
  });
  return Array.isArray(res) ? res : [];
}

export async function saveUserSupplement(userId, supplement) {
  if (!isSupabaseConnected() || !userId) return null;
  return supabaseFetch('user_supplements', {
    method: 'POST',
    body: {
      user_id: userId,
      name: supplement.name,
      dose: supplement.dose || '',
      emoji: supplement.emoji || '💊',
    },
    customHeaders: {
      'Prefer': 'return=representation',
    },
  });
}

export async function deleteUserSupplement(supplementId) {
  if (!isSupabaseConnected() || !supplementId) return null;
  return supabaseFetch('user_supplements', {
    method: 'DELETE',
    queryParams: `id=eq.${supplementId}`,
  });
}

// ──────────────────────────────────────────────
// Meals CRUD (user-scoped via RLS)
// ──────────────────────────────────────────────
export async function fetchUserMeals(userId) {
  if (!isSupabaseConnected() || !userId) return [];
  const res = await supabaseFetch('user_meals', {
    queryParams: `user_id=eq.${userId}&order=created_at.asc`,
  });
  return Array.isArray(res) ? res : [];
}

export async function saveUserMeal(userId, meal) {
  if (!isSupabaseConnected() || !userId) return null;
  return supabaseFetch('user_meals', {
    method: 'POST',
    body: {
      user_id: userId,
      name: meal.name,
      emoji: meal.emoji || '🍽️',
      time: meal.time || '',
      category: meal.category || 'Custom',
      items: meal.items || '',
      cal: meal.cal || 0,
      p: meal.p || 0,
      c: meal.c || 0,
      f: meal.f || 0,
      cost: meal.cost || 0,
      is_custom: meal.isCustom || false,
    },
    customHeaders: {
      'Prefer': 'return=representation',
    },
  });
}

export async function deleteUserMeal(mealId) {
  if (!isSupabaseConnected() || !mealId) return null;
  return supabaseFetch('user_meals', {
    method: 'DELETE',
    queryParams: `id=eq.${mealId}`,
  });
}

// ──────────────────────────────────────────────
// Inventory CRUD (user-scoped via RLS)
// ──────────────────────────────────────────────
export async function fetchUserInventory(userId) {
  if (!isSupabaseConnected() || !userId) return [];
  const res = await supabaseFetch('user_inventory', {
    queryParams: `user_id=eq.${userId}&order=created_at.asc`,
  });
  return Array.isArray(res) ? res : [];
}

export async function saveUserInventoryItem(userId, item) {
  if (!isSupabaseConnected() || !userId) return null;
  return supabaseFetch('user_inventory', {
    method: 'POST',
    body: {
      user_id: userId,
      name: item.name,
      emoji: item.emoji || '📦',
      daily_qty: item.dailyQty || '',
      monthly_qty: item.monthlyQty || 1,
      unit: item.unit || 'kg',
      price_per_unit: item.pricePerUnit || 0,
      category: item.category || 'Custom Grocery',
      protein_per_serving: item.proteinPerServing || 0,
    },
    customHeaders: {
      'Prefer': 'return=representation',
    },
  });
}

export async function updateUserInventoryItem(userId, itemId, updates) {
  if (!isSupabaseConnected() || !userId || !itemId) return null;
  const body = {};
  if (updates.pricePerUnit !== undefined) body.price_per_unit = updates.pricePerUnit;
  if (updates.monthlyQty !== undefined) body.monthly_qty = updates.monthlyQty;
  if (updates.dailyQty !== undefined) body.daily_qty = updates.dailyQty;
  if (updates.name !== undefined) body.name = updates.name;
  if (updates.emoji !== undefined) body.emoji = updates.emoji;
  if (updates.unit !== undefined) body.unit = updates.unit;
  if (updates.category !== undefined) body.category = updates.category;
  if (updates.proteinPerServing !== undefined) body.protein_per_serving = updates.proteinPerServing;

  return supabaseFetch('user_inventory', {
    method: 'PATCH',
    body,
    queryParams: `id=eq.${itemId}&user_id=eq.${userId}`,
    customHeaders: {
      'Prefer': 'return=representation',
    },
  });
}

export async function deleteUserInventoryItem(itemId) {
  if (!isSupabaseConnected() || !itemId) return null;
  return supabaseFetch('user_inventory', {
    method: 'DELETE',
    queryParams: `id=eq.${itemId}`,
  });
}

export async function deleteAllUserMeals(userId) {
  if (!isSupabaseConnected() || !userId) return;
  return supabaseFetch('user_meals', {
    method: 'DELETE',
    queryParams: `user_id=eq.${userId}`,
  });
}

export async function deleteAllUserInventory(userId) {
  if (!isSupabaseConnected() || !userId) return;
  return supabaseFetch('user_inventory', {
    method: 'DELETE',
    queryParams: `user_id=eq.${userId}`,
  });
}

// ──────────────────────────────────────────────
// Workout Schedule CRUD (stored inside user_protocols)
// ──────────────────────────────────────────────
export async function fetchUserWorkoutSchedule(userId) {
  const protocol = await fetchUserProtocolFromSupabase(userId);
  return protocol?.workoutSchedule || null;
}

export async function saveUserWorkoutSchedule(userId, schedule) {
  const protocol = await fetchUserProtocolFromSupabase(userId);
  const updated = { ...protocol, workoutSchedule: schedule };
  return saveUserProtocolToSupabase(userId, updated);
}
