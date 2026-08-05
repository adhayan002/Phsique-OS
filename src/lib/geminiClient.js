// OpenRouter & Gemini AI API Client Module
let OPENROUTER_API_KEY =
  import.meta.env.VITE_OPENROUTER_API_KEY ||
  import.meta.env.OPENROUTER_API_KEY ||
  '';

let GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.GEMINI_API_KEY ||
  '';

export function setGeminiApiKey(key) {
  const trimmed = key.trim();
  if (trimmed.startsWith('sk-or-')) {
    OPENROUTER_API_KEY = trimmed;
  } else {
    GEMINI_API_KEY = trimmed;
  }
}

export function setOpenRouterApiKey(key) {
  OPENROUTER_API_KEY = key.trim();
}

export function getGeminiApiKey() {
  return GEMINI_API_KEY || OPENROUTER_API_KEY;
}

export function isGeminiConnected() {
  return Boolean(GEMINI_API_KEY || OPENROUTER_API_KEY);
}

export const OPENROUTER_FREE_MODELS = [
  'nvidia/nemotron-3-super-120b-a12b:free',
  'poolside/laguna-s-2.1:free',
  'inclusionai/ling-3.0-flash:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'cohere/north-mini-code:free',
  'poolside/laguna-xs-2.1:free',
  'nvidia/nemotron-3-nano-30b-a3b:free',
  'nvidia/nemotron-3-nano-omni:free',
  'google/gemma-4-26b-a4b:free',
  'openai/gpt-oss-20b:free',
  'nvidia/nemotron-nano-12b-2-vl:free',
];

export const GEMINI_FALLBACK_MODELS = [
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-3-flash-preview',
];

// Defensive Helper: Safely extract string from text or response object
function extractRawText(input) {
  if (!input) return '';
  if (typeof input === 'string') return input;
  if (typeof input === 'object' && input.content && typeof input.content === 'string') return input.content;
  return String(input);
}

function parseJsonSafely(input) {
  const text = extractRawText(input);
  if (!text) return null;
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.warn('JSON parse warning:', e, cleaned);
    return null;
  }
}

