import { MealLog } from "../types";

export function getMealTypeForDate(date: Date = new Date()): MealLog["type"] {
  const hour = date.getHours();
  if (hour >= 5 && hour <= 10) return "BREAKFAST";
  if (hour >= 11 && hour <= 15) return "LUNCH";
  if (hour >= 16 && hour <= 18) return "SNACK";
  return "DINNER";
}

export function formatMealTypeLabel(type: MealLog["type"]): string {
  switch (type) {
    case "BREAKFAST":
      return "Breakfast";
    case "LUNCH":
      return "Lunch";
    case "SNACK":
      return "Snack";
    case "DINNER":
      return "Dinner";
    default:
      return "Meal";
  }
}

export function formatMealTime(timestamp: string | Date): string {
  const d = typeof timestamp === "string" ? new Date(timestamp) : timestamp;
  if (isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
