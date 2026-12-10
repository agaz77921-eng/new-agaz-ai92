/**
 * Easy Nutrition Guide & Layperson Parser
 * Translates complex nutritional data into clear, simple English for everyone.
 */

export interface ParsedNutrient {
  name: string;
  amount: string;
  dv: string;
  simpleRole: string;
  raw: string;
}

const EASY_NUTRIENT_DICTIONARY: Record<string, { simpleName: string; easyRole: string }> = {
  // Vitamins
  "vitamin a": { simpleName: "Vitamin A", easyRole: "Protects your vision, skin & immune defense" },
  "retinol": { simpleName: "Vitamin A (Retinol)", easyRole: "Keeps eyes sharp and skin healthy" },
  "beta-carotene": { simpleName: "Beta-Carotene (Vitamin A)", easyRole: "Plant antioxidant that turns into Vitamin A for clear eyes" },
  "vitamin b1": { simpleName: "Vitamin B1 (Thiamine)", easyRole: "Turns the food you eat into daily energy" },
  "thiamine": { simpleName: "Vitamin B1 (Thiamine)", easyRole: "Turns carbohydrates into fuel for brain & muscles" },
  "vitamin b2": { simpleName: "Vitamin B2 (Riboflavin)", easyRole: "Powers cell energy, keeps eyes & skin healthy" },
  "riboflavin": { simpleName: "Vitamin B2 (Riboflavin)", easyRole: "Helps cells make energy and protects skin" },
  "vitamin b3": { simpleName: "Vitamin B3 (Niacin)", easyRole: "Keeps heart, brain & digestion running smoothly" },
  "niacin": { simpleName: "Vitamin B3 (Niacin)", easyRole: "Helps convert food to energy & supports skin" },
  "vitamin b5": { simpleName: "Vitamin B5 (Pantothenic Acid)", easyRole: "Helps break down fats & supports hormone production" },
  "pantothenic acid": { simpleName: "Vitamin B5", easyRole: "Breaks down food fats and makes energy" },
  "vitamin b6": { simpleName: "Vitamin B6 (Pyridoxine)", easyRole: "Boosts mood, supports brain health & helps process protein" },
  "pyridoxine": { simpleName: "Vitamin B6", easyRole: "Keeps brain chemicals balanced and helps build muscles" },
  "vitamin b9": { simpleName: "Vitamin B9 (Folate)", easyRole: "Helps build healthy new cells, DNA & red blood cells" },
  "folate": { simpleName: "Folate (Vitamin B9)", easyRole: "Essential for cell growth, energy & healthy blood" },
  "folic acid": { simpleName: "Folic Acid", easyRole: "Helps your body create new cells and stay energized" },
  "vitamin b12": { simpleName: "Vitamin B12", easyRole: "Fights tiredness, keeps nerves healthy & makes blood cells" },
  "cobalamin": { simpleName: "Vitamin B12", easyRole: "Prevents nerve damage & keeps energy levels high" },
  "vitamin c": { simpleName: "Vitamin C", easyRole: "Boosts immune system, heals wounds & makes skin glow" },
  "ascorbic acid": { simpleName: "Vitamin C", easyRole: "Protects cells from damage & fights off colds" },
  "vitamin d": { simpleName: "Vitamin D", easyRole: "Helps body absorb calcium for strong bones & teeth" },
  "vitamin e": { simpleName: "Vitamin E", easyRole: "Protects your cells from daily wear & tear" },
  "tocopherol": { simpleName: "Vitamin E", easyRole: "Strong antioxidant that keeps skin and cells healthy" },
  "vitamin k": { simpleName: "Vitamin K", easyRole: "Helps blood heal cuts & keeps bones strong" },
  "choline": { simpleName: "Choline", easyRole: "Sharpens memory, brain focus & liver health" },

  // Minerals
  "iron": { simpleName: "Iron", easyRole: "Carries oxygen in blood so you don't feel tired or weak" },
  "potassium": { simpleName: "Potassium", easyRole: "Prevents muscle cramps, balances fluid & controls blood pressure" },
  "magnesium": { simpleName: "Magnesium", easyRole: "Relaxes tight muscles, reduces stress & improves sleep" },
  "calcium": { simpleName: "Calcium", easyRole: "Builds strong bones, teeth & helps muscles contract" },
  "zinc": { simpleName: "Zinc", easyRole: "Fights off viruses, heals wounds faster & boosts immunity" },
  "selenium": { simpleName: "Selenium", easyRole: "Powerful antioxidant that protects your thyroid & cells" },
  "phosphorus": { simpleName: "Phosphorus", easyRole: "Works with calcium for strong bones & stores cellular energy" },
  "sodium": { simpleName: "Sodium", easyRole: "Maintains healthy body water balance & nerve signals" },
  "copper": { simpleName: "Copper", easyRole: "Helps make red blood cells and keeps blood vessels healthy" },
  "manganese": { simpleName: "Manganese", easyRole: "Protects cells from stress & keeps joints healthy" },
  "iodine": { simpleName: "Iodine", easyRole: "Keeps your thyroid gland regulating body metabolism" },
  "chromium": { simpleName: "Chromium", easyRole: "Helps balance blood sugar levels and energy" }
};

