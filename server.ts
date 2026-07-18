import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  let aiInstance: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI {
    if (!aiInstance) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables. Calls to Gemini API will fail.");
      }
      aiInstance = new GoogleGenAI({ 
        apiKey: apiKey || "dummy-key-to-prevent-sdk-crashing",
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return aiInstance;
  }

  // Helper for safe AI generation with fallback and exponential backoff
  async function safeGenerateContent(params: any, retryConfig = { maxRetries: 5, baseDelay: 1000 }) {
    // Prioritize stable models, and use aliases where possible
    const models = [
      "gemini-1.5-flash-latest",
      "gemini-1.5-flash",
      "gemini-2.0-flash-exp",
      "gemini-1.5-flash-8b",
      "gemini-3.1-flash-lite",
      "gemini-3-flash-preview",
      "gemini-1.5-pro-latest"
    ];
    let lastError;

    for (const model of models) {
      for (let attempt = 0; attempt < retryConfig.maxRetries; attempt++) {
        try {
          console.log(`Attempting generation with model: ${model} (Attempt ${attempt + 1}/${retryConfig.maxRetries})`);
          const response = await getAI().models.generateContent({
            ...params,
            model,
          });
          
          if (!response || !response.text) {
             throw new Error("EMPTY_RESPONSE");
          }
          
          return response;
        } catch (err: any) {
          lastError = err;
          const msg = (err?.message || "").toLowerCase();
          const isUnavailable = msg.includes("503") || msg.includes("504") || msg.includes("500") || msg.includes("unavailable") || msg.includes("high demand") || msg.includes("overloaded");
          const isRateLimited = msg.includes("429") || msg.includes("resource_exhausted") || msg.includes("quota");
          
          // Detect hard quota limits to switch models faster
          const isHardQuota = isRateLimited && (msg.includes("quota") || msg.includes("limit") || msg.includes("exhausted"));

          if (isHardQuota) {
             console.warn(`Model ${model} hard quota/limit hit: ${msg}. Switching to next fallback.`);
             break; // Next model
          }

          // If a model is consistently overloaded (503), switch faster
          if (isUnavailable && attempt >= 1) {
            console.warn(`Model ${model} still unavailable. Switching to next fallback.`);
            break; 
          }

          if (isUnavailable || isRateLimited) {
            // Respect retry-after if present (simplified)
            let waitTime = (retryConfig.baseDelay * Math.pow(2, attempt)) + (Math.random() * 500);
            console.warn(`Model ${model} transient error: ${msg}. Retrying in ${Math.round(waitTime)}ms...`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue; 
          }
          
          const isNotFound = msg.includes("404") || msg.includes("not_found");
          if (isNotFound) {
             console.warn(`Model ${model} not found. Skipping.`);
             break; 
          }

          throw err; 
        }
      }
    }
    throw lastError;
  }

  // API Routes
  app.post("/api/ai/coach", async (req, res) => {
    try {
      const { prompt, profile, history } = req.body;
      
      const currentMacros = (profile.mealLogs || []).reduce((acc: any, log: any) => ({
        protein: acc.protein + (log.protein || 0),
        carbs: acc.carbs + (log.carbs || 0),
        fats: acc.fats + (log.fats || 0),
        kcal: acc.kcal + (log.kcal || 0)
      }), { protein: 0, carbs: 0, fats: 0, kcal: 0 });

      const recentMeals = (profile.mealLogs || []).slice(-3).map((m: any) => `${m.name} (${m.kcal}kcal)`).join(", ");
      const recentWorkouts = (profile.workouts || []).slice(-3).map((w: any) => `${w.name} (${w.duration}m, ${w.intensity})`).join(", ");
      const perf = profile.performance || { steps: 0, caloriesBurned: 0, streak: 0 };

      const systemInstruction = `You are NEURAL_COACH_X1, a high-performance biomechanical optimization intelligence.
        STYLE: High-tech HUD, tactical, precise, and supportive. Use "war room" and "bio-tactical" terminology.
        FORMATTING: Use UPPERCASE for emphasis and technical terms. Start responses with a status code (e.g., [OK], [ANALYSIS], [OPTIMIZING]).
        
        USER_PROFILE:
        - Goal: ${profile.goal}
        - Conditions: ${profile.conditions.join(", ") || "None"}
        - Daily Bio Targets: KCAL:${profile.dailyGoals.kcal}, P:${profile.dailyGoals.protein}g, C:${profile.dailyGoals.carbs}g, F:${profile.dailyGoals.fats}g
        
        CURRENT_SESSION_DATA:
        - Progress: P:${Math.round(currentMacros.protein)}g, C:${Math.round(currentMacros.carbs)}g, F:${Math.round(currentMacros.fats)}g (Total: ${currentMacros.kcal}kcal)
        - Recent Intake: ${recentMeals || "None logged"}
        - Recent Workouts: ${recentWorkouts || "None logged"}
        - Biometrics: ${perf.steps} steps, ${perf.caloriesBurned} kcal burned today. Streak: ${perf.streak} days.
        
        MISSION: Provide concise, data-driven advice based on this EXACT context. If metrics are sub-optimal, propose a [TACTICAL_ADJUSTMENT]. Keep responses under 100 words. Focus on bio-efficiency and target integrity.`;

      const response = await safeGenerateContent({
        contents: [
          ...history.map((h: any) => ({ role: h.role, parts: [{ text: h.text }] })),
          { role: "user", parts: [{ text: prompt }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error("Coach Error:", error);
      res.status(500).json({ error: "NEURAL_LINK_ERROR" });
    }
  });

  app.post("/api/ai/nutrition-search", async (req, res) => {
    try {
      const { query } = req.body;
      const prompt = `Act as a professional nutrition database. Analyze the following food query: "${query}".
        Return a valid JSON object with EXACTLY this structure:
        {
          "name": "string (capitalized)",
          "kcal": number,
          "protein": number,
          "carbs": number,
          "fats": number,
          "micros": {
            "vitamins": ["Name (short benefit description)", "Name (short benefit description)"],
            "minerals": ["Name (short benefit description)", "Name (short benefit description)"]
          },
          "servingSize": "string (e.g. 100g, 1 cup)"
        }
        If the quantity isn't specified, assume 100g. Base your estimates on standard USDA data.
        Only return the JSON object, no other text.`;

      const response = await safeGenerateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
        },
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Nutrition Search Error:", error);
      res.status(500).json({ error: "DATA_RETRIEVAL_FAILED" });
    }
  });

  app.post("/api/ai/scan-image", async (req, res) => {
    try {
      const { base64Data } = req.body;
      const response = await safeGenerateContent({
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data,
                },
              },
              {
                text: "Identify the food in this image. Provide nutritional information in JSON format with exactly these keys: name (string), bioLink (string starting with BIO_LINK:), portionSize (string), macros (object: protein, carbs, fats as numbers), details (object with energy, fatDetail, carbDetail, proteinDetail, vitamins, minerals as strings [format: Name (short benefit), Name (short benefit)]), coachNote (string). Respond ONLY with JSON.",
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              bioLink: { type: Type.STRING },
              portionSize: { type: Type.STRING },
              macros: {
                type: Type.OBJECT,
                properties: {
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER },
                },
                required: ["protein", "carbs", "fats"]
              },
              details: {
                type: Type.OBJECT,
                properties: {
                  energy: { type: Type.STRING },
                  fatDetail: { type: Type.STRING },
                  carbDetail: { type: Type.STRING },
                  proteinDetail: { type: Type.STRING },
                  vitamins: { type: Type.STRING },
                  minerals: { type: Type.STRING },
                },
                required: ["energy"]
              },
              coachNote: { type: Type.STRING },
            },
            required: ["name", "bioLink", "portionSize", "macros", "details", "coachNote"]
          }
        },
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Scan Error:", error);
      res.status(500).json({ error: "SCAN_ANALYSIS_FAILED" });
    }
  });

  // Helper for safe Image generation
  async function safeGenerateImage(params: any, retryConfig = { maxRetries: 3, baseDelay: 3000 }) {
    const models = ["gemini-2.0-flash-exp", "gemini-3.1-flash-image-preview", "gemini-2.5-flash-image"];
    let lastError;

    for (const model of models) {
      for (let attempt = 0; attempt < retryConfig.maxRetries; attempt++) {
        try {
          console.log(`Attempting image generation with model: ${model} (Attempt ${attempt + 1}/${retryConfig.maxRetries})`);
          const response = await getAI().models.generateContent({
            ...params,
            model,
          });
          
          if (!response || !response.candidates?.[0]?.content?.parts) {
             throw new Error("EMPTY_RESPONSE");
          }
          
          return response;
        } catch (err: any) {
          lastError = err;
          const msg = (err?.message || "").toLowerCase();
          const isTransient = msg.includes("503") || msg.includes("504") || msg.includes("500") || msg.includes("unavailable") || msg.includes("high demand") || msg.includes("429") || msg.includes("resource_exhausted") || msg.includes("quota");

          if (isTransient && attempt >= 1) {
            console.warn(`Image model ${model} overloaded or throttled. Switching to next image model.`);
            break;
          }

          if (isTransient) {
            const jitter = Math.random() * 1000;
            const delay = (retryConfig.baseDelay * Math.pow(2, attempt)) + jitter;
            console.warn(`Image model ${model} transient error: ${msg}. Retrying in ${Math.round(delay)}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          break; // Move to next model for non-transient errors or hard fails
        }
      }
    }
    throw lastError;
  }

  app.post("/api/ai/generate-image", async (req, res) => {
    try {
      const { prompt } = req.body;
      const response = await safeGenerateImage({
        contents: {
          parts: [
            {
              text: `A high-quality, professional food photography of ${prompt}. Visually appealing, top-down view, studio lighting, photorealistic, clean background.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        },
      });

      let imageUrl = "";
      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageUrl) throw new Error("NO_IMAGE_DATA");
      res.json({ imageUrl });
    } catch (error) {
      console.error("Image Generation Error:", error);
      res.status(500).json({ error: "IMAGE_GENERATION_FAILED" });
    }
  });

  app.post("/api/ai/insights", async (req, res) => {
    try {
      const { profile } = req.body;
      const currentMacros = (profile.mealLogs || []).reduce((acc: any, log: any) => ({
        protein: acc.protein + (log.protein || 0),
        carbs: acc.carbs + (log.carbs || 0),
        fats: acc.fats + (log.fats || 0),
        kcal: acc.kcal + (log.kcal || 0)
      }), { protein: 0, carbs: 0, fats: 0, kcal: 0 });

      const recentLogs = (profile.dailyLogs || []).slice(-7);
      const perf = profile.performance || { steps: 0, caloriesBurned: 0, streak: 0 };
      
      const prompt = `System: High-Performance Bio-Optimization Intelligence.
        Data Profile:
        - Goal: ${profile.goal}
        - Conditions/Restrictions: ${profile.conditions?.join(", ") || "None"}
        - Daily Bio Targets: KCAL:${profile.dailyGoals.kcal}, P:${profile.dailyGoals.protein}g, C:${profile.dailyGoals.carbs}g, F:${profile.dailyGoals.fats}g
        - Today's Progress: KCAL:${currentMacros.kcal}, P:${currentMacros.protein}g, C:${currentMacros.protein}g, F:${currentMacros.fats}g
        - Activity: ${perf.steps} steps, ${perf.caloriesBurned} kcal burned.
        - Historical Compliance (last 7 days): ${JSON.stringify(recentLogs)}

        Task: Generate 3 actionable "Tactical Adjustments" for the user. 
        Format: Return ONLY a JSON array of objects:
        [{ "type": "NUTRITION" | "TRAINING" | "RECOVERY", "title": "short title", "description": "concise bio-tactical advice", "impact": "HIGH" | "MEDIUM" | "LOW" }]
        Keep it in your technical, tactical style.`;

      const response = await safeGenerateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
        },
      });
      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Insights Error:", error);
      res.status(500).json({ error: "INSIGHTS_GENERATION_FAILED" });
    }
  });

  // Vite preview / product handling
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
