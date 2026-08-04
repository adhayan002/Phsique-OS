export const WORKOUT_SCHEDULE = {
  Mon: {
    day: 'Monday',
    title: 'Push A',
    subtitle: 'Chest · Shoulders · Triceps · Cardio',
    cardio: '20–25 min incline treadmill (3.5–4.2 mph, 8–12% incline)',
    exercises: [
      { id: 'm1', name: 'Incline Bench Press', sets: 3, reps: '8–10', targetWeight: '65 kg', muscles: ['Upper Chest', 'Front Delts'] },
      { id: 'm2', name: 'Pec Deck Flyes', sets: 3, reps: '10–12', targetWeight: '45 kg', muscles: ['Chest Isolation'] },
      { id: 'm3', name: 'Dumbbell Shoulder Press', sets: 3, reps: '10', targetWeight: '20 kg/hand', muscles: ['Front & Side Delts'] },
      { id: 'm4', name: 'Rope Tricep Pushdown', sets: 3, reps: '10–12', targetWeight: '27.5 kg', muscles: ['Triceps Lateral Head'] },
      { id: 'm5', name: 'Cable Lateral Raise', sets: 2, reps: '12–15', targetWeight: '10 kg', muscles: ['Side Delts'] },
    ],
  },
  Tue: {
    day: 'Tuesday',
    title: 'Pull A',
    subtitle: 'Lats · Back · Biceps · Core · Cardio',
    cardio: '20 min treadmill cardio',
    exercises: [
      { id: 't1', name: 'Lat Pulldown (Wide Grip)', sets: 3, reps: '8–10', targetWeight: '55 kg', muscles: ['Lats', 'Upper Back'] },
      { id: 't2', name: 'Seated Cable Row', sets: 3, reps: '10', targetWeight: '50 kg', muscles: ['Mid Back', 'Rhomboids'] },
      { id: 't3', name: 'Assisted Pull-ups', sets: 3, reps: '8–10', targetWeight: 'BW (-20 kg)', muscles: ['Lats', 'Biceps'] },
      { id: 't4', name: 'Dumbbell Curl', sets: 3, reps: '10–12', targetWeight: '14 kg/hand', muscles: ['Biceps'] },
      { id: 't5', name: 'Hammer Curl', sets: 2, reps: '12', targetWeight: '14 kg/hand', muscles: ['Brachialis', 'Forearms'] },
      { id: 't6', name: 'Hanging Knee Raises', sets: 3, reps: '10–15', targetWeight: 'Bodyweight', muscles: ['Lower Abs', 'Core'] },
    ],
  },
  Wed: {
    day: 'Wednesday',
    title: 'Cardio & Active Recovery',
    subtitle: 'Incline Treadmill · Stretching · Mobility',
    cardio: '30–40 min incline treadmill',
    stretching: '5–10 min full body mobility stretching',
    exercises: [],
  },
  Thu: {
    day: 'Thursday',
    title: 'Push B',
    subtitle: 'Chest · Rear Delts · Triceps · Cardio',
    cardio: '20 min treadmill cardio',
    exercises: [
      { id: 'th1', name: 'Flat Bench Press', sets: 3, reps: '8–10', targetWeight: '70 kg', muscles: ['Chest', 'Front Delts', 'Triceps'] },
      { id: 'th2', name: 'Multi Press Machine (Chest Press)', sets: 3, reps: '10', targetWeight: '50 kg', muscles: ['Mid Chest'] },
      { id: 'th3', name: 'Rear Delt Machine Flyes', sets: 3, reps: '12–15', targetWeight: '35 kg', muscles: ['Rear Delts', 'Upper Back'] },
      { id: 'th4', name: 'Overhead Cable Tricep Extension', sets: 3, reps: '10–12', targetWeight: '22.5 kg', muscles: ['Triceps Long Head'] },
      { id: 'th5', name: 'Cable Lateral Raise', sets: 2, reps: '15', targetWeight: '10 kg', muscles: ['Side Delts'] },
    ],
  },
  Fri: {
    day: 'Friday',
    title: 'Pull B',
    subtitle: 'Lats · Rear Delts · Arms · Core · Cardio',
    cardio: '20 min treadmill cardio',
    exercises: [
      { id: 'f1', name: 'Lat Pulldown (Close/Neutral Grip)', sets: 3, reps: '10', targetWeight: '55 kg', muscles: ['Lats', 'Lower Traps'] },
      { id: 'f2', name: 'Seated Cable Row (Different Handle)', sets: 3, reps: '10', targetWeight: '52.5 kg', muscles: ['Mid Back', 'Lats'] },
      { id: 'f3', name: 'Rear Delt Machine Flyes', sets: 3, reps: '12–15', targetWeight: '35 kg', muscles: ['Rear Delts'] },
      { id: 'f4', name: 'Preacher Curl / Incline DB Curl', sets: 3, reps: '10–12', targetWeight: '12.5 kg/hand', muscles: ['Biceps Short Head'] },
      { id: 'f5', name: 'Hammer Curl', sets: 2, reps: '12', targetWeight: '14 kg/hand', muscles: ['Brachialis'] },
      { id: 'f6', name: 'Hanging Knee Raises', sets: 3, reps: '10–15', targetWeight: 'Bodyweight', muscles: ['Core', 'Abs'] },
    ],
  },
  Sat: {
    day: 'Saturday',
    title: 'Rest & Recovery',
    subtitle: 'Hydration · Sleep · Muscle Protein Synthesis',
    cardio: 'Light 15–20 min active walk',
    exercises: [],
  },
  Sun: {
    day: 'Sunday',
    title: 'Rest & Protocol Prep',
    subtitle: 'Weekly Meal Prep · Reset Protocols',
    cardio: 'Light 15–20 min active walk',
    exercises: [],
  },
};

