import { Goal, MealLog, UserProfile } from "../types";

export const ACTIVITY_MULTIPLIERS: Record<UserProfile["activityLevel"], number> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  VERY_ACTIVE: 1.725,
  ATHLETIC: 1.725,
  ELITE: 1.725,
};

export type GoalDetailId =
  | "lean-muscle"
  | "lean-bulk"
  | "weight-gain"
  | "recomp"
  | "fat-loss"
  | "fast-cut"
  | "maintain"
  | "performance";

export interface GoalDetailOption {
  id: GoalDetailId;
  label: string;
  description: string;
  mappedGoal: Goal;
  delta: number;
  deltaLabel: string;
  proteinPerKg: number;
}

export const GOAL_DETAIL_OPTIONS: GoalDetailOption[] = [
  {
    id: "lean-muscle",
    label: "Lean muscle gain",
    description: "Lean muscle gain: slow gain, +250 kcal, mostly muscle",
    mappedGoal: "muscle-gain",
    delta: 250,
    deltaLabel: "+250 kcal",
    proteinPerKg: 2.0,
  },
  {
    id: "lean-bulk",
    label: "Lean bulk",
    description: "Lean bulk: faster gain, +350 kcal, small fat gain",
    mappedGoal: "muscle-gain",
    delta: 350,
    deltaLabel: "+350 kcal",
    proteinPerKg: 2.0,
  },
  {
    id: "weight-gain",
    label: "Simple weight gain",
    description: "Simple weight gain: +450 kcal, for underweight people",
    mappedGoal: "muscle-gain",
    delta: 450,
    deltaLabel: "+450 kcal",
    proteinPerKg: 1.8,
  },
  {
    id: "recomp",
    label: "Recomposition",
    description: "Recomposition: lose fat and build muscle, -200 kcal",
    mappedGoal: "maintain",
    delta: -200,
    deltaLabel: "-200 kcal",
    proteinPerKg: 2.2,
  },
  {
    id: "fat-loss",
    label: "Cutting (fat loss)",
    description: "Cutting (fat loss): -500 kcal, keep muscle",
    mappedGoal: "fat-loss",
    delta: -500,
    deltaLabel: "-500 kcal",
    proteinPerKg: 2.2,
  },
  {
    id: "fast-cut",
    label: "Fast cut",
    description: "Fast cut: -750 kcal, short term only",
    mappedGoal: "fat-loss",
    delta: -750,
    deltaLabel: "-750 kcal",
    proteinPerKg: 2.4,
  },
  {
    id: "maintain",
    label: "Maintain",
    description: "Maintain: same weight, get fitter",
    mappedGoal: "maintain",
    delta: 0,
    deltaLabel: "0 kcal",
    proteinPerKg: 1.6,
  },
  {
    id: "performance",
    label: "Performance / Hybrid",
    description: "Performance / Hybrid: run + gym, maintenance kcal",
    mappedGoal: "endurance",
    delta: 0,
    deltaLabel: "0 kcal",
    proteinPerKg: 1.8,
  },
];

export type BodyTypeId =
  | "Ectomorph"
  | "Ecto-Mesomorph"
  | "Mesomorph"
  | "Meso-Endomorph"
  | "Endomorph";

export interface BodyTypeOption {
  id: BodyTypeId;
  label: BodyTypeId;
  desc: string;
  fatPct: number;
}

export const BODY_TYPE_OPTIONS: BodyTypeOption[] = [
  { id: "Ectomorph", label: "Ectomorph", desc: "Naturally thin, hard to gain", fatPct: 20 },
  { id: "Ecto-Mesomorph", label: "Ecto-Mesomorph", desc: "Lean, gains muscle fairly easily", fatPct: 22 },
  { id: "Mesomorph", label: "Mesomorph", desc: "Athletic, gains muscle easily", fatPct: 25 },
  { id: "Meso-Endomorph", label: "Meso-Endomorph", desc: "Strong build, gains fat a bit easily", fatPct: 28 },
  { id: "Endomorph", label: "Endomorph", desc: "Gains fat easily", fatPct: 30 },
];

export interface BodyTypeQuizQuestion {
  question: string;
  helper?: string;
  options: { label: string; desc?: string; points: 0 | 1 | 2 }[];
}

