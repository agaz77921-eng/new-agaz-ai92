import { UserProfile, MealLog, WeightLog, Workout } from "../types";
import { calcTargets } from "./nutritionCalc";

export const STORAGE_VERSION = 2;
export const STORAGE_KEYS = {
  PROFILE: "fittgenz_profile",
  VERSION: "fittgenz_data_version",
  DEMO_MODE: "fittgenz_demo_mode",
  THEME: "fittgenz_theme",
  CORRECTIONS: "fittgenz_food_corrections",
  PAYWALL_MEAL: "fittgenz_first_meal_paywall_shown",
  PAYWALL_DAY3: "fittgenz_day3_paywall_shown",
  SCAN_QUOTA: "fittgenz_ai_scans_today",
  MOCK_USER: "fittgenz_mock_user",
};

/**
 * Clears only FittGenZ keys from localStorage to reset app data safely.
 */
export function resetFittGenzData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.startsWith("fittgenz_") ||
          key.startsWith("fittgenz-") ||
          key.includes("fittgenz"))
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  } catch (err) {
    console.warn("Storage reset warning:", err);
  }
}

/**
 * Validates and sanitizes a profile object so it never causes runtime crashes.
 */
export function sanitizeProfile(data: any): UserProfile {
  if (!data || typeof data !== "object") {
    data = {};
  }

  const rawMealLogs = Array.isArray(data.mealLogs) ? data.mealLogs : [];
  const cleanMealLogs: MealLog[] = rawMealLogs
    .filter((m: any) => m && typeof m === "object")
    .map((m: any, idx: number) => ({
      id: String(m.id || `migrated-meal-${idx}`),
      name: String(m.name || "Meal"),
      kcal: Number(m.kcal) || 0,
      protein: Number(m.protein) || 0,
      carbs: Number(m.carbs) || 0,
      fats: Number(m.fats) || 0,
      timestamp: m.timestamp && !isNaN(new Date(m.timestamp).getTime())
        ? String(m.timestamp)
        : new Date().toISOString(),
      type: m.type || "SNACK",
      micros: m.micros,
    }));

  const rawWeightLogs = Array.isArray(data.weightLogs) ? data.weightLogs : [];
  const cleanWeightLogs: WeightLog[] = rawWeightLogs
    .filter((w: any) => w && typeof w === "object")
    .map((w: any, idx: number) => ({
      id: String(w.id || `migrated-weight-${idx}`),
      date: String(w.date || new Date().toISOString().split("T")[0]),
      weight: Number(w.weight) || 70,
    }));

  const rawWorkouts = Array.isArray(data.workouts) ? data.workouts : [];
  const cleanWorkouts: Workout[] = rawWorkouts
    .filter((w: any) => w && typeof w === "object")
    .map((w: any, idx: number) => ({
      id: String(w.id || `migrated-workout-${idx}`),
      name: String(w.name || "Workout"),
      duration: Number(w.duration) || 30,
      intensity: w.intensity || "MODERATE",
      timestamp: w.timestamp && !isNaN(new Date(w.timestamp).getTime())
        ? String(w.timestamp)
        : new Date().toISOString(),
      type: String(w.type || "Strength"),
    }));

  const sex = data.sex === "female" ? "female" : "male";
  const age = Number(data.age) || 24;
  const height = Number(data.height) || 170;
  const weight = Number(data.weight) || (cleanWeightLogs.length > 0 ? cleanWeightLogs[cleanWeightLogs.length - 1].weight : 70);
  const goal = ["fat-loss", "muscle-gain", "maintain", "endurance", "rehab"].includes(data.goal)
    ? data.goal
    : "maintain";
  const activityLevel = ["SEDENTARY", "LIGHT", "MODERATE", "VERY_ACTIVE", "ATHLETIC", "ELITE"].includes(data.activityLevel)
    ? data.activityLevel
    : "MODERATE";

  // Calculate standard target using shared calcTargets formula
  let dailyGoals = data.dailyGoals;
  if (
    !dailyGoals ||
    typeof dailyGoals.kcal !== "number" ||
    dailyGoals.kcal <= 0 ||
    typeof dailyGoals.protein !== "number" ||
    typeof dailyGoals.carbs !== "number" ||
    typeof dailyGoals.fats !== "number"
  ) {
    const plan = calcTargets({
      sex,
      age,
      heightCm: height,
      weightKg: weight,
      activityLevel,
      goal,
      goalDetail: typeof data.goalDetail === "string" ? data.goalDetail : undefined,
      bodyType: typeof data.bodyType === "string" ? data.bodyType : undefined,
    });
    dailyGoals = {
      kcal: plan.kcal,
      protein: plan.protein,
      carbs: plan.carbs,
      fats: plan.fat,
    };
  }

  return {
    ...data,
    name: typeof data.name === "string" ? data.name : "",
    sex,
    age,
    height,
    weight,
    goal,
    goalDetail: typeof data.goalDetail === "string" ? data.goalDetail : undefined,
    activityLevel,
    isDemo: false,
    onboardingComplete: Boolean(data.onboardingComplete),
    dailyGoals,
    mealLogs: cleanMealLogs,
    workouts: cleanWorkouts,
    weightLogs: cleanWeightLogs,
    dailyLogs: Array.isArray(data.dailyLogs) ? data.dailyLogs : [],
    conditions: Array.isArray(data.conditions) ? data.conditions : ["Halal"],
    dietPreferences: Array.isArray(data.dietPreferences) ? data.dietPreferences : ["Halal"],
    healthConditions: Array.isArray(data.healthConditions) ? data.healthConditions : ["None"],
    healthIssues: typeof data.healthIssues === "string" ? data.healthIssues : "None",
    bodyType: typeof data.bodyType === "string" ? data.bodyType : undefined,
    subscription: data.subscription || {
      plan: "FREE",
      tier: "MONTHLY",
      status: "NONE",
      expiryDate: "",
    },
    performance: data.performance || {
      steps: 0,
      caloriesBurned: 0,
      streak: 0,
    },
  };
}