export const INITIAL_MEALS = [
  {
    id: 'm-1',
    time: '7:30 AM',
    emoji: '🥣',
    category: 'Breakfast',
    name: 'Muesli + Milk + 2 Boiled Eggs',
    items: '65g muesli + 250ml double toned milk + 2 whole boiled eggs',
    cal: 549,
    p: 37,
    c: 49,
    f: 22,
    cost: 62,
  },
  {
    id: 'm-2',
    time: '1:30 PM',
    emoji: '🥚',
    category: 'Lunch',
    name: '5 Egg Curry + Rice + Curd',
    items: '5 egg curry with spices, 1.5 cups basmati rice, 100g fresh curd',
    cal: 760,
    p: 43,
    c: 74,
    f: 32,
    cost: 54,
  },
  {
    id: 'm-3',
    time: '8:30 PM',
    emoji: '🍗',
    category: 'Dinner',
    name: '150g Chicken Breast Curry + 3 Chapatis + Curd',
    items: '150g raw chicken breast curry, 3 whole wheat chapatis, 100g curd',
    cal: 681,
    p: 53,
    c: 92,
    f: 18,
    cost: 71,
  },
];

export const INITIAL_INVENTORY = [
  {
    id: 'inv-1',
    name: 'Chicken Breast',
    emoji: '🍗',
    dailyQty: '150g',
    monthlyQty: 4.5,
    unit: 'kg',
    pricePerUnit: 470,
    category: 'Protein Source',
    proteinPerServing: 46,
  },
  {
    id: 'inv-2',
    name: 'Eggs (Whole)',
    emoji: '🥚',
    dailyQty: '7 eggs',
    monthlyQty: 210,
    unit: 'pcs',
    pricePerUnit: 7,
    category: 'Protein & Fats',
    proteinPerServing: 42,
  },
  {
    id: 'inv-3',
    name: 'Basmati Rice',
    emoji: '🌾',
    dailyQty: '200g',
    monthlyQty: 6,
    unit: 'kg',
    pricePerUnit: 80,
    category: 'Carbs',
    proteinPerServing: 5,
  },
  {
    id: 'inv-4',
    name: 'Fresh Curd',
    emoji: '🍧',
    dailyQty: '200g',
    monthlyQty: 6,
    unit: 'kg',
    pricePerUnit: 65,
    category: 'Dairy',
    proteinPerServing: 6,
  },
  {
    id: 'inv-5',
    name: 'Double Toned Milk',
    emoji: '🥛',
    dailyQty: '250ml',
    monthlyQty: 7.5,
    unit: 'L',
    pricePerUnit: 60,
    category: 'Dairy & Protein',
    proteinPerServing: 8.5,
  },
  {
    id: 'inv-6',
    name: 'Whole Wheat Atta',
    emoji: '🍞',
    dailyQty: '100g',
    monthlyQty: 3,
    unit: 'kg',
    pricePerUnit: 55,
    category: 'Carbs',
    proteinPerServing: 12,
  },
];