export const BODY_TYPE_QUIZ_QUESTIONS: BodyTypeQuizQuestion[] = [
  {
    question: "Wrist size",
    options: [
      { label: "Small", points: 0 },
      { label: "Medium", points: 1 },
      { label: "Large", points: 2 },
    ],
  },
  {
    question: "How easily you gain weight",
    options: [
      { label: "Hard", points: 0 },
      { label: "Normal", points: 1 },
      { label: "Easy", points: 2 },
    ],
  },
  {
    question: "How does your body look right now?",
    helper: "Pick the one closest to what you see in the mirror. It helps set your protein and calories.",
    options: [
      { label: "Thin", desc: "Slim frame, little muscle and little fat", points: 0 },
      { label: "Athletic", desc: "Muscles show, low body fat", points: 1 },
      { label: "Soft", desc: "More body fat, muscles do not show much", points: 2 },
    ],
  },
  {
    question: "Where fat goes first",
    options: [
      { label: "Hardly any", points: 0 },
      { label: "Evenly", points: 1 },
      { label: "Belly and hips", points: 2 },
    ],
  },
];

export const BODY_TYPE_NOTE =
  "Body type only changes your carb/fat split a little. Calories come from your weight, height, age, activity and goal.";

export function scoreBodyTypeQuiz(totalScore: number): BodyTypeId {
  if (totalScore <= 2) return "Ectomorph";
  if (totalScore === 3) return "Ecto-Mesomorph";
  if (totalScore <= 5) return "Mesomorph";
  if (totalScore === 6) return "Meso-Endomorph";
  return "Endomorph";
}

export const GOAL_KCAL_ADJUSTMENTS: Record<Goal, number> = {
  "fat-loss": -500,
  maintain: 0,
  "muscle-gain": 250,
  endurance: 0,
  rehab: 0,
};

export function mapGoalDetailToLegacyGoal(goalDetail?: string): Goal {
  const found = GOAL_DETAIL_OPTIONS.find((g) => g.id === goalDetail);
  return found ? found.mappedGoal : "maintain";
}

export function resolveGoalDetail(profile: Partial<Pick<UserProfile, "goalDetail" | "goal">>): GoalDetailId {
  const valid = GOAL_DETAIL_OPTIONS.find((g) => g.id === profile.goalDetail);
  if (valid) return valid.id;
  switch (profile.goal) {
    case "muscle-gain":
      return "lean-muscle";
    case "fat-loss":
      return "fat-loss";
    case "endurance":
      return "performance";
    default:
      return "maintain";
  }
}

export function getBodyTypeFatPct(bodyType?: string): number {
  const normalized = (bodyType || "none").trim().toLowerCase();
  if (normalized === "ectomorph" || normalized === "ecto") return 20;
  if (normalized === "ecto-mesomorph" || normalized === "ecto-meso") return 22;
  if (normalized === "mesomorph" || normalized === "meso") return 25;
  if (normalized === "meso-endomorph" || normalized === "meso-endo") return 28;
  if (normalized === "endomorph" || normalized === "endo") return 30;
  return 25;
}

export interface CalcTargetsInput {
  sex?: "male" | "female";
  age?: number;
  height?: number;
  heightCm?: number;
  weight?: number;
  weightKg?: number;
  activityLevel?: UserProfile["activityLevel"];
  goal?: Goal;
  goalDetail?: string;
  bodyType?: string;
}

export interface CalcTargetsOutput {
  bmr: number;
  tdee: number;
  activityFactor: number;
  goalAdjustment: number;
  goalDetail: GoalDetailId;
  mappedGoal: Goal;
  proteinPerKg: number;
  fatPct: number;
  kcal: number;
  protein: number;
  fat: number;
  fats: number;
  carbs: number;
}

/**
 * Shared macro and calorie formula (Mifflin-St Jeor + goalDetail + bodyType fat %).
 */
