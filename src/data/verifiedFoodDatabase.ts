export interface MicroProfile {
  // Vitamins (mcg or mg)
  vitA_mcg?: number;     // Vitamin A (mcg)
  vitC_mg?: number;      // Vitamin C (mg)
  vitD_mcg?: number;     // Vitamin D (mcg)
  vitE_mg?: number;      // Vitamin E (mg)
  vitK_mcg?: number;     // Vitamin K (mcg)
  vitB1_mg?: number;     // Thiamine B1 (mg)
  vitB2_mg?: number;     // Riboflavin B2 (mg)
  vitB3_mg?: number;     // Niacin B3 (mg)
  vitB5_mg?: number;     // Pantothenic Acid B5 (mg)
  vitB6_mg?: number;     // Vitamin B6 (mg)
  vitB7_mcg?: number;    // Biotin B7 (mcg)
  vitB9_mcg?: number;    // Folate B9 (mcg)
  vitB12_mcg?: number;   // Vitamin B12 (mcg)

  // Minerals (mg or mcg)
  calcium_mg?: number;   // Calcium (mg)
  iron_mg?: number;      // Iron (mg)
  magnesium_mg?: number; // Magnesium (mg)
  phosphorus_mg?: number;// Phosphorus (mg)
  potassium_mg?: number; // Potassium (mg)
  sodium_mg?: number;    // Sodium (mg)
  zinc_mg?: number;      // Zinc (mg)
  copper_mg?: number;    // Copper (mg)
  manganese_mg?: number; // Manganese (mg)
  selenium_mcg?: number; // Selenium (mcg)

  // Other components
  fiber_g?: number;
  sugar_g?: number;
  satFat_g?: number;
  cholesterol_mg?: number;
}

export interface VerifiedFoodItem {
  id: string;
  canonicalName: string;
  aliases: string[];
  category: 'protein' | 'dairy' | 'grains' | 'legumes' | 'meat' | 'nuts_seeds' | 'prepared' | 'beverages';
  source: string; // e.g. "IFCT Database (Indian Food Composition Tables)", "USDA FoodData Central"
  isVerified: boolean;
  hasDryCookedOption?: boolean;
  description?: string;
  coachNote?: string;
  
  // Standard 100g values
  per100g: {
    kcal: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber?: number;
  };

  dryPer100g?: {
    kcal: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber?: number;
  };

  cookedPer100g?: {
    kcal: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber?: number;
  };

  pieceWeightGrams?: number;
  pieceName?: string;
  allowedUnits?: string[]; // e.g. ["g", "piece", "plate"] or ["g", "cup", "tbsp"]

  // Complete per-100g micronutrient profiles
  microProfile: MicroProfile;
  dryMicroProfile?: MicroProfile;
  cookedMicroProfile?: MicroProfile;
}

