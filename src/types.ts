export type Goal = "fat-loss" | "muscle-gain" | "endurance" | "maintain" | "rehab";
export type ColorTheme = "tactical" | "kinetic";

export interface DailyLog {
  date: string;
  steps: number;
  caloriesBurned: number;
  caloriesConsumed: number;
  proteinConsumed: number;
  waterIntake: number; // liters
  sleepHours: number;
  moodIndex: number; // 1-10
}

export interface ProgressReport {
  id: string;
  period: "WEEKLY" | "MONTHLY";
  startDate: string;
  endDate: string;
  summary: {
    avgSteps: number;
    totalCalBurned: number;
    avgNutritionCompliance: number;
    weightDelta: number;
  };
  insights: string[];
  achievements: string[];
}

export interface WeightLog {
  id: string;
  date: string; // ISO string or YYYY-MM-DD
  weight: number; // kg
}

export interface UserProfile {
  goal: Goal;
  goalDetail?: string;
  sex?: "male" | "female";
  conditions: string[];
  dietPreferences?: string[];
  healthConditions?: string[];
  healthIssues?: string; 
  bodyType?: string; 
  subscription?: {
    plan: 'FREE' | 'BASIC' | 'PRO';
    tier: 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUAL' | 'ANNUAL';
    status: 'ACTIVE' | 'EXPIRED' | 'NONE';
    expiryDate: string;
  };
  onboardingComplete: boolean;
  email?: string;
  name?: string;
  bio?: string;
  photoURL?: string;
  password?: string;
  dailyGoals: {
    protein: number;
    carbs: number;
    fats: number;
    kcal: number;
  };
  age: number;
  weight: number;
  height: number;
  activityLevel: "SEDENTARY" | "LIGHT" | "MODERATE" | "VERY_ACTIVE" | "ATHLETIC" | "ELITE";
  mealLogs?: MealLog[];
  workouts?: Workout[];
  weightLogs?: WeightLog[];
  stepsConnected?: boolean;
  isDemo?: boolean;
  performance?: PerformanceMetrics;
  dailyLogs?: DailyLog[];
  reports?: ProgressReport[];
  savedRecipes?: string[];
}

export interface Workout {
  id: string;
  name: string;
  duration: number; // minutes
  intensity: "LOW" | "MODERATE" | "HIGH" | "ELITE";
  timestamp: string;
  type: string;
}

export interface PerformanceMetrics {
  steps: number;
  caloriesBurned: number;
  streak: number;
}

export interface MealLog {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
  micros?: {
    vitamins: string[];
    minerals: string[];
  };
  timestamp: string;
  type: "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";
}

export type View = "dashboard" | "nutrition" | "scanner" | "recipes" | "profile" | "exercises" | "exercise-library" | "progress" | "reports" | "subscription" | "bio-intelligence" | "ai-coach" | "macro-analytics" | "feature-placeholder";

export interface Recipe {
  id: string;
  title: string;
  desc: string;
  kcal: number;
  pro: string;
  carbs: string;
  fats: string;
  time: string;
  tag: string;
  img: string;
  featured?: boolean;
  ingredients: string[];
  instructions: string[];
  accent?: string;
  bg?: string;
}

export interface Meal {
  id: string;
  name: string;
  time: string;
  type: "breakfast" | "lunch" | "dinner" | "snack";
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  image?: string;
}
