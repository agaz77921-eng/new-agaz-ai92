import { UserProfile } from "../types";
import { calcTargets } from "../lib/nutritionCalc";

export const DEMO_USER: any = {
  uid: "demo-user",
  displayName: "Alex Johnson",
  email: "demo@fittgenz.app",
};

const demoPlan = calcTargets({
  sex: "male",
  age: 24,
  heightCm: 178,
  weightKg: 76.5,
  activityLevel: "MODERATE",
  goal: "maintain",
  goalDetail: "maintain",
  bodyType: "Mesomorph",
});

const todayMorning = new Date();
todayMorning.setHours(8, 30, 0, 0);

const todayLunch = new Date();
todayLunch.setHours(13, 15, 0, 0);

const daysAgoIso = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
};

export const DEMO_PROFILE: UserProfile = {
  name: "Alex Johnson",
  sex: "male",
  age: 24,
  weight: 76.5,
  height: 178,
  activityLevel: "MODERATE",
  goal: "maintain",
  bodyType: "Mesomorph",
  healthIssues: "None",
  conditions: ["Halal"],
  dietPreferences: ["Halal"],
  healthConditions: ["None"],
  onboardingComplete: true,
  isDemo: true,
  stepsConnected: true,
  dailyGoals: {
    protein: demoPlan.protein,
    carbs: demoPlan.carbs,
    fats: demoPlan.fat,
    kcal: demoPlan.kcal,
  },
  mealLogs: [
    {
      id: "demo-log-1",
      name: "Protein Oats with Blueberries",
      kcal: 420,
      protein: 32,
      carbs: 58,
      fats: 8,
      timestamp: todayMorning.toISOString(),
      type: "BREAKFAST",
    },
    {
      id: "demo-log-2",
      name: "Grilled Chicken Salad",
      kcal: 510,
      protein: 48,
      carbs: 22,
      fats: 16,
      timestamp: todayLunch.toISOString(),
      type: "LUNCH",
    },
  ],
  workouts: [
    {
      id: "demo-w-1",
      name: "LOW BAR SQUAT",
      duration: 45,
      intensity: "ELITE",
      timestamp: daysAgoIso(1),
      type: "STRENGTH",
    },
    {
      id: "demo-w-2",
      name: "ASSAULT BIKE SPRINTS",
      duration: 30,
      intensity: "HIGH",
      timestamp: daysAgoIso(2),
      type: "CARDIO",
    },
  ],
  weightLogs: [
    { id: "demo-wt-1", date: "04/01", weight: 79.2 },
    { id: "demo-wt-2", date: "04/08", weight: 78.6 },
    { id: "demo-wt-3", date: "04/15", weight: 78.1 },
    { id: "demo-wt-4", date: "04/22", weight: 77.4 },
    { id: "demo-wt-5", date: "04/29", weight: 76.9 },
    { id: "demo-wt-6", date: "05/06", weight: 76.5 },
  ],
  dailyLogs: [],
  performance: {
    steps: 8432,
    caloriesBurned: 1120,
    streak: 14,
  },
};

export const DEMO_TRAINING_SESSIONS = [
  {
    title: "Functional Flow Strength",
    type: "Functional",
    time: "45 mins",
    progress: 65,
    img: "https://images.unsplash.com/photo-1541534741688-6078c65b5a33?q=80&w=800&auto=format&fit=crop",
  },
  {
    title: "Metabolic Precision",
    type: "Hypertrophy",
    time: "32 mins",
    progress: 20,
    img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop",
  },
  {
    title: "Vascular Expansion",
    type: "Cardio",
    time: "24 mins",
    progress: 5,
    img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=800&auto=format&fit=crop",
  },
];

export const DEMO_MILESTONES = [
  { tag: "Strength", title: "100kg Squat reached", date: "COMPLETED", completed: true },
  { tag: "Rest", title: "8h Sleep streak", date: "ACTIVE", completed: false },
  { tag: "Nutrition", title: "7-Day clean eating", date: "COMPLETED", completed: true },
];