export const VERIFIED_FOOD_DATABASE: VerifiedFoodItem[] = [
  {
    id: "ifct-lobia",
    canonicalName: "Lobia / Black-Eyed Peas",
    aliases: ["lobia", "black eyed peas", "black-eyed peas", "lobiya", "loobia", "lubia", "cowpeas", "white lobia", "boild lobia", "boiled lobia"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 116, protein: 7.7, carbs: 21.0, fats: 0.5, fiber: 3.8 },
    dryPer100g: { kcal: 336, protein: 23.5, carbs: 60.0, fats: 1.3, fiber: 11.0 },
    cookedPer100g: { kcal: 116, protein: 7.7, carbs: 21.0, fats: 0.5, fiber: 3.8 },
    microProfile: {
      vitA_mcg: 15, vitC_mg: 0.4, vitD_mcg: 0, vitE_mg: 0.3, vitK_mcg: 1.7,
      vitB1_mg: 0.43, vitB2_mg: 0.06, vitB3_mg: 0.5, vitB5_mg: 0.4, vitB6_mg: 0.1,
      vitB7_mcg: 0.8, vitB9_mcg: 208, vitB12_mcg: 0,
      calcium_mg: 24, iron_mg: 2.5, magnesium_mg: 53, phosphorus_mg: 156,
      potassium_mg: 278, sodium_mg: 4, zinc_mg: 1.3, copper_mg: 0.2,
      manganese_mg: 0.5, selenium_mcg: 2.5, fiber_g: 3.8, sugar_g: 3.3, satFat_g: 0.1, cholesterol_mg: 0
    },
    dryMicroProfile: {
      vitA_mcg: 45, vitC_mg: 1.2, vitD_mcg: 0, vitE_mg: 0.9, vitK_mcg: 5.0,
      vitB1_mg: 0.85, vitB2_mg: 0.18, vitB3_mg: 2.1, vitB5_mg: 1.4, vitB6_mg: 0.35,
      vitB7_mcg: 2.4, vitB9_mcg: 633, vitB12_mcg: 0,
      calcium_mg: 70, iron_mg: 8.2, magnesium_mg: 184, phosphorus_mg: 424,
      potassium_mg: 1112, sodium_mg: 16, zinc_mg: 3.8, copper_mg: 0.8,
      manganese_mg: 1.5, selenium_mcg: 8.2, fiber_g: 11.0, sugar_g: 7.0, satFat_g: 0.3, cholesterol_mg: 0
    },
    cookedMicroProfile: {
      vitA_mcg: 15, vitC_mg: 0.4, vitD_mcg: 0, vitE_mg: 0.3, vitK_mcg: 1.7,
      vitB1_mg: 0.43, vitB2_mg: 0.06, vitB3_mg: 0.5, vitB5_mg: 0.4, vitB6_mg: 0.1,
      vitB7_mcg: 0.8, vitB9_mcg: 208, vitB12_mcg: 0,
      calcium_mg: 24, iron_mg: 2.5, magnesium_mg: 53, phosphorus_mg: 156,
      potassium_mg: 278, sodium_mg: 4, zinc_mg: 1.3, copper_mg: 0.2,
      manganese_mg: 0.5, selenium_mcg: 2.5, fiber_g: 3.8, sugar_g: 3.3, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-soya-chunks",
    canonicalName: "Soya Chunks (Soya Vadi / Soya Granules)",
    aliases: ["soya chunk", "soya chunks", "soy chunks", "soya vadi", "soya granules", "soya bean chunks", "mealmaker", "soya badi"],
    category: "protein",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 345, protein: 52.0, carbs: 33.0, fats: 0.5, fiber: 13.0 },
    dryPer100g: { kcal: 345, protein: 52.0, carbs: 33.0, fats: 0.5, fiber: 13.0 },
    cookedPer100g: { kcal: 115, protein: 17.3, carbs: 11.0, fats: 0.2, fiber: 4.3 },
    microProfile: {
      vitA_mcg: 2, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0.85, vitK_mcg: 35,
      vitB1_mg: 0.4, vitB2_mg: 0.25, vitB3_mg: 2.5, vitB5_mg: 0.8, vitB6_mg: 0.5,
      vitB7_mcg: 6.0, vitB9_mcg: 305, vitB12_mcg: 0,
      calcium_mg: 350, iron_mg: 9.0, magnesium_mg: 290, phosphorus_mg: 600,
      potassium_mg: 2000, sodium_mg: 2, zinc_mg: 4.0, copper_mg: 1.1,
      manganese_mg: 2.1, selenium_mcg: 18, fiber_g: 13.0, sugar_g: 7.0, satFat_g: 0.1, cholesterol_mg: 0
    },
    dryMicroProfile: {
      vitA_mcg: 2, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0.85, vitK_mcg: 35,
      vitB1_mg: 0.4, vitB2_mg: 0.25, vitB3_mg: 2.5, vitB5_mg: 0.8, vitB6_mg: 0.5,
      vitB7_mcg: 6.0, vitB9_mcg: 305, vitB12_mcg: 0,
      calcium_mg: 350, iron_mg: 9.0, magnesium_mg: 290, phosphorus_mg: 600,
      potassium_mg: 2000, sodium_mg: 2, zinc_mg: 4.0, copper_mg: 1.1,
      manganese_mg: 2.1, selenium_mcg: 18, fiber_g: 13.0, sugar_g: 7.0, satFat_g: 0.1, cholesterol_mg: 0
    },
    cookedMicroProfile: {
      vitA_mcg: 1, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0.28, vitK_mcg: 12,
      vitB1_mg: 0.13, vitB2_mg: 0.08, vitB3_mg: 0.8, vitB5_mg: 0.26, vitB6_mg: 0.16,
      vitB7_mcg: 2.0, vitB9_mcg: 101, vitB12_mcg: 0,
      calcium_mg: 116, iron_mg: 3.0, magnesium_mg: 96, phosphorus_mg: 200,
      potassium_mg: 666, sodium_mg: 1, zinc_mg: 1.3, copper_mg: 0.36,
      manganese_mg: 0.7, selenium_mcg: 6, fiber_g: 4.3, sugar_g: 2.3, satFat_g: 0.03, cholesterol_mg: 0
    }
  },
  {
    id: "usda-chickpeas",
    canonicalName: "Chana / Chickpeas (Garbanzo Beans)",
    aliases: ["chana", "channa", "chickpeas", "chickpea", "kabuli chana", "kala chana", "cholay", "chole", "boiled chana"],
    category: "legumes",
    source: "USDA FoodData Central",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 164, protein: 8.8, carbs: 27.4, fats: 2.6, fiber: 7.6 },
    dryPer100g: { kcal: 378, protein: 20.5, carbs: 63.0, fats: 6.1, fiber: 12.2 },
    cookedPer100g: { kcal: 164, protein: 8.8, carbs: 27.4, fats: 2.6, fiber: 7.6 },
    microProfile: {
      vitA_mcg: 13, vitC_mg: 1.3, vitD_mcg: 0, vitE_mg: 0.35, vitK_mcg: 4.0,
      vitB1_mg: 0.12, vitB2_mg: 0.06, vitB3_mg: 0.5, vitB5_mg: 0.28, vitB6_mg: 0.14,
      vitB7_mcg: 1.5, vitB9_mcg: 172, vitB12_mcg: 0,
      calcium_mg: 49, iron_mg: 2.9, magnesium_mg: 48, phosphorus_mg: 168,
      potassium_mg: 291, sodium_mg: 7, zinc_mg: 1.5, copper_mg: 0.35,
      manganese_mg: 1.0, selenium_mcg: 3.7, fiber_g: 7.6, sugar_g: 4.8, satFat_g: 0.3, cholesterol_mg: 0
    },
    dryMicroProfile: {
      vitA_mcg: 27, vitC_mg: 2.5, vitD_mcg: 0, vitE_mg: 0.77, vitK_mcg: 9.0,
      vitB1_mg: 0.48, vitB2_mg: 0.21, vitB3_mg: 1.5, vitB5_mg: 0.85, vitB6_mg: 0.54,
      vitB7_mcg: 3.2, vitB9_mcg: 557, vitB12_mcg: 0,
      calcium_mg: 105, iron_mg: 6.2, magnesium_mg: 115, phosphorus_mg: 366,
      potassium_mg: 718, sodium_mg: 24, zinc_mg: 3.4, copper_mg: 0.85,
      manganese_mg: 2.2, selenium_mcg: 8.2, fiber_g: 12.2, sugar_g: 10.7, satFat_g: 0.6, cholesterol_mg: 0
    },
    cookedMicroProfile: {
      vitA_mcg: 13, vitC_mg: 1.3, vitD_mcg: 0, vitE_mg: 0.35, vitK_mcg: 4.0,
      vitB1_mg: 0.12, vitB2_mg: 0.06, vitB3_mg: 0.5, vitB5_mg: 0.28, vitB6_mg: 0.14,
      vitB7_mcg: 1.5, vitB9_mcg: 172, vitB12_mcg: 0,
      calcium_mg: 49, iron_mg: 2.9, magnesium_mg: 48, phosphorus_mg: 168,
      potassium_mg: 291, sodium_mg: 7, zinc_mg: 1.5, copper_mg: 0.35,
      manganese_mg: 1.0, selenium_mcg: 3.7, fiber_g: 7.6, sugar_g: 4.8, satFat_g: 0.3, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-dahi",
    canonicalName: "Dahi / Plain Curd (Whole Milk Yogurt)",
    aliases: ["dahi", "curd", "yogurt", "plain yogurt", "curds", "home dahi", "dhai"],
    category: "dairy",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "tbsp"],
    per100g: { kcal: 60, protein: 3.5, carbs: 4.7, fats: 3.3, fiber: 0 },
    microProfile: {
      vitA_mcg: 27, vitC_mg: 0.5, vitD_mcg: 0.1, vitE_mg: 0.03, vitK_mcg: 0.2,
      vitB1_mg: 0.04, vitB2_mg: 0.14, vitB3_mg: 0.1, vitB5_mg: 0.39, vitB6_mg: 0.05,
      vitB7_mcg: 1.2, vitB9_mcg: 7, vitB12_mcg: 0.4,
      calcium_mg: 120, iron_mg: 0.05, magnesium_mg: 12, phosphorus_mg: 95,
      potassium_mg: 155, sodium_mg: 46, zinc_mg: 0.6, copper_mg: 0.01,
      manganese_mg: 0.01, selenium_mcg: 3.3, fiber_g: 0, sugar_g: 4.7, satFat_g: 2.1, cholesterol_mg: 13
    }
  },
  {
    id: "ifct-dahi-lowfat",
    canonicalName: "Low Fat Dahi / Toned Milk Curd",
    aliases: ["low fat dahi", "low fat curd", "toned dahi", "skimmed curd", "low fat yogurt"],
    category: "dairy",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "tbsp"],
    per100g: { kcal: 45, protein: 4.5, carbs: 5.0, fats: 1.5, fiber: 0 },
    microProfile: {
      vitA_mcg: 10, vitC_mg: 0.6, vitD_mcg: 0.1, vitE_mg: 0.01, vitK_mcg: 0.1,
      vitB1_mg: 0.04, vitB2_mg: 0.18, vitB3_mg: 0.12, vitB5_mg: 0.4, vitB6_mg: 0.05,
      vitB7_mcg: 1.4, vitB9_mcg: 8, vitB12_mcg: 0.4,
      calcium_mg: 150, iron_mg: 0.05, magnesium_mg: 14, phosphorus_mg: 105,
      potassium_mg: 170, sodium_mg: 52, zinc_mg: 0.7, copper_mg: 0.01,
      manganese_mg: 0.01, selenium_mcg: 3.8, fiber_g: 0, sugar_g: 5.0, satFat_g: 0.9, cholesterol_mg: 5
    }
  },
  {
    id: "ifct-paneer",
    canonicalName: "Paneer (Indian Cottage Cheese)",
    aliases: ["paneer", "cottage cheese", "panir", "fresh paneer"],
    category: "dairy",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "piece", "cup"],
    pieceWeightGrams: 30,
    pieceName: "cube",
    per100g: { kcal: 265, protein: 18.0, carbs: 1.2, fats: 20.8, fiber: 0 },
    microProfile: {
      vitA_mcg: 210, vitC_mg: 0, vitD_mcg: 0.5, vitE_mg: 0.2, vitK_mcg: 1.5,
      vitB1_mg: 0.03, vitB2_mg: 0.25, vitB3_mg: 0.1, vitB5_mg: 0.3, vitB6_mg: 0.08,
      vitB7_mcg: 2.0, vitB9_mcg: 18, vitB12_mcg: 0.8,
      calcium_mg: 480, iron_mg: 0.2, magnesium_mg: 20, phosphorus_mg: 320,
      potassium_mg: 120, sodium_mg: 18, zinc_mg: 2.7, copper_mg: 0.05,
      manganese_mg: 0.02, selenium_mcg: 12, fiber_g: 0, sugar_g: 1.2, satFat_g: 13.0, cholesterol_mg: 60
    }
  },
  {
    id: "ifct-lassi",
    canonicalName: "Lassi (Sweet / Salted Yogurt Drink)",
    aliases: ["lassi", "sweet lassi", "salted lassi", "meethi lassi", "namkeen lassi"],
    category: "beverages",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "tbsp"],
    per100g: { kcal: 75, protein: 2.8, carbs: 9.5, fats: 2.8, fiber: 0 },
    microProfile: {
      vitA_mcg: 20, vitC_mg: 0.3, vitD_mcg: 0.08, vitE_mg: 0.02, vitK_mcg: 0.1,
      vitB1_mg: 0.03, vitB2_mg: 0.12, vitB3_mg: 0.08, vitB5_mg: 0.3, vitB6_mg: 0.04,
      vitB7_mcg: 1.0, vitB9_mcg: 5, vitB12_mcg: 0.3,
      calcium_mg: 100, iron_mg: 0.04, magnesium_mg: 10, phosphorus_mg: 80,
      potassium_mg: 140, sodium_mg: 80, zinc_mg: 0.5, copper_mg: 0.01,
      manganese_mg: 0.01, selenium_mcg: 2.5, fiber_g: 0, sugar_g: 9.0, satFat_g: 1.8, cholesterol_mg: 10
    }
  },
  {
    id: "ifct-sattu",
    canonicalName: "Sattu (Roasted Chana Flour)",
    aliases: ["sattu", "chana sattu", "roasted gram flour", "sattu flour", "sattu drink powder"],
    category: "grains",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "tbsp", "cup"],
    per100g: { kcal: 380, protein: 20.6, carbs: 64.0, fats: 5.2, fiber: 10.0 },
    microProfile: {
      vitA_mcg: 10, vitC_mg: 1.5, vitD_mcg: 0, vitE_mg: 0.4, vitK_mcg: 8.0,
      vitB1_mg: 0.45, vitB2_mg: 0.15, vitB3_mg: 2.1, vitB5_mg: 0.9, vitB6_mg: 0.4,
      vitB7_mcg: 3.0, vitB9_mcg: 180, vitB12_mcg: 0,
      calcium_mg: 85, iron_mg: 6.8, magnesium_mg: 140, phosphorus_mg: 310,
      potassium_mg: 820, sodium_mg: 12, zinc_mg: 2.8, copper_mg: 0.6,
      manganese_mg: 1.2, selenium_mcg: 10, fiber_g: 10.0, sugar_g: 2.5, satFat_g: 0.8, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-toor-dal",
    canonicalName: "Toor Dal / Arhar Dal (Pigeon Peas)",
    aliases: ["toor dal", "arhar dal", "tuvar dal", "pigeon peas", "yellow dal", "arhar daal", "toor daal"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 116, protein: 7.6, carbs: 21.0, fats: 0.6, fiber: 5.2 },
    dryPer100g: { kcal: 335, protein: 22.0, carbs: 62.0, fats: 1.7, fiber: 15.0 },
    cookedPer100g: { kcal: 116, protein: 7.6, carbs: 21.0, fats: 0.6, fiber: 5.2 },
    microProfile: {
      vitA_mcg: 14, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0.2, vitK_mcg: 2.5,
      vitB1_mg: 0.4, vitB2_mg: 0.08, vitB3_mg: 0.7, vitB5_mg: 0.35, vitB6_mg: 0.12,
      vitB7_mcg: 1.2, vitB9_mcg: 180, vitB12_mcg: 0,
      calcium_mg: 42, iron_mg: 5.2, magnesium_mg: 125, phosphorus_mg: 180,
      potassium_mg: 1100, sodium_mg: 5, zinc_mg: 1.2, copper_mg: 0.3,
      manganese_mg: 0.6, selenium_mcg: 3.5, fiber_g: 5.2, sugar_g: 2.1, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-moong-dal",
    canonicalName: "Moong Dal (Mung Bean Lentils)",
    aliases: ["moong dal", "mung dal", "yellow moong dal", "green moong", "split moong", "moong daal"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 118, protein: 8.1, carbs: 21.5, fats: 0.4, fiber: 5.4 },
    dryPer100g: { kcal: 347, protein: 24.0, carbs: 63.0, fats: 1.2, fiber: 16.0 },
    cookedPer100g: { kcal: 118, protein: 8.1, carbs: 21.5, fats: 0.4, fiber: 5.4 },
    microProfile: {
      vitA_mcg: 12, vitC_mg: 1.0, vitD_mcg: 0, vitE_mg: 0.15, vitK_mcg: 2.7,
      vitB1_mg: 0.38, vitB2_mg: 0.07, vitB3_mg: 0.6, vitB5_mg: 0.3, vitB6_mg: 0.1,
      vitB7_mcg: 1.1, vitB9_mcg: 159, vitB12_mcg: 0,
      calcium_mg: 38, iron_mg: 4.4, magnesium_mg: 120, phosphorus_mg: 175,
      potassium_mg: 840, sodium_mg: 4, zinc_mg: 1.1, copper_mg: 0.28,
      manganese_mg: 0.55, selenium_mcg: 3.1, fiber_g: 5.4, sugar_g: 2.0, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-chana-dal",
    canonicalName: "Chana Dal (Split Bengal Gram)",
    aliases: ["chana dal", "chana daal", "bengal gram", "split chickpea"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 130, protein: 7.4, carbs: 21.4, fats: 2.0, fiber: 6.0 },
    dryPer100g: { kcal: 364, protein: 20.8, carbs: 60.0, fats: 5.6, fiber: 18.0 },
    cookedPer100g: { kcal: 130, protein: 7.4, carbs: 21.4, fats: 2.0, fiber: 6.0 },
    microProfile: {
      vitA_mcg: 11, vitC_mg: 0.8, vitD_mcg: 0, vitE_mg: 0.3, vitK_mcg: 3.5,
      vitB1_mg: 0.35, vitB2_mg: 0.08, vitB3_mg: 0.8, vitB5_mg: 0.3, vitB6_mg: 0.15,
      vitB7_mcg: 1.3, vitB9_mcg: 165, vitB12_mcg: 0,
      calcium_mg: 56, iron_mg: 4.8, magnesium_mg: 110, phosphorus_mg: 190,
      potassium_mg: 780, sodium_mg: 6, zinc_mg: 1.4, copper_mg: 0.32,
      manganese_mg: 0.8, selenium_mcg: 4.0, fiber_g: 6.0, sugar_g: 3.0, satFat_g: 0.2, cholesterol_mg: 0
    },
    dryMicroProfile: {
      vitA_mcg: 28, vitC_mg: 2.0, vitD_mcg: 0, vitE_mg: 0.8, vitK_mcg: 9.5,
      vitB1_mg: 0.95, vitB2_mg: 0.22, vitB3_mg: 2.2, vitB5_mg: 0.85, vitB6_mg: 0.42,
      vitB7_mcg: 3.5, vitB9_mcg: 450, vitB12_mcg: 0,
      calcium_mg: 152, iron_mg: 13.0, magnesium_mg: 300, phosphorus_mg: 518,
      potassium_mg: 2125, sodium_mg: 16, zinc_mg: 3.8, copper_mg: 0.88,
      manganese_mg: 2.2, selenium_mcg: 11.0, fiber_g: 18.0, sugar_g: 8.2, satFat_g: 0.5, cholesterol_mg: 0
    },
    cookedMicroProfile: {
      vitA_mcg: 11, vitC_mg: 0.8, vitD_mcg: 0, vitE_mg: 0.3, vitK_mcg: 3.5,
      vitB1_mg: 0.35, vitB2_mg: 0.08, vitB3_mg: 0.8, vitB5_mg: 0.3, vitB6_mg: 0.15,
      vitB7_mcg: 1.3, vitB9_mcg: 165, vitB12_mcg: 0,
      calcium_mg: 56, iron_mg: 4.8, magnesium_mg: 110, phosphorus_mg: 190,
      potassium_mg: 780, sodium_mg: 6, zinc_mg: 1.4, copper_mg: 0.32,
      manganese_mg: 0.8, selenium_mcg: 4.0, fiber_g: 6.0, sugar_g: 3.0, satFat_g: 0.2, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-masoor-dal",
    canonicalName: "Masoor Dal (Red Lentils)",
    aliases: ["masoor dal", "masoor daal", "red lentil", "red lentils", "orange lentils"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 116, protein: 9.0, carbs: 20.0, fats: 0.4, fiber: 3.8 },
    dryPer100g: { kcal: 352, protein: 24.6, carbs: 63.0, fats: 1.1, fiber: 10.8 },
    cookedPer100g: { kcal: 116, protein: 9.0, carbs: 20.0, fats: 0.4, fiber: 3.8 },
    microProfile: {
      vitA_mcg: 8, vitC_mg: 1.5, vitD_mcg: 0, vitE_mg: 0.11, vitK_mcg: 1.7,
      vitB1_mg: 0.33, vitB2_mg: 0.06, vitB3_mg: 0.6, vitB5_mg: 0.28, vitB6_mg: 0.18,
      vitB7_mcg: 1.0, vitB9_mcg: 181, vitB12_mcg: 0,
      calcium_mg: 19, iron_mg: 3.3, magnesium_mg: 36, phosphorus_mg: 180,
      potassium_mg: 369, sodium_mg: 2, zinc_mg: 1.3, copper_mg: 0.25,
      manganese_mg: 0.49, selenium_mcg: 2.8, fiber_g: 3.8, sugar_g: 1.8, satFat_g: 0.07, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-mash-dal",
    canonicalName: "Mash Dal / Urad Dal (Black Gram)",
    aliases: ["mash dal", "mash daal", "urad dal", "urad daal", "black gram", "maash dal"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 116, protein: 8.5, carbs: 20.2, fats: 0.5, fiber: 4.0 },
    dryPer100g: { kcal: 341, protein: 25.2, carbs: 59.0, fats: 1.4, fiber: 12.0 },
    cookedPer100g: { kcal: 116, protein: 8.5, carbs: 20.2, fats: 0.5, fiber: 4.0 },
    microProfile: {
      vitA_mcg: 12, vitC_mg: 0.5, vitD_mcg: 0, vitE_mg: 0.2, vitK_mcg: 2.0,
      vitB1_mg: 0.27, vitB2_mg: 0.08, vitB3_mg: 0.7, vitB5_mg: 0.3, vitB6_mg: 0.12,
      vitB7_mcg: 1.0, vitB9_mcg: 140, vitB12_mcg: 0,
      calcium_mg: 130, iron_mg: 3.8, magnesium_mg: 90, phosphorus_mg: 210,
      potassium_mg: 750, sodium_mg: 8, zinc_mg: 1.2, copper_mg: 0.3,
      manganese_mg: 0.6, selenium_mcg: 3.0, fiber_g: 4.0, sugar_g: 2.0, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-rajma",
    canonicalName: "Rajma (Red Kidney Beans)",
    aliases: ["rajma", "kidney beans", "red kidney beans", "loobia", "lubia", "lobiya"],
    category: "legumes",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 127, protein: 8.7, carbs: 22.8, fats: 0.5, fiber: 6.4 },
    dryPer100g: { kcal: 333, protein: 24.0, carbs: 60.0, fats: 0.8, fiber: 25.0 },
    cookedPer100g: { kcal: 127, protein: 8.7, carbs: 22.8, fats: 0.5, fiber: 6.4 },
    microProfile: {
      vitA_mcg: 0, vitC_mg: 1.2, vitD_mcg: 0, vitE_mg: 0.2, vitK_mcg: 8.4,
      vitB1_mg: 0.16, vitB2_mg: 0.06, vitB3_mg: 0.6, vitB5_mg: 0.2, vitB6_mg: 0.12,
      vitB7_mcg: 1.0, vitB9_mcg: 130, vitB12_mcg: 0,
      calcium_mg: 28, iron_mg: 2.94, magnesium_mg: 42, phosphorus_mg: 142,
      potassium_mg: 405, sodium_mg: 2, zinc_mg: 1.0, copper_mg: 0.2,
      manganese_mg: 0.5, selenium_mcg: 1.2, fiber_g: 6.4, sugar_g: 1.1, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-roti",
    canonicalName: "Chapati / Roti (Whole Wheat)",
    aliases: ["roti", "chapati", "fulka", "phulka", "whole wheat roti", "wheat roti", "rooti", "rotis", "chapatis"],
    category: "grains",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    pieceWeightGrams: 40,
    pieceName: "roti",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 260, protein: 7.8, carbs: 51.0, fats: 2.0, fiber: 8.0 },
    microProfile: {
      vitA_mcg: 0, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0.5, vitK_mcg: 1.2,
      vitB1_mg: 0.25, vitB2_mg: 0.08, vitB3_mg: 2.8, vitB5_mg: 0.6, vitB6_mg: 0.2,
      vitB7_mcg: 1.5, vitB9_mcg: 32, vitB12_mcg: 0,
      calcium_mg: 35, iron_mg: 2.4, magnesium_mg: 60, phosphorus_mg: 150,
      potassium_mg: 210, sodium_mg: 180, zinc_mg: 1.2, copper_mg: 0.2,
      manganese_mg: 1.1, selenium_mcg: 14, fiber_g: 8.0, sugar_g: 1.0, satFat_g: 0.4, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-naan",
    canonicalName: "Naan Bread",
    aliases: ["naan", "tandoori naan", "butter naan", "plain naan"],
    category: "grains",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    pieceWeightGrams: 80,
    pieceName: "naan",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 290, protein: 8.5, carbs: 50.0, fats: 5.5, fiber: 2.2 },
    microProfile: {
      vitA_mcg: 25, vitC_mg: 0, vitD_mcg: 0.1, vitE_mg: 0.3, vitK_mcg: 0.8,
      vitB1_mg: 0.2, vitB2_mg: 0.12, vitB3_mg: 2.2, vitB5_mg: 0.3, vitB6_mg: 0.08,
      vitB7_mcg: 1.0, vitB9_mcg: 45, vitB12_mcg: 0.1,
      calcium_mg: 60, iron_mg: 2.1, magnesium_mg: 25, phosphorus_mg: 110,
      potassium_mg: 140, sodium_mg: 420, zinc_mg: 0.8, copper_mg: 0.1,
      manganese_mg: 0.4, selenium_mcg: 18, fiber_g: 2.2, sugar_g: 2.0, satFat_g: 2.2, cholesterol_mg: 12
    }
  },
  {
    id: "ifct-paratha",
    canonicalName: "Paratha (Lachha / Plain)",
    aliases: ["paratha", "pratha", "plain paratha", "lachha paratha", "aloo paratha"],
    category: "grains",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    pieceWeightGrams: 80,
    pieceName: "paratha",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 320, protein: 6.5, carbs: 45.0, fats: 13.0, fiber: 3.0 },
    microProfile: {
      vitA_mcg: 30, vitC_mg: 0, vitD_mcg: 0.1, vitE_mg: 0.6, vitK_mcg: 1.5,
      vitB1_mg: 0.18, vitB2_mg: 0.06, vitB3_mg: 1.8, vitB5_mg: 0.4, vitB6_mg: 0.1,
      vitB7_mcg: 1.0, vitB9_mcg: 28, vitB12_mcg: 0,
      calcium_mg: 30, iron_mg: 1.8, magnesium_mg: 40, phosphorus_mg: 120,
      potassium_mg: 160, sodium_mg: 310, zinc_mg: 0.9, copper_mg: 0.15,
      manganese_mg: 0.8, selenium_mcg: 12, fiber_g: 3.0, sugar_g: 1.2, satFat_g: 5.5, cholesterol_mg: 15
    }
  },
  {
    id: "ifct-white-rice",
    canonicalName: "White Rice / Basmati Rice",
    aliases: ["rice", "white rice", "basmati rice", "boiled rice", "cooked rice", "steamed rice", "chawal"],
    category: "grains",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 130, protein: 2.7, carbs: 28.0, fats: 0.3, fiber: 0.4 },
    dryPer100g: { kcal: 355, protein: 6.8, carbs: 78.0, fats: 0.6, fiber: 1.3 },
    cookedPer100g: { kcal: 130, protein: 2.7, carbs: 28.0, fats: 0.3, fiber: 0.4 },
    microProfile: {
      vitA_mcg: 0, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0.05, vitK_mcg: 0.1,
      vitB1_mg: 0.07, vitB2_mg: 0.02, vitB3_mg: 1.5, vitB5_mg: 0.4, vitB6_mg: 0.1,
      vitB7_mcg: 0.2, vitB9_mcg: 5, vitB12_mcg: 0,
      calcium_mg: 10, iron_mg: 0.2, magnesium_mg: 12, phosphorus_mg: 43,
      potassium_mg: 35, sodium_mg: 1, zinc_mg: 0.5, copper_mg: 0.07,
      manganese_mg: 0.47, selenium_mcg: 7.5, fiber_g: 0.4, sugar_g: 0.1, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-biryani-chicken",
    canonicalName: "Chicken Biryani",
    aliases: ["biryani", "chicken biryani", "biryani rice"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 180, protein: 9.5, carbs: 22.0, fats: 6.5, fiber: 1.2 },
    microProfile: {
      vitA_mcg: 45, vitC_mg: 2.5, vitD_mcg: 0.1, vitE_mg: 0.5, vitK_mcg: 3.2,
      vitB1_mg: 0.12, vitB2_mg: 0.09, vitB3_mg: 3.5, vitB5_mg: 0.5, vitB6_mg: 0.25,
      vitB7_mcg: 1.2, vitB9_mcg: 18, vitB12_mcg: 0.3,
      calcium_mg: 25, iron_mg: 1.8, magnesium_mg: 22, phosphorus_mg: 135,
      potassium_mg: 210, sodium_mg: 380, zinc_mg: 1.2, copper_mg: 0.12,
      manganese_mg: 0.3, selenium_mcg: 11, fiber_g: 1.2, sugar_g: 1.0, satFat_g: 2.1, cholesterol_mg: 32
    }
  },
  {
    id: "ifct-pulao",
    canonicalName: "Pulao / Pilaf Rice",
    aliases: ["pulao", "pilaf", "matar pulao", "veg pulao"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 160, protein: 6.0, carbs: 24.0, fats: 4.5, fiber: 1.8 },
    microProfile: {
      vitA_mcg: 35, vitC_mg: 3.0, vitD_mcg: 0, vitE_mg: 0.4, vitK_mcg: 2.5,
      vitB1_mg: 0.1, vitB2_mg: 0.05, vitB3_mg: 1.8, vitB5_mg: 0.3, vitB6_mg: 0.15,
      vitB7_mcg: 0.8, vitB9_mcg: 15, vitB12_mcg: 0,
      calcium_mg: 20, iron_mg: 1.2, magnesium_mg: 18, phosphorus_mg: 85,
      potassium_mg: 120, sodium_mg: 290, zinc_mg: 0.8, copper_mg: 0.1,
      manganese_mg: 0.35, selenium_mcg: 6.5, fiber_g: 1.8, sugar_g: 1.2, satFat_g: 1.2, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-chicken-karahi",
    canonicalName: "Chicken Karahi / Kadai Chicken",
    aliases: ["chicken karahi", "karahi chicken", "kadai chicken", "chicken handi"],
    category: "prepared",
    source: "Pakistani Food Composition Database",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 195, protein: 16.5, carbs: 3.5, fats: 12.5, fiber: 0.8 },
    microProfile: {
      vitA_mcg: 80, vitC_mg: 6.0, vitD_mcg: 0.1, vitE_mg: 0.9, vitK_mcg: 4.5,
      vitB1_mg: 0.08, vitB2_mg: 0.15, vitB3_mg: 5.2, vitB5_mg: 0.7, vitB6_mg: 0.35,
      vitB7_mcg: 1.5, vitB9_mcg: 12, vitB12_mcg: 0.4,
      calcium_mg: 30, iron_mg: 1.5, magnesium_mg: 28, phosphorus_mg: 165,
      potassium_mg: 280, sodium_mg: 420, zinc_mg: 1.8, copper_mg: 0.15,
      manganese_mg: 0.2, selenium_mcg: 16, fiber_g: 0.8, sugar_g: 1.5, satFat_g: 3.5, cholesterol_mg: 58
    }
  },
  {
    id: "usda-chicken-breast",
    canonicalName: "Boneless Skinless Chicken Breast",
    aliases: ["chicken breast", "chicken", "chicken breast cooked", "grilled chicken", "boiled chicken"],
    category: "meat",
    source: "USDA FoodData Central",
    isVerified: true,
    hasDryCookedOption: true,
    allowedUnits: ["g", "piece", "plate"],
    pieceWeightGrams: 150,
    pieceName: "breast fillet",
    per100g: { kcal: 165, protein: 31.0, carbs: 0, fats: 3.6, fiber: 0 },
    dryPer100g: { kcal: 120, protein: 22.5, carbs: 0, fats: 2.6, fiber: 0 },
    cookedPer100g: { kcal: 165, protein: 31.0, carbs: 0, fats: 3.6, fiber: 0 },
    microProfile: {
      vitA_mcg: 6, vitC_mg: 0, vitD_mcg: 0.1, vitE_mg: 0.27, vitK_mcg: 0.3,
      vitB1_mg: 0.07, vitB2_mg: 0.12, vitB3_mg: 13.7, vitB5_mg: 1.5, vitB6_mg: 0.9,
      vitB7_mcg: 2.1, vitB9_mcg: 4, vitB12_mcg: 0.34,
      calcium_mg: 15, iron_mg: 1.0, magnesium_mg: 29, phosphorus_mg: 228,
      potassium_mg: 256, sodium_mg: 74, zinc_mg: 1.0, copper_mg: 0.05,
      manganese_mg: 0.02, selenium_mcg: 27.6, fiber_g: 0, sugar_g: 0, satFat_g: 1.0, cholesterol_mg: 85
    }
  },
  {
    id: "ifct-beef",
    canonicalName: "Beef Curry / Lean Beef",
    aliases: ["beef", "beef meat", "beef curry", "beef boti"],
    category: "meat",
    source: "Pakistani Food Composition Database",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 250, protein: 26.0, carbs: 0, fats: 15.0, fiber: 0 },
    microProfile: {
      vitA_mcg: 8, vitC_mg: 0, vitD_mcg: 0.1, vitE_mg: 0.2, vitK_mcg: 1.1,
      vitB1_mg: 0.06, vitB2_mg: 0.2, vitB3_mg: 5.5, vitB5_mg: 0.6, vitB6_mg: 0.4,
      vitB7_mcg: 2.5, vitB9_mcg: 9, vitB12_mcg: 2.6,
      calcium_mg: 18, iron_mg: 2.6, magnesium_mg: 22, phosphorus_mg: 210,
      potassium_mg: 330, sodium_mg: 360, zinc_mg: 6.3, copper_mg: 0.08,
      manganese_mg: 0.02, selenium_mcg: 26, fiber_g: 0, sugar_g: 0, satFat_g: 6.0, cholesterol_mg: 78
    }
  },
  {
    id: "ifct-mutton",
    canonicalName: "Mutton / Goat Meat (Gosht)",
    aliases: ["mutton", "goat meat", "gosht", "lamb", "mutton curry"],
    category: "meat",
    source: "Pakistani Food Composition Database",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 234, protein: 27.0, carbs: 0, fats: 13.5, fiber: 0 },
    microProfile: {
      vitA_mcg: 0, vitC_mg: 0, vitD_mcg: 0.1, vitE_mg: 0.2, vitK_mcg: 1.2,
      vitB1_mg: 0.11, vitB2_mg: 0.25, vitB3_mg: 6.1, vitB5_mg: 0.65, vitB6_mg: 0.35,
      vitB7_mcg: 2.0, vitB9_mcg: 8, vitB12_mcg: 2.3,
      calcium_mg: 16, iron_mg: 3.1, magnesium_mg: 25, phosphorus_mg: 200,
      potassium_mg: 310, sodium_mg: 85, zinc_mg: 4.5, copper_mg: 0.12,
      manganese_mg: 0.03, selenium_mcg: 22, fiber_g: 0, sugar_g: 0, satFat_g: 5.2, cholesterol_mg: 75
    }
  },
  {
    id: "ifct-nihari",
    canonicalName: "Beef / Mutton Nihari",
    aliases: ["nihari", "beef nihari", "mutton nihari"],
    category: "prepared",
    source: "Pakistani Food Composition Database",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 175, protein: 14.0, carbs: 5.0, fats: 11.0, fiber: 0.5 },
    microProfile: {
      vitA_mcg: 20, vitC_mg: 1.0, vitD_mcg: 0.08, vitE_mg: 0.4, vitK_mcg: 1.5,
      vitB1_mg: 0.05, vitB2_mg: 0.15, vitB3_mg: 3.2, vitB5_mg: 0.4, vitB6_mg: 0.2,
      vitB7_mcg: 1.2, vitB9_mcg: 10, vitB12_mcg: 1.8,
      calcium_mg: 22, iron_mg: 2.2, magnesium_mg: 18, phosphorus_mg: 140,
      potassium_mg: 220, sodium_mg: 450, zinc_mg: 2.5, copper_mg: 0.09,
      manganese_mg: 0.1, selenium_mcg: 15, fiber_g: 0.5, sugar_g: 0.5, satFat_g: 4.8, cholesterol_mg: 50
    }
  },
  {
    id: "ifct-haleem",
    canonicalName: "Haleem / Halim",
    aliases: ["haleem", "halim", "daleem"],
    category: "prepared",
    source: "Pakistani Food Composition Database",
    isVerified: true,
    allowedUnits: ["g", "plate", "cup"],
    per100g: { kcal: 145, protein: 10.5, carbs: 16.0, fats: 4.5, fiber: 3.2 },
    microProfile: {
      vitA_mcg: 15, vitC_mg: 0.8, vitD_mcg: 0.05, vitE_mg: 0.3, vitK_mcg: 2.0,
      vitB1_mg: 0.25, vitB2_mg: 0.1, vitB3_mg: 3.0, vitB5_mg: 0.4, vitB6_mg: 0.18,
      vitB7_mcg: 1.5, vitB9_mcg: 45, vitB12_mcg: 0.8,
      calcium_mg: 35, iron_mg: 3.0, magnesium_mg: 45, phosphorus_mg: 160,
      potassium_mg: 290, sodium_mg: 380, zinc_mg: 1.8, copper_mg: 0.2,
      manganese_mg: 0.4, selenium_mcg: 10, fiber_g: 3.2, sugar_g: 1.0, satFat_g: 1.8, cholesterol_mg: 25
    }
  },
  {
    id: "usda-egg-whole",
    canonicalName: "Whole Hen Egg",
    aliases: ["egg", "eggs", "whole egg", "whole hen egg", "anda", "raw egg"],
    category: "protein",
    source: "USDA FoodData Central",
    isVerified: true,
    pieceWeightGrams: 50,
    pieceName: "egg",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 143, protein: 12.6, carbs: 0.8, fats: 9.5, fiber: 0 },
    microProfile: {
      vitA_mcg: 160, vitC_mg: 0, vitD_mcg: 2.0, vitE_mg: 1.05, vitK_mcg: 0.3,
      vitB1_mg: 0.04, vitB2_mg: 0.46, vitB3_mg: 0.08, vitB5_mg: 1.4, vitB6_mg: 0.17,
      vitB7_mcg: 20.0, vitB9_mcg: 47, vitB12_mcg: 0.89,
      calcium_mg: 56, iron_mg: 1.75, magnesium_mg: 12, phosphorus_mg: 198,
      potassium_mg: 138, sodium_mg: 142, zinc_mg: 1.29, copper_mg: 0.07,
      manganese_mg: 0.03, selenium_mcg: 30.7, fiber_g: 0, sugar_g: 0.4, satFat_g: 3.1, cholesterol_mg: 372
    }
  },
  {
    id: "usda-egg-white",
    canonicalName: "Egg White",
    aliases: ["egg white", "egg whites", "anda safedi", "safedi"],
    category: "protein",
    source: "USDA FoodData Central",
    isVerified: true,
    pieceWeightGrams: 33,
    pieceName: "egg white",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 52, protein: 10.9, carbs: 0.7, fats: 0.17, fiber: 0 },
    microProfile: {
      vitA_mcg: 0, vitC_mg: 0, vitD_mcg: 0, vitE_mg: 0, vitK_mcg: 0,
      vitB1_mg: 0.004, vitB2_mg: 0.44, vitB3_mg: 0.1, vitB5_mg: 0.14, vitB6_mg: 0.005,
      vitB7_mcg: 7.0, vitB9_mcg: 4, vitB12_mcg: 0.09,
      calcium_mg: 7, iron_mg: 0.08, magnesium_mg: 11, phosphorus_mg: 15,
      potassium_mg: 163, sodium_mg: 166, zinc_mg: 0.03, copper_mg: 0.02,
      manganese_mg: 0.003, selenium_mcg: 20.0, fiber_g: 0, sugar_g: 0.7, satFat_g: 0, cholesterol_mg: 0
    }
  },
  {
    id: "usda-egg-yolk",
    canonicalName: "Egg Yolk",
    aliases: ["egg yolk", "egg yolks", "anda zardi", "zardi"],
    category: "protein",
    source: "USDA FoodData Central",
    isVerified: true,
    pieceWeightGrams: 17,
    pieceName: "yolk",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 322, protein: 15.9, carbs: 3.6, fats: 26.5, fiber: 0 },
    microProfile: {
      vitA_mcg: 381, vitC_mg: 0, vitD_mcg: 5.4, vitE_mg: 2.6, vitK_mcg: 0.7,
      vitB1_mg: 0.18, vitB2_mg: 0.53, vitB3_mg: 0.02, vitB5_mg: 3.0, vitB6_mg: 0.35,
      vitB7_mcg: 50.0, vitB9_mcg: 146, vitB12_mcg: 1.95,
      calcium_mg: 129, iron_mg: 2.7, magnesium_mg: 12, phosphorus_mg: 390,
      potassium_mg: 109, sodium_mg: 48, zinc_mg: 2.3, copper_mg: 0.08,
      manganese_mg: 0.06, selenium_mcg: 56.0, fiber_g: 0, sugar_g: 0.6, satFat_g: 9.6, cholesterol_mg: 1085
    }
  },
  {
    id: "usda-boiled-egg",
    canonicalName: "Boiled Egg (Hard Boiled)",
    aliases: ["boiled egg", "boiled eggs", "hard boiled egg", "ubla anda", "ublay anday"],
    category: "protein",
    source: "USDA FoodData Central",
    isVerified: true,
    pieceWeightGrams: 50,
    pieceName: "egg",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 155, protein: 12.6, carbs: 1.1, fats: 10.6, fiber: 0 },
    microProfile: {
      vitA_mcg: 149, vitC_mg: 0, vitD_mcg: 2.2, vitE_mg: 1.0, vitK_mcg: 0.3,
      vitB1_mg: 0.07, vitB2_mg: 0.51, vitB3_mg: 0.06, vitB5_mg: 1.4, vitB6_mg: 0.12,
      vitB7_mcg: 20.0, vitB9_mcg: 44, vitB12_mcg: 1.1,
      calcium_mg: 50, iron_mg: 1.2, magnesium_mg: 10, phosphorus_mg: 172,
      potassium_mg: 126, sodium_mg: 124, zinc_mg: 1.1, copper_mg: 0.06,
      manganese_mg: 0.03, selenium_mcg: 30.8, fiber_g: 0, sugar_g: 1.1, satFat_g: 3.3, cholesterol_mg: 373
    }
  },
  {
    id: "usda-fried-egg",
    canonicalName: "Fried Egg",
    aliases: ["fried egg", "fried eggs", "half fry egg", "half fry", "full fry egg"],
    category: "protein",
    source: "USDA FoodData Central",
    isVerified: true,
    pieceWeightGrams: 50,
    pieceName: "egg",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 196, protein: 13.6, carbs: 0.8, fats: 15.0, fiber: 0 },
    microProfile: {
      vitA_mcg: 190, vitC_mg: 0, vitD_mcg: 2.0, vitE_mg: 1.8, vitK_mcg: 2.5,
      vitB1_mg: 0.05, vitB2_mg: 0.48, vitB3_mg: 0.1, vitB5_mg: 1.3, vitB6_mg: 0.16,
      vitB7_mcg: 18.0, vitB9_mcg: 45, vitB12_mcg: 0.9,
      calcium_mg: 62, iron_mg: 1.8, magnesium_mg: 13, phosphorus_mg: 205,
      potassium_mg: 145, sodium_mg: 210, zinc_mg: 1.3, copper_mg: 0.07,
      manganese_mg: 0.03, selenium_mcg: 32.0, fiber_g: 0, sugar_g: 0.4, satFat_g: 4.5, cholesterol_mg: 401
    }
  },
  {
    id: "usda-omelette",
    canonicalName: "Omelette / Egg Omelet",
    aliases: ["omelette", "omelet", "egg omelette", "anda omelette", "omlet"],
    category: "protein",
    source: "USDA FoodData Central",
    isVerified: true,
    pieceWeightGrams: 60,
    pieceName: "omelette",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 154, protein: 10.6, carbs: 0.6, fats: 12.0, fiber: 0 },
    microProfile: {
      vitA_mcg: 175, vitC_mg: 0.5, vitD_mcg: 1.8, vitE_mg: 1.5, vitK_mcg: 2.0,
      vitB1_mg: 0.05, vitB2_mg: 0.42, vitB3_mg: 0.1, vitB5_mg: 1.2, vitB6_mg: 0.15,
      vitB7_mcg: 16.0, vitB9_mcg: 40, vitB12_mcg: 0.8,
      calcium_mg: 58, iron_mg: 1.5, magnesium_mg: 12, phosphorus_mg: 185,
      potassium_mg: 140, sodium_mg: 240, zinc_mg: 1.2, copper_mg: 0.06,
      manganese_mg: 0.03, selenium_mcg: 28.0, fiber_g: 0, sugar_g: 0.5, satFat_g: 3.8, cholesterol_mg: 330
    }
  },
  {
    id: "ifct-milk",
    canonicalName: "Whole Milk (Cow / Buffalo)",
    aliases: ["milk", "doodh", "whole milk", "cow milk", "buffalo milk"],
    category: "dairy",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "tbsp"],
    per100g: { kcal: 65, protein: 3.3, carbs: 4.8, fats: 3.6, fiber: 0 },
    microProfile: {
      vitA_mcg: 46, vitC_mg: 0, vitD_mcg: 1.2, vitE_mg: 0.07, vitK_mcg: 0.3,
      vitB1_mg: 0.04, vitB2_mg: 0.18, vitB3_mg: 0.1, vitB5_mg: 0.36, vitB6_mg: 0.04,
      vitB7_mcg: 1.5, vitB9_mcg: 5, vitB12_mcg: 0.45,
      calcium_mg: 120, iron_mg: 0.03, magnesium_mg: 11, phosphorus_mg: 95,
      potassium_mg: 150, sodium_mg: 43, zinc_mg: 0.4, copper_mg: 0.01,
      manganese_mg: 0.01, selenium_mcg: 3.7, fiber_g: 0, sugar_g: 4.8, satFat_g: 2.3, cholesterol_mg: 14
    }
  },
  {
    id: "ifct-kebab",
    canonicalName: "Chapli Kebab / Seekh Kebab",
    aliases: ["chapli kebab", "seekh kebab", "kebab", "kabab", "shami kebab", "mutton kebab", "beef kebab"],
    category: "prepared",
    source: "Pakistani Food Composition Database",
    isVerified: true,
    allowedUnits: ["piece", "g", "plate"],
    pieceWeightGrams: 60,
    pieceName: "kebab",
    per100g: { kcal: 230, protein: 19.0, carbs: 5.0, fats: 14.5, fiber: 1.0 },
    microProfile: {
      vitA_mcg: 15, vitC_mg: 1.5, vitD_mcg: 0.1, vitE_mg: 0.5, vitK_mcg: 1.8,
      vitB1_mg: 0.1, vitB2_mg: 0.18, vitB3_mg: 4.5, vitB5_mg: 0.5, vitB6_mg: 0.3,
      vitB7_mcg: 1.8, vitB9_mcg: 14, vitB12_mcg: 1.5,
      calcium_mg: 32, iron_mg: 2.4, magnesium_mg: 24, phosphorus_mg: 175,
      potassium_mg: 280, sodium_mg: 480, zinc_mg: 3.3, copper_mg: 0.1,
      manganese_mg: 0.2, selenium_mcg: 18, fiber_g: 1.0, sugar_g: 0.8, satFat_g: 5.8, cholesterol_mg: 65
    }
  },
  {
    id: "ifct-aloo",
    canonicalName: "Aloo / Potato",
    aliases: ["aloo", "alu", "potato", "boiled potato", "potatoes"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "piece", "cup"],
    pieceWeightGrams: 100,
    pieceName: "potato",
    per100g: { kcal: 87, protein: 1.9, carbs: 20.0, fats: 0.1, fiber: 1.8 },
    microProfile: {
      vitA_mcg: 1, vitC_mg: 19.7, vitD_mcg: 0, vitE_mg: 0.01, vitK_mcg: 2.0,
      vitB1_mg: 0.08, vitB2_mg: 0.03, vitB3_mg: 1.1, vitB5_mg: 0.3, vitB6_mg: 0.3,
      vitB7_mcg: 0.5, vitB9_mcg: 18, vitB12_mcg: 0,
      calcium_mg: 12, iron_mg: 0.8, magnesium_mg: 23, phosphorus_mg: 57,
      potassium_mg: 425, sodium_mg: 6, zinc_mg: 0.3, copper_mg: 0.11,
      manganese_mg: 0.15, selenium_mcg: 0.4, fiber_g: 1.8, sugar_g: 0.9, satFat_g: 0.03, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-palak",
    canonicalName: "Palak / Spinach",
    aliases: ["palak", "spinach", "palak saag", "cooked palak"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 40, protein: 2.8, carbs: 3.6, fats: 1.8, fiber: 2.2 },
    microProfile: {
      vitA_mcg: 469, vitC_mg: 28.0, vitD_mcg: 0, vitE_mg: 2.0, vitK_mcg: 483,
      vitB1_mg: 0.08, vitB2_mg: 0.19, vitB3_mg: 0.7, vitB5_mg: 0.1, vitB6_mg: 0.2,
      vitB7_mcg: 1.0, vitB9_mcg: 194, vitB12_mcg: 0,
      calcium_mg: 99, iron_mg: 2.7, magnesium_mg: 79, phosphorus_mg: 49,
      potassium_mg: 558, sodium_mg: 79, zinc_mg: 0.5, copper_mg: 0.13,
      manganese_mg: 0.9, selenium_mcg: 1.0, fiber_g: 2.2, sugar_g: 0.4, satFat_g: 0.3, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-bhindi",
    canonicalName: "Bhindi / Okra (Lady Finger)",
    aliases: ["bhindi", "bindi", "okra", "lady finger", "bhindi fry"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 50, protein: 2.0, carbs: 7.0, fats: 2.0, fiber: 3.2 },
    microProfile: {
      vitA_mcg: 36, vitC_mg: 23.0, vitD_mcg: 0, vitE_mg: 0.27, vitK_mcg: 31,
      vitB1_mg: 0.2, vitB2_mg: 0.06, vitB3_mg: 1.0, vitB5_mg: 0.25, vitB6_mg: 0.22,
      vitB7_mcg: 0.8, vitB9_mcg: 60, vitB12_mcg: 0,
      calcium_mg: 82, iron_mg: 0.62, magnesium_mg: 57, phosphorus_mg: 61,
      potassium_mg: 299, sodium_mg: 7, zinc_mg: 0.58, copper_mg: 0.11,
      manganese_mg: 0.78, selenium_mcg: 0.7, fiber_g: 3.2, sugar_g: 1.2, satFat_g: 0.3, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-kaddu",
    canonicalName: "Kaddu / Lauki (Bottle Gourd)",
    aliases: ["kaddu", "lauki", "ghiya", "bottle gourd", "kaddu curry"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "cup", "plate"],
    per100g: { kcal: 30, protein: 1.0, carbs: 4.5, fats: 0.5, fiber: 1.2 },
    microProfile: {
      vitA_mcg: 8, vitC_mg: 10.1, vitD_mcg: 0, vitE_mg: 0.1, vitK_mcg: 1.0,
      vitB1_mg: 0.03, vitB2_mg: 0.02, vitB3_mg: 0.3, vitB5_mg: 0.15, vitB6_mg: 0.04,
      vitB7_mcg: 0.4, vitB9_mcg: 15, vitB12_mcg: 0,
      calcium_mg: 26, iron_mg: 0.3, magnesium_mg: 11, phosphorus_mg: 13,
      potassium_mg: 150, sodium_mg: 2, zinc_mg: 0.7, copper_mg: 0.03,
      manganese_mg: 0.08, selenium_mcg: 0.2, fiber_g: 1.2, sugar_g: 1.8, satFat_g: 0.1, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-samosa",
    canonicalName: "Samosa (Potato Filling)",
    aliases: ["samosa", "samosas", "alu samosa"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    pieceWeightGrams: 80,
    pieceName: "samosa",
    allowedUnits: ["piece", "g", "plate"],
    per100g: { kcal: 260, protein: 4.5, carbs: 32.0, fats: 13.0, fiber: 2.1 },
    microProfile: {
      vitA_mcg: 12, vitC_mg: 4.5, vitD_mcg: 0, vitE_mg: 0.8, vitK_mcg: 3.0,
      vitB1_mg: 0.15, vitB2_mg: 0.05, vitB3_mg: 1.2, vitB5_mg: 0.25, vitB6_mg: 0.15,
      vitB7_mcg: 0.6, vitB9_mcg: 22, vitB12_mcg: 0,
      calcium_mg: 22, iron_mg: 1.2, magnesium_mg: 20, phosphorus_mg: 65,
      potassium_mg: 180, sodium_mg: 380, zinc_mg: 0.5, copper_mg: 0.08,
      manganese_mg: 0.25, selenium_mcg: 4.5, fiber_g: 2.1, sugar_g: 1.0, satFat_g: 3.2, cholesterol_mg: 0
    }
  },
  {
    id: "ifct-pakora",
    canonicalName: "Pakora / Bhajji",
    aliases: ["pakora", "pakoda", "bhajji", "onion pakora", "mix pakora"],
    category: "prepared",
    source: "IFCT Database (Indian Food Composition Tables)",
    isVerified: true,
    allowedUnits: ["g", "piece", "plate"],
    pieceWeightGrams: 30,
    pieceName: "pakora",
    per100g: { kcal: 280, protein: 6.0, carbs: 28.0, fats: 16.0, fiber: 3.0 },
    microProfile: {
      vitA_mcg: 25, vitC_mg: 3.0, vitD_mcg: 0, vitE_mg: 1.2, vitK_mcg: 4.0,
      vitB1_mg: 0.18, vitB2_mg: 0.06, vitB3_mg: 1.1, vitB5_mg: 0.3, vitB6_mg: 0.18,
      vitB7_mcg: 0.8, vitB9_mcg: 35, vitB12_mcg: 0,
      calcium_mg: 35, iron_mg: 2.0, magnesium_mg: 32, phosphorus_mg: 85,
      potassium_mg: 310, sodium_mg: 410, zinc_mg: 0.8, copper_mg: 0.12,
      manganese_mg: 0.3, selenium_mcg: 5.0, fiber_g: 3.0, sugar_g: 1.5, satFat_g: 3.8, cholesterol_mg: 0
    }
  }
];