export function getFallbackProtocolPlan(userProfile = {}) {
  const isVeg = userProfile.dietPreference?.toLowerCase().includes('vegetarian');
  const isEgg = userProfile.dietPreference?.toLowerCase().includes('egg');
  const hasWhey = Boolean(
    userProfile.supplementStack?.toLowerCase().includes('whey') ||
    userProfile.supplementStack?.toLowerCase().includes('protein powder') ||
    (Array.isArray(userProfile.supplements) && userProfile.supplements.some(s => s.name?.toLowerCase().includes('whey')))
  );

  let meals = [...INITIAL_MEALS];
  let inventory = [...INITIAL_INVENTORY];

  if (isVeg && !isEgg) {
    meals = [
      {
        id: 'm-1',
        time: '7:30 AM',
        emoji: '🥣',
        category: 'Breakfast',
        name: 'High Protein Oats + Milk + Almonds',
        items: '65g rolled oats + 300ml milk + 15g almonds',
        cal: 480,
        p: 22,
        c: 60,
        f: 16,
        cost: 48,
      },
      {
        id: 'm-2',
        time: '1:30 PM',
        emoji: '🧀',
        category: 'Lunch',
        name: '200g Paneer Tikka + Rice + Dal',
        items: '200g grilled paneer, 1.5 cups rice, 1 bowl moong dal, 100g curd',
        cal: 780,
        p: 44,
        c: 72,
        f: 34,
        cost: 72,
      },
      {
        id: 'm-3',
        time: '8:30 PM',
        emoji: '🫘',
        category: 'Dinner',
        name: 'Soya Chunks Curry + 3 Chapatis + Curd',
        items: '50g soya chunks curry, 3 whole wheat chapatis, 150g curd',
        cal: 650,
        p: 48,
        c: 82,
        f: 14,
        cost: 45,
      },
    ];

    inventory = [
      { id: 'inv-1', name: 'Fresh Paneer', emoji: '🧀', dailyQty: '200g', monthlyQty: 6.0, unit: 'kg', pricePerUnit: 400, category: 'Protein Source', proteinPerServing: 36 },
      { id: 'inv-2', name: 'Soya Chunks', emoji: '🫘', dailyQty: '50g', monthlyQty: 1.5, unit: 'kg', pricePerUnit: 120, category: 'High Protein', proteinPerServing: 26 },
      { id: 'inv-3', name: 'Basmati Rice', emoji: '🌾', dailyQty: '200g', monthlyQty: 6, unit: 'kg', pricePerUnit: 80, category: 'Carbs', proteinPerServing: 5 },
      { id: 'inv-4', name: 'Fresh Curd', emoji: '🍧', dailyQty: '250g', monthlyQty: 7.5, unit: 'kg', pricePerUnit: 65, category: 'Dairy', proteinPerServing: 8 },
      { id: 'inv-5', name: 'Moong Dal', emoji: '🥣', dailyQty: '100g', monthlyQty: 3.0, unit: 'kg', pricePerUnit: 140, category: 'Pulses', proteinPerServing: 24 },
      { id: 'inv-6', name: 'Whole Wheat Atta', emoji: '🍞', dailyQty: '100g', monthlyQty: 3, unit: 'kg', pricePerUnit: 55, category: 'Carbs', proteinPerServing: 12 },
    ];
  }

  // ONLY add Whey Protein meal & inventory if Whey Protein was explicitly added to supplement stack!
  if (hasWhey) {
    meals.push({
      id: 'm-whey',
      time: '5:00 PM',
      emoji: '🥤',
      category: 'Snack',
      name: '1 Scoop Whey Protein Shake',
      items: '1 scoop Whey Protein Isolate + 250ml cold water / milk',
      cal: 130,
      p: 25,
      c: 3,
      f: 1.5,
      cost: 65,
    });
    inventory.push({
      id: 'inv-whey',
      name: 'Whey Protein Tub (1kg)',
      emoji: '🥤',
      dailyQty: '1 scoop (30g)',
      monthlyQty: 1,
      unit: 'pack',
      pricePerUnit: 1950,
      category: 'Supplements',
      proteinPerServing: 25,
    });
  }

  return {
    userProfile,
    gymDayTargets: { cal: 1990, protein: 140, carbs: 215, fats: 70 },
    restDayTargets: { cal: 1650, protein: 140, carbs: 130, fats: 65 },
    workoutSchedule: WORKOUT_SCHEDULE,
    meals,
    inventory,
  };
}
