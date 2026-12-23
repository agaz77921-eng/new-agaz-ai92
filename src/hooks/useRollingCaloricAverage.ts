import { useMemo } from "react";
import { UserProfile, MealLog, DailyLog } from "../types";

export interface RollingCaloricPoint {
  date: string; // Formatted e.g. "Jul 21" or "07/21"
  rawDate: string; // YYYY-MM-DD
  dailyCalories: number;
  rollingAvg: number;
  target: number;
  protein: number;
  isToday?: boolean;
}

export interface RollingCaloricSummary {
  current7DayAvg: number;
  dailyTarget: number;
  diffFromTarget: number;
  percentDiff: number;
  highestDay: { date: string; calories: number };
  lowestDay: { date: string; calories: number };
  consistencyScore: number; // 0 - 100%
  trendStatus: "DEFICIT" | "SURPLUS" | "MAINTENANCE";
  chartData: RollingCaloricPoint[];
}

export const useRollingCaloricAverage = (
  profile: UserProfile,
  windowDays: number = 7,
  displayRangeDays: number = 14,
  demoMode: boolean = false
): RollingCaloricSummary => {
  return useMemo(() => {
    const isDemoActive = Boolean(demoMode || profile?.isDemo);
    const dailyTarget = profile.dailyGoals.kcal;
    const mealLogs: MealLog[] = profile?.mealLogs || [];
    const dailyLogs: DailyLog[] = profile?.dailyLogs || [];

    // Map existing meal logs by YYYY-MM-DD
    const caloriesByDate: Record<string, { kcal: number; protein: number; count: number }> = {};

    // 1. Process explicit meal logs
    mealLogs.forEach((meal) => {
      if (!meal.timestamp) return;
      const dateStr = new Date(meal.timestamp).toISOString().split("T")[0];
      if (!caloriesByDate[dateStr]) {
        caloriesByDate[dateStr] = { kcal: 0, protein: 0, count: 0 };
      }
      caloriesByDate[dateStr].kcal += Number(meal.kcal) || 0;
      caloriesByDate[dateStr].protein += Number(meal.protein) || 0;
      caloriesByDate[dateStr].count += 1;
    });

    // 2. Process daily logs if present and meal log wasn't captured
    dailyLogs.forEach((log) => {
      if (!log.date) return;
      if (!caloriesByDate[log.date] || caloriesByDate[log.date].kcal === 0) {
        caloriesByDate[log.date] = {
          kcal: log.caloriesConsumed || 0,
          protein: log.proteinConsumed || 0,
          count: 1
        };
      }
    });

    // Generate past N days array (from (displayRangeDays - 1) days ago to today)
    const todayObj = new Date();
    const datesList: { rawDate: string; formattedDate: string }[] = [];

    for (let i = displayRangeDays - 1; i >= 0; i--) {
      const d = new Date(todayObj);
      d.setDate(d.getDate() - i);
      const rawDate = d.toISOString().split("T")[0];
      const formattedDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      datesList.push({ rawDate, formattedDate });
    }

    const dailyValues: { rawDate: string; date: string; calories: number; protein: number }[] = datesList.map(
      (item) => {
        const logged = caloriesByDate[item.rawDate];
        if (logged && logged.kcal > 0) {
          return {
            rawDate: item.rawDate,
            date: item.formattedDate,
            calories: logged.kcal,
            protein: logged.protein
          };
        }

        if (!isDemoActive) {
          return {
            rawDate: item.rawDate,
            date: item.formattedDate,
            calories: 0,
            protein: 0,
          };
        }

        const seed = item.rawDate.split("-").reduce((acc, curr) => acc + parseInt(curr, 10), 0);
        const varianceFactor = 0.88 + ((seed % 25) / 100);
        const estimatedKcal = Math.round(dailyTarget * varianceFactor);
        const estimatedProtein = Math.round(profile.dailyGoals.protein * varianceFactor);

        return {
          rawDate: item.rawDate,
          date: item.formattedDate,
          calories: estimatedKcal,
          protein: estimatedProtein
        };
      }
    );

    // Compute rolling average for each day
    const chartData: RollingCaloricPoint[] = dailyValues.map((current, idx) => {
      // Get up to `windowDays` previous days including current
      const startIndex = Math.max(0, idx - (windowDays - 1));
      const windowSlice = dailyValues.slice(startIndex, idx + 1);
      
      const sumCalories = windowSlice.reduce((acc, curr) => acc + curr.calories, 0);
      const rollingAvg = Math.round(sumCalories / windowSlice.length);

      const isToday = idx === dailyValues.length - 1;

      return {
        date: current.date,
        rawDate: current.rawDate,
        dailyCalories: current.calories,
        rollingAvg,
        target: dailyTarget,
        protein: current.protein,
        isToday
      };
    });

    // Extract statistics over the most recent window (last 7 days)
    const recent7Days = chartData.slice(-windowDays);
    const current7DayAvg = recent7Days.length > 0 
      ? Math.round(recent7Days.reduce((acc, curr) => acc + curr.dailyCalories, 0) / recent7Days.length)
      : dailyTarget;

    const diffFromTarget = current7DayAvg - dailyTarget;
    const percentDiff = Math.round((diffFromTarget / dailyTarget) * 100);

    // Highest and lowest days in recent 7 days
    let highestDay = { date: recent7Days[0]?.date || "N/A", calories: recent7Days[0]?.dailyCalories || 0 };
    let lowestDay = { date: recent7Days[0]?.date || "N/A", calories: recent7Days[0]?.dailyCalories || 0 };

    recent7Days.forEach((p) => {
      if (p.dailyCalories > highestDay.calories) {
        highestDay = { date: p.date, calories: p.dailyCalories };
      }
      if (p.dailyCalories < lowestDay.calories) {
        lowestDay = { date: p.date, calories: p.dailyCalories };
      }
    });

    // Consistency score: standard deviation vs mean
    const mean = current7DayAvg || 1;
    const variance = recent7Days.reduce((acc, curr) => acc + Math.pow(curr.dailyCalories - mean, 2), 0) / recent7Days.length;
    const stdDev = Math.sqrt(variance);
    const cv = (stdDev / mean) * 100;
    const consistencyScore = Math.max(0, Math.min(100, Math.round(100 - cv)));

    // Trend classification
    let trendStatus: "DEFICIT" | "SURPLUS" | "MAINTENANCE" = "MAINTENANCE";
    if (percentDiff < -4) {
      trendStatus = "DEFICIT";
    } else if (percentDiff > 4) {
      trendStatus = "SURPLUS";
    }

    return {
      current7DayAvg,
      dailyTarget,
      diffFromTarget,
      percentDiff,
      highestDay,
      lowestDay,
      consistencyScore,
      trendStatus,
      chartData
    };
  }, [profile, windowDays, displayRangeDays]);
};