/**
 * Parses any vitamin or mineral text into an easy-to-understand structure.
 */
export function parseNutrientText(rawInput: string): ParsedNutrient {
  if (!rawInput) {
    return { name: "Nutrient", amount: "", dv: "", simpleRole: "Provides vital health benefits", raw: "" };
  }

  const str = rawInput.trim();

  // Try extracting Name, Amount (% DV), and optional description
  // e.g. "Folate (Vitamin B9): 181 mcg (45% DV - DNA synthesis)"
  // e.g. "Iron: 3.3 mg (18% DV)"
  // e.g. "Potassium 369mg (fluid management)"
  
  let name = "";
  let amount = "";
  let dv = "";
  let customDesc = "";

  const colonSplit = str.split(":");
  if (colonSplit.length > 1) {
    name = colonSplit[0].trim();
    const rest = colonSplit.slice(1).join(":").trim();
    
    // Look for % DV or parenthetical amount
    const matchDv = rest.match(/([0-9.]+\s*(?:mg|mcg|g|IU)?)(?:\s*\(([^)]+)\))?/i);
    if (matchDv) {
      amount = matchDv[1] ? matchDv[1].trim() : "";
      const insideParen = matchDv[2] || "";
      
      if (insideParen.toLowerCase().includes("% dv") || insideParen.toLowerCase().includes("dv")) {
        dv = insideParen.split("-")[0].trim();
        if (insideParen.includes("-")) {
          customDesc = insideParen.split("-").slice(1).join("-").trim();
        }
      } else {
        customDesc = insideParen;
      }
    } else {
      amount = rest;
    }
  } else {
    // No colon, try regex
    const regex = /^([A-Za-z0-9\s/()\-]+?)\s+([0-9.]+\s*(?:mg|mcg|g|IU)?)(?:\s*\(([^)]+)\))?/i;
    const match = str.match(regex);
    if (match) {
      name = match[1].trim();
      amount = match[2].trim();
      if (match[3]) {
        if (match[3].toLowerCase().includes("dv")) {
          dv = match[3];
        } else {
          customDesc = match[3];
        }
      }
    } else {
      name = str;
    }
  }

  if (!name) name = str;

  // Find layperson explanation
  const lowerName = name.toLowerCase();
  let foundRole = "";

  for (const [key, val] of Object.entries(EASY_NUTRIENT_DICTIONARY)) {
    if (lowerName.includes(key)) {
      foundRole = val.easyRole;
      if (!name.includes("(") && val.simpleName !== name) {
        // preserve or enhance name if helpful
      }
      break;
    }
  }

  // Fallback role clean up if no exact key match
  if (!foundRole) {
    if (customDesc && customDesc.length > 5) {
      foundRole = customDesc;
    } else {
      foundRole = "Essential nutrient for daily health & vitality";
    }
  }

  return {
    name,
    amount: amount || "",
    dv: dv || "",
    simpleRole: foundRole,
    raw: str
  };
}

/**
 * Easy Macro Guides for complete beginners
 */
export const MACRO_EASY_GUIDE = [
  {
    title: "Protein",
    simpleNick: "The Muscle & Repair Builder",
    easyWhatItDoes: "Builds and repairs muscle tissue, skin, hair, and antibodies.",
    simpleTip: "Great after exercise or long days to rebuild your body.",
    bg: "bg-emerald-50 border-emerald-200 text-emerald-900",
    badgeBg: "bg-emerald-500 text-white"
  },
  {
    title: "Carbohydrate",
    simpleNick: "Your Body's Main Fuel",
    easyWhatItDoes: "Powers your brain, daily activity, and keeps energy levels high.",
    simpleTip: "Complex carbs (like brown rice & oats) give steady, long-lasting energy.",
    bg: "bg-blue-50 border-blue-200 text-blue-900",
    badgeBg: "bg-blue-500 text-white"
  },
  {
    title: "Healthy Fats",
    simpleNick: "Brain & Hormone Support",
    easyWhatItDoes: "Protects organs, keeps skin healthy, and absorbs vitamins A, D, E, K.",
    simpleTip: "Unsaturated fats (like olive oil, nuts & avocado) protect your heart.",
    bg: "bg-amber-50 border-amber-200 text-amber-900",
    badgeBg: "bg-amber-500 text-white"
  },
  {
    title: "Calories (Energy)",
    simpleNick: "Total Energy Units",
    easyWhatItDoes: "The fuel measure your body burns every second just to stay alive and move.",
    simpleTip: "Think of calories like gas in a car — you need enough to go the distance!",
    bg: "bg-purple-50 border-purple-200 text-purple-900",
    badgeBg: "bg-purple-500 text-white"
  }
];