export interface LoadProfileResult {
  profile: UserProfile | null;
  wasMigrated: boolean;
  needsOnboarding: boolean;
}

/**
 * Unified safe loader with schema versioning.
 * - Reads all saved localStorage data safely without throwing.
 * - If old, incomplete, or corrupted data is found (e.g. old user "Alex", missing fields, version < 2),
 *   migrates valid food logs, weights, workouts, and settings, and guides the user to onboarding.
 * - Never produces a blank screen or unhandled exception.
 */
export function safeLoadProfile(): LoadProfileResult {
  try {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    } catch (e) {
      console.warn("localStorage read restricted:", e);
      return { profile: null, wasMigrated: false, needsOnboarding: true };
    }

    if (!raw || !raw.trim()) {
      return { profile: null, wasMigrated: false, needsOnboarding: true };
    }

    let parsed: any = null;
    try {
      parsed = JSON.parse(raw);
    } catch (parseErr) {
      console.warn("Corrupted JSON in profile storage; resetting safely:", parseErr);
      try {
        localStorage.removeItem(STORAGE_KEYS.PROFILE);
      } catch {
        // ignore
      }
      return { profile: null, wasMigrated: false, needsOnboarding: true };
    }

    if (!parsed || typeof parsed !== "object") {
      return { profile: null, wasMigrated: false, needsOnboarding: true };
    }

    let version = Number(parsed._version || localStorage.getItem(STORAGE_KEYS.VERSION) || 0);

    // Detect legacy or placeholder data
    const isOldAlexUser =
      parsed.name === "Alex" ||
      parsed.name === "Alex Johnson" ||
      parsed.email === "demo@fittgenz.app" ||
      parsed.uid === "demo-user";

    const isMissingGoals =
      !parsed.dailyGoals ||
      typeof parsed.dailyGoals.kcal !== "number" ||
      parsed.dailyGoals.kcal <= 0;

    const isMissingOnboarding = !parsed.onboardingComplete;

    // Check if migration is needed
    if (version < STORAGE_VERSION || isOldAlexUser || isMissingGoals || isMissingOnboarding) {
      console.info("Migrating legacy or incomplete localStorage profile data to version", STORAGE_VERSION);

      const sanitized = sanitizeProfile(parsed);

      // If it was the old default Alex user or had incomplete onboarding, send user to onboarding
      // while keeping their valid food logs, weight logs, workouts, and settings intact!
      const shouldSendToOnboarding = isOldAlexUser || !parsed.onboardingComplete;
      sanitized.onboardingComplete = !shouldSendToOnboarding;

      if (isOldAlexUser) {
        // Clear old hardcoded demo name so user enters their real name in onboarding
        sanitized.name = "";
      }

      // Mark with current version
      (sanitized as any)._version = STORAGE_VERSION;

      // Safe write back
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(sanitized));
        localStorage.setItem(STORAGE_KEYS.VERSION, String(STORAGE_VERSION));
      } catch (saveErr) {
        console.warn("Could not save migrated profile to localStorage:", saveErr);
      }

      return {
        profile: sanitized,
        wasMigrated: true,
        needsOnboarding: shouldSendToOnboarding,
      };
    }

    // Already current version
    const cleanProfile = sanitizeProfile(parsed);
    return {
      profile: cleanProfile,
      wasMigrated: false,
      needsOnboarding: !cleanProfile.onboardingComplete,
    };
  } catch (globalErr) {
    console.error("Critical error in safeLoadProfile; falling back safely:", globalErr);
    return { profile: null, wasMigrated: false, needsOnboarding: true };
  }
}

/**
 * Safely saves the profile to localStorage with schema versioning.
 */
export function safeSaveProfile(profile: UserProfile): boolean {
  if (!profile || typeof profile !== "object") return false;
  try {
    const payload = {
      ...profile,
      _version: STORAGE_VERSION,
    };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(payload));
    localStorage.setItem(STORAGE_KEYS.VERSION, String(STORAGE_VERSION));
    return true;
  } catch (err) {
    console.warn("safeSaveProfile failed to write to localStorage:", err);
    return false;
  }
}
