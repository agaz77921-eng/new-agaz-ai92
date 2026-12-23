import { UserProfile, DailyLog, ProgressReport, MealLog, Workout } from "../types";

export const aggregateDailyMetrics = (profile: UserProfile): UserProfile => {
  const mealLogs = profile.mealLogs || [];
  const workouts = profile.workouts || [];
  
  // Group logs by date
  const logsByDate: Record<string, DailyLog> = {};

  // Process meals
  mealLogs.forEach((meal: MealLog) => {
    if (!meal || !meal.timestamp) return;
    const parsed = new Date(meal.timestamp);
    if (isNaN(parsed.getTime())) return;
    const date = parsed.toISOString().split("T")[0];
    if (!logsByDate[date]) {
      logsByDate[date] = createEmptyLog(date);
    }
    logsByDate[date].caloriesConsumed += meal.kcal || 0;
    logsByDate[date].proteinConsumed += meal.protein || 0;
  });

  // Process workouts
  workouts.forEach((workout: Workout) => {
    if (!workout || !workout.timestamp) return;
    const parsed = new Date(workout.timestamp);
    if (isNaN(parsed.getTime())) return;
    const date = parsed.toISOString().split("T")[0];
    if (!logsByDate[date]) {
      logsByDate[date] = createEmptyLog(date);
    }
    // Simple estimation: burn based on intensity
    const burnRate = workout.intensity === "ELITE" ? 15 : workout.intensity === "HIGH" ? 12 : 8;
    logsByDate[date].caloriesBurned += (workout.duration || 0) * burnRate;
  });

  // If no logs exist for today, ensure it exists
  const today = new Date().toISOString().split("T")[0];
  if (!logsByDate[today]) {
    logsByDate[today] = createEmptyLog(today);
  }

  const sortedLogs = Object.values(logsByDate).sort((a, b) => b.date.localeCompare(a.date));

  // Update performance metrics based on today's data
  const todaysLog = logsByDate[today];
  const hasRealActivity = mealLogs.length > 0 || workouts.length > 0;
  const performance = profile.isDemo
    ? profile.performance || {
        steps: todaysLog.steps,
        caloriesBurned: todaysLog.caloriesBurned,
        streak: calculateStreak(sortedLogs),
      }
    : {
        steps: profile.performance?.steps || 0,
        caloriesBurned: todaysLog.caloriesBurned || 0,
        streak: hasRealActivity ? calculateStreak(sortedLogs) : 0,
      };

  // Check and generate reports automatically if missing for periods
  const updatedReports = [...(profile.reports || [])];
  const now = new Date();
  
  // Weekly check (if Sunday or if last report was > 7 days ago)
  const lastWeeklyReport = updatedReports.find(r => r.period === "WEEKLY");
  const timeSinceLastWeekly = lastWeeklyReport ? (now.getTime() - new Date(lastWeeklyReport.endDate).getTime()) : Infinity;
  if (timeSinceLastWeekly >= 7 * 24 * 60 * 60 * 1000 && sortedLogs.length >= 7) {
    try {
      const report = generateReport({ ...profile, dailyLogs: sortedLogs }, "WEEKLY");
      updatedReports.unshift(report);
    } catch (e) {
      console.warn("Could not generate weekly report:", e);
    }
  }

  // Monthly check
  const lastMonthlyReport = updatedReports.find(r => r.period === "MONTHLY");
  const timeSinceLastMonthly = lastMonthlyReport ? (now.getTime() - new Date(lastMonthlyReport.endDate).getTime()) : Infinity;
  if (timeSinceLastMonthly >= 30 * 24 * 60 * 60 * 1000 && sortedLogs.length >= 28) {
    try {
      const report = generateReport({ ...profile, dailyLogs: sortedLogs }, "MONTHLY");
      updatedReports.unshift(report);
    } catch (e) {
      console.warn("Could not generate monthly report:", e);
    }
  }

  return {
    ...profile,
    dailyLogs: sortedLogs,
    performance,
    reports: updatedReports
  };
};

const calculateStreak = (logs: DailyLog[]): number => {
  let streak = 0;
  const today = new Date().toISOString().split("T")[0];
  
  for (let i = 0; i < logs.length; i++) {
    const logDate = logs[i].date;
    const diff = (new Date(today).getTime() - new Date(logDate).getTime()) / (1000 * 60 * 60 * 24);
    
    // If we missed a day that isn't today (meaning yesterday was missed), streak breaks
    if (diff > streak + 1) break;
    
    if (logs[i].caloriesConsumed > 0 || logs[i].caloriesBurned > 0) {
      streak++;
    } else if (diff === 0) {
      // It's today and no activity yet, streak still alive
      continue;
    } else {
      break; 
    }
  }
  return streak;
};