// Helper: Call Gemini Direct REST API (1.5-second timeout per model)
async function callGeminiDirectAI(systemContext, userPrompt, isJson = false) {
  if (!GEMINI_API_KEY) return null;

  for (const model of GEMINI_FALLBACK_MODELS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemContext ? `${systemContext}\n\n` : ''}${userPrompt}` }],
        },
      ],
      generationConfig: {
        temperature: isJson ? 0.3 : 0.7,
        maxOutputTokens: 4096,
      },
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { text, model };
      }
    } catch (e) {
      clearTimeout(timeoutId);
    }
  }
  return null;
}

// Helper: Call OpenRouter API with free models array (1.5-second timeout per model)
async function callOpenRouterAI(messages, isJson = false) {
  if (!OPENROUTER_API_KEY) return null;

  for (const model of OPENROUTER_FREE_MODELS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
          'X-Title': 'Physique OS',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: isJson ? 0.3 : 0.7,
          max_tokens: 4096,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) return { content, model };
      }
    } catch (err) {
      clearTimeout(timeoutId);
    }
  }
  return null;
}

// Calls OpenRouter Free Models first, then falls back to Gemini Direct REST API
export async function askGeminiCoach(userPrompt, appContext = {}) {
  const userName = appContext.userName || 'User';
  const currentWeight = appContext.currentWeight || 86;
  const targetWeight = appContext.targetWeight || 78;
  const goal = appContext.goal || 'Fat Loss Cut';
  const dietPreference = appContext.dietPreference || 'Pure Vegetarian';
  const monthlyBudget = appContext.monthlyBudget || 6500;
  const monthlyCost = appContext.monthlyCost || 0;
  const mealsListStr = appContext.mealsList ? appContext.mealsList.join(', ') : 'Not specified';
  const suppsListStr = appContext.supplementStack || (appContext.supplementsList && appContext.supplementsList.length ? appContext.supplementsList.join(', ') : 'None specified');

  const systemContext = `
You are Coach Zeus AI, an elite evidence-based fitness, bodybuilding, and nutrition AI coach.
You are coaching ${userName} on their ${currentWeight}kg -> ${targetWeight}kg ${goal} Protocol.

CURRENT USER LIVE PROTOCOL DATA:
- Diet Preference: ${dietPreference}
- Date Today: ${appContext.dateStr || 'Today'}
- Workout Session Today: ${appContext.todayWorkoutTitle || 'Workout'} (${appContext.todayDayKey || 'Today'})
- Exercises Logged Today: ${appContext.loggedExCount || 0} / ${appContext.totalExCount || 5} exercises
- Calories Eaten Today: ${appContext.eatenCal || 0} kcal / ${appContext.targetCal || 2000} kcal target
- Protein Eaten Today: ${appContext.eatenP || 0}g / ${appContext.targetP || 140}g target
- Carbs Eaten Today: ${appContext.eatenC || 0}g / ${appContext.targetC || 200}g target
- Fats Eaten Today: ${appContext.eatenF || 0}g / ${appContext.targetF || 65}g target
- Water Drank Today: ${appContext.waterL || '0.0'} L / 3.0 L target
- Monthly Stock Spend: ₹${monthlyCost} / ₹${monthlyBudget} budget limit
- Key Meals in Plan: ${mealsListStr}
- Active Supplements: ${suppsListStr}

STRICT DIETARY & SUPPLEMENT RULES:
- User is strictly ${dietPreference}.
- If user preference is Pure Vegetarian, Vegan, or Eggetarian: NEVER EVER suggest chicken, fish, mutton, beef, pork, salmon, or any meat items.
- Active Supplements: ${suppsListStr}.
- STRICT WHEY PROTEIN RULE: DO NOT suggest Whey Protein or Protein Powder UNLESS "Whey" or "Protein Powder" is explicitly listed in the Active Supplements (${suppsListStr}).
- Satisfy all protein targets using real food sources (Paneer, Soya Chunks, Tofu, Dal, Lentils, Curd, Milk, Greek Yogurt, Peanuts, Seeds) unless Whey is explicitly in the active supplement stack.

COACH INSTRUCTIONS & LANGUAGE QUALITY RULES:
- Use flawless, natural English grammar, proper capitalization, and clear sentence structure.
- Give hyper-personalized, practical, actionable advice tailored to ${userName}'s exact numbers and goals.
- Answer clearly in formatted markdown with clean bullet points and bold key numbers.
- Avoid awkward sentence fragments, robotic phrases, or repetitive wording.
- Avoid rendering massive multi-column markdown tables or long cheat sheets.
- DO NOT output horizontal divider lines ("---" or "***"). Use clean section titles and spacing only to save tokens.
- Focus on muscle retention, fat loss/gain rate, progressive overload, sleep recovery, budget optimization, and meal timing.
`;

  // 1. Try OpenRouter Free Models first if OpenRouter Key exists
  if (OPENROUTER_API_KEY) {
    const messages = [
      { role: 'system', content: systemContext },
      { role: 'user', content: userPrompt },
    ];
    const routerRes = await callOpenRouterAI(messages);
    const content = extractRawText(routerRes);
    if (content) {
      const sanitized = sanitizeDietPreference(content, dietPreference, suppsListStr);
      const modelSlug = routerRes?.model || 'nvidia/nemotron-3-ultra:free';
      const note = `[MODEL:${modelSlug} via OpenRouter]\n\n`;
      return note + sanitized;
    }
  }

  // 2. Fallback to Gemini Direct REST API if Gemini Key exists
  if (GEMINI_API_KEY) {
    const directResult = await callGeminiDirectAI(systemContext, userPrompt);
    if (directResult && directResult.text) {
      const sanitized = sanitizeDietPreference(directResult.text, dietPreference, suppsListStr);
      const note = `[MODEL:google/${directResult.model} via Direct REST]\n\n`;
      return note + sanitized;
    }
  }

  throw new Error('AI Assistant response unavailable. Please verify your Gemini or OpenRouter API Key.');
}

// Ensures output never violates vegetarian diet preferences or unlisted whey supplement stack
export function sanitizeDietPreference(data, dietPref = '', suppsStr = '') {
  if (!data) return data;

  const isVeg = dietPref.toLowerCase().includes('veg') && !dietPref.toLowerCase().includes('non-veg');
  const isVegan = dietPref.toLowerCase().includes('vegan');
  const isEgg = dietPref.toLowerCase().includes('eggetarian');
  const hasWhey = suppsStr.toLowerCase().includes('whey') || suppsStr.toLowerCase().includes('protein powder');

  if (typeof data === 'string') {
    let result = data;
    if (isVeg || isVegan || isEgg) {
      result = result
        .replace(/\b(chicken|breast|fish|salmon|meat|mutton|beef|pork|turkey|tuna)\b/gi, 'Paneer / Soya Chunks')
        .replace(/\bchicken curry\b/gi, 'Paneer Bhurji')
        .replace(/\bgrilled chicken\b/gi, 'Grilled Paneer');
    }
    if (!hasWhey) {
      result = result.replace(/\b(whey protein|whey|protein powder)\b/gi, 'Paneer / Soya Chunks');
    }
    return result;
  }

  if (typeof data === 'object') {
    const clone = JSON.parse(JSON.stringify(data));

    if (clone.meals && Array.isArray(clone.meals)) {
      clone.meals = clone.meals.map((meal) => {
        const nameLower = (meal.name || '').toLowerCase();
        const itemsLower = (meal.items || '').toLowerCase();

        const containsMeat = /(chicken|fish|mutton|beef|pork|meat|salmon|turkey|tuna)/i.test(nameLower + itemsLower);
        const containsEgg = /(egg|omelette|bhurji egg)/i.test(nameLower + itemsLower);
        const containsWhey = /(whey|protein powder)/i.test(nameLower + itemsLower);

        if ((isVeg && (containsMeat || containsEgg)) || (isEgg && containsMeat) || (isVegan && (containsMeat || containsEgg)) || (!hasWhey && containsWhey)) {
          return {
            ...meal,
            emoji: '🧀',
            name: '200g Paneer Bhurji + 3 Roti',
            items: '200g low-fat paneer bhurji, 3 whole wheat chapatis, 150g fresh curd',
            cal: 680,
            p: 44,
            c: 55,
            f: 30,
            cost: 70,
          };
        }
        return meal;
      });
    }

    if (clone.inventory && Array.isArray(clone.inventory)) {
      clone.inventory = clone.inventory.filter((item) => {
        const nameLower = (item.name || '').toLowerCase();
        const containsMeat = /(chicken|fish|mutton|beef|pork|meat|salmon|turkey|tuna)/i.test(nameLower);
        const containsEgg = /(egg)/i.test(nameLower);
        const containsWhey = /(whey|protein powder)/i.test(nameLower);

        if (isVeg && (containsMeat || containsEgg)) return false;
        if (isEgg && containsMeat) return false;
        if (isVegan && (containsMeat || containsEgg)) return false;
        if (!hasWhey && containsWhey) return false;
        return true;
      });

      if (!clone.inventory || clone.inventory.length === 0) {
        clone.inventory = [
          { id: 'inv-1', name: 'Paneer (Low-Fat)', emoji: '🧀', dailyQty: '200g', monthlyQty: 6, unit: 'kg', pricePerUnit: 380, category: 'Protein Source', proteinPerServing: 36 },
          { id: 'inv-2', name: 'Soya Chunks', emoji: '🍲', dailyQty: '50g', monthlyQty: 1.5, unit: 'kg', pricePerUnit: 140, category: 'High Protein Veg', proteinPerServing: 26 },
          { id: 'inv-3', name: 'Basmati Rice', emoji: '🌾', dailyQty: '200g', monthlyQty: 6, unit: 'kg', pricePerUnit: 80, category: 'Carbs', proteinPerServing: 5 },
          { id: 'inv-4', name: 'Fresh Curd', emoji: '🍧', dailyQty: '200g', monthlyQty: 6, unit: 'kg', pricePerUnit: 65, category: 'Dairy', proteinPerServing: 6 }
        ];
      }
    }

    return clone;
  }

  return data;
}

// Generates structured AI Protocol JSON (Workout Schedule, Targets, Meals)
export async function generateAIProtocolPlan(onboardingData = {}) {
  const dietPref = onboardingData.dietPreference || 'Pure Vegetarian';
  const suppsStr = onboardingData.supplementStack || 'None';

  const prompt = `
Generate a complete, scientific 7-day fitness protocol for an Indian user.
User Profile:
- Goal: ${onboardingData.goal || 'Fat Loss Cut'}
- Current Weight: ${onboardingData.currentWeight || 86} kg
- Target Weight: ${onboardingData.targetWeight || 78} kg
- Sleep Hours: ${onboardingData.sleepHours || 7.5} hours/night
- Gym Training Days: ${onboardingData.gymDays || 5} days/week
- Chosen Diet Preference: ${dietPref}
- Active Supplement Stack: ${suppsStr}
- Monthly Food & Supplement Budget Limit: ₹${onboardingData.monthlyBudget || 6500}

STRICT DIET PREFERENCE RULE:
- Chosen Diet Preference is "${dietPref}".
- IF DIET IS "Vegetarian": ABSOLUTELY DO NOT INCLUDE ANY CHICKEN, MEAT, FISH, EGGS, MUTTON, SEAFOOD OR ANIMAL FLESH IN ANY MEALS OR INVENTORY ITEMS. Use Paneer, Tofu, Soya Chunks, Lentils (Dal), Chickpeas (Chana), Rajma, Curd, Milk, Oats, Muesli, Rice, Chapatis.
- IF DIET IS "Eggetarian": DO NOT INCLUDE CHICKEN, MEAT, FISH, MUTTON, SEAFOOD. Eggs, Dairy, and Veg items are allowed.
- IF DIET IS "Vegan": DO NOT INCLUDE CHICKEN, MEAT, FISH, EGGS, MILK, CURD, CHEESE, PANEER OR DAIRY PRODUCTS. Use Tofu, Soya Chunks, Lentils, Beans, Oats, Rice.

STRICT WHEY PROTEIN RULE:
- Active Supplement Stack: ${suppsStr}.
- ONLY include Whey Protein as a meal or inventory item if "Whey" or "Protein Powder" is explicitly listed in the Active Supplement Stack (${suppsStr}). IF WHEY IS NOT IN ACTIVE SUPPLEMENTS, DO NOT INCLUDE WHEY PROTEIN IN ANY MEAL OR GROCERY ITEM. Satisfy protein through Paneer, Soya Chunks, Tofu, Dal, Curd.

REQUIREMENTS:
1. MEALS: Generate 3–4 meals strictly matching the diet preference (${dietPref}). Include accurate macros (cal, protein, carbs, fats) and realistic Indian cost per meal (₹/day). Tag each meal as Breakfast, Lunch, Dinner, or Snack.
2. INVENTORY: Generate a grocery shopping list of 6–10 food items needed for these meals matching ${dietPref}. For each item include: dailyQty (e.g. "150g"), monthlyQty (number, e.g. 4.5), unit (kg/L/pcs/pack), pricePerUnit in ₹, proteinPerServing in grams. The total monthly cost of all inventory items MUST stay under ₹${onboardingData.monthlyBudget || 6500}.
3. WORKOUT: Generate a 7-day workout schedule matching the training days preference.

Respond ONLY with a valid JSON object matching this schema without markdown code blocks:
{
  "gymDayTargets": { "cal": 1990, "protein": 140, "carbs": 215, "fats": 70 },
  "restDayTargets": { "cal": 1700, "protein": 140, "carbs": 140, "fats": 65 },
  "workoutSchedule": {
    "Mon": { "day": "Monday", "title": "Push A", "subtitle": "Chest · Shoulders · Triceps", "exercises": [{ "id": "m1", "name": "Incline Bench Press", "sets": 3, "reps": "8–10", "targetWeight": "65 kg", "muscles": ["Upper Chest"] }] },
    "Tue": { "day": "Tuesday", "title": "Pull A", "subtitle": "Lats · Back · Biceps", "exercises": [{ "id": "t1", "name": "Lat Pulldown", "sets": 3, "reps": "8–10", "targetWeight": "55 kg", "muscles": ["Lats"] }] },
    "Wed": { "day": "Wednesday", "title": "Rest & Recovery", "subtitle": "Active Mobility & Stretching", "exercises": [] },
    "Thu": { "day": "Thursday", "title": "Push B", "subtitle": "Chest · Shoulders · Triceps", "exercises": [{ "id": "th1", "name": "Dumbbell Press", "sets": 3, "reps": "10", "targetWeight": "24 kg", "muscles": ["Chest"] }] },
    "Fri": { "day": "Friday", "title": "Pull B", "subtitle": "Lats · Biceps · Rear Delts", "exercises": [{ "id": "f1", "name": "Seated Cable Row", "sets": 3, "reps": "10", "targetWeight": "50 kg", "muscles": ["Back"] }] },
    "Sat": { "day": "Saturday", "title": "Legs & Core", "subtitle": "Quads · Hamstrings · Core", "exercises": [{ "id": "s1", "name": "Leg Press", "sets": 3, "reps": "10–12", "targetWeight": "120 kg", "muscles": ["Quads"] }] },
    "Sun": { "day": "Sunday", "title": "Rest & Mobility", "subtitle": "Active Recovery", "exercises": [] }
  },
  "meals": [
    { "id": 0, "time": "8:00 AM", "emoji": "🥣", "category": "Breakfast", "name": "Oats Muesli + Milk + Almonds", "items": "70g muesli + 250ml milk + 10 almonds", "cal": 480, "p": 22, "c": 62, "f": 16, "cost": 45 },
    { "id": 1, "time": "1:30 PM", "emoji": "🧀", "category": "Lunch", "name": "200g Paneer Bhurji + 3 Roti + Curd", "items": "200g low-fat paneer bhurji, 3 whole wheat chapatis, 150g curd", "cal": 720, "p": 46, "c": 58, "f": 32, "cost": 75 },
    { "id": 2, "time": "8:30 PM", "emoji": "🍲", "category": "Dinner", "name": "Soya Chunks Curry + Rice + Dal", "items": "50g soya chunks curry, 1.5 cups basmati rice, 1 bowl dal", "cal": 620, "p": 42, "c": 80, "f": 12, "cost": 40 }
  ],
  "inventory": [
    { "id": "inv-1", "name": "Paneer (Low-Fat)", "emoji": "🧀", "dailyQty": "200g", "monthlyQty": 6, "unit": "kg", "pricePerUnit": 380, "category": "Protein Source", "proteinPerServing": 36 },
    { "id": "inv-2", "name": "Soya Chunks", "emoji": "🍲", "dailyQty": "50g", "monthlyQty": 1.5, "unit": "kg", "pricePerUnit": 140, "category": "High Protein Veg", "proteinPerServing": 26 },
    { "id": "inv-3", "name": "Basmati Rice", "emoji": "🌾", "dailyQty": "200g", "monthlyQty": 6, "unit": "kg", "pricePerUnit": 80, "category": "Carbs", "proteinPerServing": 5 },
    { "id": "inv-4", "name": "Fresh Curd", "emoji": "🍧", "dailyQty": "200g", "monthlyQty": 6, "unit": "kg", "pricePerUnit": 65, "category": "Dairy", "proteinPerServing": 6 }
  ]
}
`;

  // 1. Try OpenRouter Free Models first
  if (OPENROUTER_API_KEY) {
    const messages = [{ role: 'user', content: prompt }];
    const routerRes = await callOpenRouterAI(messages, true);
    const parsed = parseJsonSafely(routerRes);
    if (parsed) {
      return sanitizeDietPreference(parsed, dietPref, suppsStr);
    }
  }

  // 2. Fallback to Gemini Direct REST API
  if (GEMINI_API_KEY) {
    const directText = await callGeminiDirectAI('', prompt, true);
    const parsedDirect = parseJsonSafely(directText);
    if (parsedDirect) {
      return sanitizeDietPreference(parsedDirect, dietPref, suppsStr);
    }
  }

  // 3. Guaranteed instant fallback protocol plan if AI calls fail or timeout
  return sanitizeDietPreference({
    gymDayTargets: { cal: 1990, protein: 140, carbs: 215, fats: 70 },
    restDayTargets: { cal: 1700, protein: 140, carbs: 140, fats: 65 },
    workoutSchedule: {
      Mon: { day: "Monday", title: "Push A", subtitle: "Chest · Shoulders · Triceps", exercises: [{ id: "m1", name: "Incline Bench Press", sets: 3, reps: "8–10", targetWeight: "65 kg", muscles: ["Upper Chest"] }] },
      Tue: { day: "Tuesday", title: "Pull A", subtitle: "Lats · Back · Biceps", exercises: [{ id: "t1", name: "Lat Pulldown", sets: 3, reps: "8–10", targetWeight: "55 kg", muscles: ["Lats"] }] },
      Wed: { day: "Wednesday", title: "Rest & Recovery", subtitle: "Active Mobility & Stretching", exercises: [] },
      Thu: { day: "Thursday", title: "Push B", subtitle: "Chest · Shoulders · Triceps", exercises: [{ id: "th1", name: "Dumbbell Press", sets: 3, reps: "10", targetWeight: "24 kg", muscles: ["Chest"] }] },
      Fri: { day: "Friday", title: "Pull B", subtitle: "Lats · Biceps · Rear Delts", exercises: [{ id: "f1", name: "Seated Cable Row", sets: 3, reps: "10", targetWeight: "50 kg", muscles: ["Back"] }] },
      Sat: { day: "Saturday", title: "Legs & Core", subtitle: "Quads · Hamstrings · Core", exercises: [{ id: "s1", name: "Leg Press", sets: 3, reps: "10–12", targetWeight: "120 kg", muscles: ["Quads"] }] },
      Sun: { day: "Sunday", title: "Rest & Mobility", subtitle: "Active Recovery", exercises: [] }
    },
    meals: [],
    inventory: []
  }, dietPref, suppsStr);
}

// AI Helper: Estimate grocery price in INR (₹)
export async function estimateGroceryPriceInINR(itemName, category = 'Grocery', unit = 'kg') {
  const prompt = `
Estimate the current realistic Indian grocery market price in INR (₹) for item: ${itemName} (${category}, unit: ${unit}).
Respond ONLY with a valid JSON object matching this schema without markdown code blocks:
{
  "name": "${itemName}",
  "dailyQty": "150g",
  "monthlyQty": 4.5,
  "unit": "${unit}",
  "pricePerUnit": 380,
  "category": "${category}",
  "proteinPerServing": 35
}
`;

  // 1. Try OpenRouter Free Models first
  if (OPENROUTER_API_KEY) {
    const routerRes = await callOpenRouterAI([{ role: 'user', content: prompt }], true);
    const parsed = parseJsonSafely(routerRes);
    if (parsed) return parsed;
  }

  // 2. Fallback to Gemini Direct REST API
  if (GEMINI_API_KEY) {
    const directText = await callGeminiDirectAI('', prompt, true);
    const parsedDirect = parseJsonSafely(directText);
    if (parsedDirect) return parsedDirect;
  }

  return null;
}

export const estimateGroceryItemDetails = estimateGroceryPriceInINR;

// AI Helper: Build a meal from selected inventory items
export async function buildMealFromInventory(selectedStockItems = [], mealCategory = 'Lunch') {
  const itemsList = selectedStockItems.map(it => `${it.emoji || ''} ${it.name} (${it.dailyQty || '1 portion'})`).join(', ');

  const prompt = `
Create a high-protein, delicious fitness meal recipe combining these selected grocery stock items:
Selected Stock Items: ${itemsList}
Target Category: ${mealCategory}

Respond ONLY with a valid JSON object matching this schema without markdown code blocks:
{
  "name": "Creative Meal Name",
  "emoji": "🍲",
  "category": "${mealCategory}",
  "time": "1:30 PM",
  "items": "Full breakdown of ingredients, cooking style, and exact portions",
  "cal": 650,
  "p": 45,
  "c": 60,
  "f": 18,
  "cost": 75
}
`;

  // 1. Try OpenRouter Free Models first
  if (OPENROUTER_API_KEY) {
    const routerRes = await callOpenRouterAI([{ role: 'user', content: prompt }], true);
    const parsed = parseJsonSafely(routerRes);
    if (parsed) return parsed;
  }

  // 2. Fallback to Gemini Direct REST API
  if (GEMINI_API_KEY) {
    const directText = await callGeminiDirectAI('', prompt, true);
    const parsedDirect = parseJsonSafely(directText);
    if (parsedDirect) return parsedDirect;
  }

  return null;
}

// AI Helper: Estimate meal macros and cost in INR (₹)
export async function estimateMealMacrosAndCost(mealName, mealItems = '') {
  const prompt = `
Estimate the macros (calories, protein, carbs, fats) and realistic Indian cost in INR (₹) for meal: ${mealName} (${mealItems}).
Respond ONLY with a valid JSON object matching this schema without markdown code blocks:
{
  "name": "${mealName}",
  "cal": 450,
  "p": 32,
  "c": 45,
  "f": 14,
  "cost": 60
}
`;

  // 1. Try OpenRouter Free Models first
  if (OPENROUTER_API_KEY) {
    const routerRes = await callOpenRouterAI([{ role: 'user', content: prompt }], true);
    const parsed = parseJsonSafely(routerRes);
    if (parsed) return parsed;
  }

  // 2. Fallback to Gemini Direct REST API
  if (GEMINI_API_KEY) {
    const directText = await callGeminiDirectAI('', prompt, true);
    const parsedDirect = parseJsonSafely(directText);
    if (parsedDirect) return parsedDirect;
  }

  return null;
}