export function calcTargets(profile: CalcTargetsInput): CalcTargetsOutput {
  const sex: "male" | "female" = profile.sex === "female" ? "female" : "male";
  const safeAge = Math.max(1, Number(profile.age) || 24);
  const safeHeight = Math.max(50, Number(profile.heightCm ?? profile.height) || 170);
  const safeWeight = Math.max(20, Number(profile.weightKg ?? profile.weight) || 70);

  const bmr =
    sex === "female"
      ? 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge - 161
      : 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + 5;

  const activityFactor = (profile.activityLevel && ACTIVITY_MULTIPLIERS[profile.activityLevel]) ?? 1.55;
  const tdee = bmr * activityFactor;

  const goalDetail = resolveGoalDetail(profile);
  const goalConfig = GOAL_DETAIL_OPTIONS.find((g) => g.id === goalDetail) || GOAL_DETAIL_OPTIONS[6];
  const goalAdjustment = goalConfig.delta;

  let kcal = Math.round(tdee + goalAdjustment);
  if (goalDetail === "fast-cut") {
    const safeMin = sex === "female" ? 1200 : 1500;
    kcal = Math.max(kcal, Math.round(bmr), safeMin);
  } else {
    kcal = Math.max(1000, kcal);
  }

  const proteinPerKg = goalConfig.proteinPerKg;
  const protein = Math.round(proteinPerKg * safeWeight);

  const fatPct = getBodyTypeFatPct(profile.bodyType);
  const fatFromPct = Math.round((kcal * (fatPct / 100)) / 9);
  const fatFloor = Math.round(0.6 * safeWeight);
  const fat = Math.max(fatFloor, fatFromPct);

  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));

  return {
    bmr: Math.round(bmr * 10) / 10,
    tdee: Math.round(tdee),
    activityFactor,
    goalAdjustment,
    goalDetail,
    mappedGoal: goalConfig.mappedGoal,
    proteinPerKg,
    fatPct,
    kcal,
    protein,
    fat,
    fats: fat,
    carbs,
  };
}

export interface NutritionPlanInput {
  sex: "male" | "female";
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: UserProfile["activityLevel"];
  goal: Goal;
  goalDetail?: string;
  bodyType?: string;
}

export interface NutritionPlanOutput {
  bmr: number;
  activityFactor: number;
  goalAdjustment: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

export function calculateNutritionPlan(input: NutritionPlanInput): NutritionPlanOutput {
  const res = calcTargets({
    sex: input.sex,
    age: input.age,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    activityLevel: input.activityLevel,
    goal: input.goal,
    goalDetail: input.goalDetail,
    bodyType: input.bodyType,
  });
  return {
    bmr: res.bmr,
    activityFactor: res.activityFactor,
    goalAdjustment: res.goalAdjustment,
    kcal: res.kcal,
    protein: res.protein,
    fat: res.fat,
    carbs: res.carbs,
  };
}

export function lbToKg(lb: number): number {
  return Math.round(lb * 0.45359237 * 10) / 10;
}

export function kgToLb(kg: number): number {
  return Math.round((kg / 0.45359237) * 10) / 10;
}

export function ftInToCm(ft: number, inches: number): number {
  return Math.round((ft * 12 + inches) * 2.54 * 10) / 10;
}

export function cmToFtIn(cm: number): { ft: number; inches: number } {
  const totalInches = Math.round(cm / 2.54);
  return {
    ft: Math.floor(totalInches / 12),
    inches: totalInches % 12,
  };
}

export function getLocalDateKey(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return new Date().toLocaleDateString("en-CA");
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getTodayMealLogs(mealLogs?: MealLog[], refDate: Date = new Date()): MealLog[] {
  const todayKey = getLocalDateKey(refDate);
  return (mealLogs || []).filter((log) => {
    if (!log.timestamp) return false;
    return getLocalDateKey(log.timestamp) === todayKey;
  });
}

export function getTodayEatenTotals(mealLogs?: MealLog[], refDate: Date = new Date()) {
  const logs = getTodayMealLogs(mealLogs, refDate);
  return logs.reduce(
    (acc, log) => ({
      kcal: acc.kcal + (Number(log.kcal) || 0),
      protein: acc.protein + (Number(log.protein) || 0),
      carbs: acc.carbs + (Number(log.carbs) || 0),
      fats: acc.fats + (Number(log.fats) || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fats: 0 }
  );
}

/**
 * Remaining = target - eaten (rounded once).
 */
export function getRemainingKcal(targetKcal: number, eatenKcal: number): number {
  return Math.round((Number(targetKcal) || 0) - (Number(eatenKcal) || 0));
}