const createEmptyLog = (date: string): DailyLog => ({
  date,
  steps: 0,
  caloriesBurned: 0,
  caloriesConsumed: 0,
  proteinConsumed: 0,
  waterIntake: 0,
  sleepHours: 0,
  moodIndex: 0
});

export const generateReport = (profile: UserProfile, period: "WEEKLY" | "MONTHLY"): ProgressReport => {
  const logs = profile.dailyLogs || [];
  const days = period === "WEEKLY" ? 7 : 30;
  
  // Use what we have, up to the period limit
  const recentLogs = logs.slice(0, days);

  if (recentLogs.length === 0) {
    throw new Error("INSUFFICIENT_DATA_FOR_REPORT");
  }

  // If very fresh data, add a notice
  const isPreliminary = recentLogs.length < (period === "WEEKLY" ? 3 : 10);

  const avgSteps = recentLogs.reduce((acc, log) => acc + log.steps, 0) / recentLogs.length;
  const totalCalBurned = recentLogs.reduce((acc, log) => acc + log.caloriesBurned, 0);
  
  // Calculate nutrition compliance based on profile goals
  const nutritionCompliance = recentLogs.reduce((acc, log) => {
    const dailyKcalGoal = profile.dailyGoals?.kcal || 2000;
    const kcalDiff = Math.abs(log.caloriesConsumed - dailyKcalGoal);
    const kcalScore = Math.max(0, 100 - (kcalDiff / dailyKcalGoal) * 100);
    return acc + kcalScore;
  }, 0) / recentLogs.length;

  const avgSleep = recentLogs.reduce((acc, log) => acc + log.sleepHours, 0) / recentLogs.length;
  const avgMood = recentLogs.reduce((acc, log) => acc + log.moodIndex, 0) / recentLogs.length;

  const insights = [];
  if (isPreliminary) {
    insights.push(`PRELIMINARY_ANALYSIS: Results based on short-term data window (${recentLogs.length} days). Predictive accuracy may vary.`);
  }

  insights.push(`Average daily steps at ${Math.round(avgSteps)}: ${avgSteps > 10000 ? "OPTIMAL_NEURO_PLASTICITY" : "SUB_OPTIMAL_CIRCULATION"}.`);
  insights.push(`Metabolic precision indexing at ${Math.round(nutritionCompliance)}%.`);

  // Expert insights based on physical/mental correlation
  if (avgSleep < 7) {
    insights.push("NEURAL_RECOVERY_WARNING: Sub-7h sleep metrics correlate with increased cortisol and blunted hypertrophy.");
  } else {
    insights.push("ANABOLIC_WINDOW_PROTECTED: Optimal sleep duration is maintaining hormonal equilibrium.");
  }

  if (avgMood < 6) {
    insights.push("CENTRAL_NERVOUS_SYSTEM_FATIGUE: Low mood markers suggest potential overreaching. Increase active recovery.");
  }

  if (nutritionCompliance > 90) {
    insights.push("CRYSTAL_CLEAN_INTAKE: Your adherence is elite. Insulin sensitivity is likely peak.");
  } else if (nutritionCompliance < 70) {
    insights.push("BIO_CALIBRATION_REQUIRED: High variance in nutritional consumption detected. Stabilization recommended.");
  }

  const achievements = [];
  if (avgSteps > 12000) achievements.push("KINETIC_MASTER");
  if (nutritionCompliance > 95) achievements.push("METABOLIC_PRECISION");
  if (totalCalBurned > 20000) achievements.push("BIO_FURNACE_UNLOCKED");
  if (avgSleep > 8 && avgMood > 8) achievements.push("ZEN_PROTOCOL_ACHIEVED");

  return {
    id: `rep_${Date.now()}`,
    period,
    startDate: recentLogs[recentLogs.length - 1].date,
    endDate: recentLogs[0].date,
    summary: {
      avgSteps,
      totalCalBurned,
      avgNutritionCompliance: nutritionCompliance,
      weightDelta: -0.5 // Simulated for now
    },
    insights,
    achievements
  };
};
