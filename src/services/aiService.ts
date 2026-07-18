import { UserProfile } from "../types";

export async function getCoachAdvice(prompt: string, profile: UserProfile, history: any[] = []) {
  try {
    const response = await fetch("/api/ai/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, profile, history }),
    });
    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("AI Coach Error:", error);
    return "COMMAND_ERROR: Neural link disrupted. Retrying bio-sync...";
  }
}

export async function searchNutrition(query: string) {
  try {
    const response = await fetch("/api/ai/nutrition-search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    return await response.json();
  } catch (error) {
    console.error("Nutrition Search Error:", error);
    return {
      name: query.charAt(0).toUpperCase() + query.slice(1),
      kcal: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      micros: { vitamins: [], minerals: [] },
      servingSize: "100g",
      isFallback: true
    };
  }
}

export async function getProactiveInsights(profile: UserProfile) {
  try {
    const response = await fetch("/api/ai/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile }),
    });
    return await response.json();
  } catch (error) {
    console.error("Proactive Insights Error:", error);
    return [];
  }
}

export async function generateFoodImage(prompt: string) {
  try {
    const response = await fetch("/api/ai/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const data = await response.json();
    return data.imageUrl;
  } catch (error) {
    console.error("Image Generation Error:", error);
    return null;
  }
}

export async function scanImage(base64Data: string) {
  try {
    const response = await fetch("/api/ai/scan-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base64Data }),
    });
    return await response.json();
  } catch (error) {
    console.error("Scan Image Error:", error);
    throw error;
  }
}
