import { UserProfile } from "../types";
import { coachContext } from "../../FgzWorkout";
import { executeGroundedNutritionSearch } from "../utils/nutritionLookupEngine";

export async function getCoachAdvice(prompt: string, profile: UserProfile, history: any[] = []): Promise<string> {
  const response = await fetch("/api/ai/coach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, profile, history, training: coachContext() }),
  });

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error || `Coach request failed (status ${response.status}). Please tap Retry.`);
  }

  const text = typeof data?.text === "string" ? data.text.trim() : "";
  if (!text) {
    throw new Error("Coach returned an empty response. Please tap Retry.");
  }

  return text;
}

export async function searchNutrition(query: string) {
  try {
    return await executeGroundedNutritionSearch(query);
  } catch (error) {
    console.warn("Nutrition Search Error handled:", error);
    return await executeGroundedNutritionSearch(query);
  }
}

export async function getProactiveInsights(profile: UserProfile) {
  try {
    const response = await fetch("/api/ai/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile }),
    });
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.warn("Proactive Insights Error handled:", error);
    return [
      {
        type: "NUTRITION",
        title: "PROTEIN SATURATION FOCUS",
        description: "Maintain amino acid distribution evenly throughout training blocks.",
        impact: "HIGH"
      }
    ];
  }
}

export async function generateFoodImage(prompt: string) {
  try {
    const response = await fetch("/api/ai/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    const data = await response.json();
    return data.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600";
  } catch (error) {
    console.warn("Image Generation Error handled:", error);
    return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600";
  }
}

export async function scanImage(base64Data: string) {
  let response: Response;
  try {
    response = await fetch("/api/ai/scan-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64Data }),
    });
  } catch {
    throw new Error("SCAN_FAILED");
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const code = typeof data?.code === "string" && data.code.trim() ? data.code.trim() : "SCAN_FAILED";
    throw new Error(code);
  }

  if (!data || typeof data.name !== "string" || !data.name.trim() || !data.macros) {
    throw new Error("SCAN_FAILED");
  }

  return data;
}


