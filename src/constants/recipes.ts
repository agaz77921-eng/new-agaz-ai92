import { Recipe } from "../types";
import { IMAGES } from "../constants";

export const ALL_RECIPES: Recipe[] = [
  { 
    id: "1", 
    title: "Anabolic French Toast", 
    desc: "The ultimate high-protein breakfast hack. Maximum satiety, minimum effort.", 
    kcal: 540, 
    pro: "48g", 
    carbs: "62g",
    fats: "12g",
    time: "15m", 
    tag: "Muscle Gain", 
    img: IMAGES.recipes.frenchToast, 
    featured: true,
    accent: "emerald",
    bg: "bg-emerald-50/30",
    ingredients: [
      "4 slices Low-Calorie White Bread",
      "150g Egg Whites",
      "1 scoop Whey Protein (Vanilla)",
      "50ml Unsweetened Almond Milk",
      "5g Cinnamon",
      "Sugar-free Syrup"
    ],
    instructions: [
      "Whisk together egg whites, protein powder, almond milk, and cinnamon until smooth.",
      "Soak each slice of bread in the mixture until fully saturated.",
      "Heat a non-stick pan over medium heat with a light spray of oil.",
      "Cook bread for 3-4 minutes per side until golden brown and crispy.",
      "Serve with sugar-free syrup and optional berries."
    ]
  },
  { 
    id: "2", 
    title: "Steak & Sweet Potato", 
    desc: "Perfectly seared medallions with slow-release carbohydrate fuel.", 
    kcal: 410, 
    pro: "35g", 
    carbs: "42g",
    fats: "14g",
    time: "25m", 
    tag: "Fat Loss", 
    img: IMAGES.recipes.steak,
    accent: "amber",
    bg: "bg-amber-50/30",
    ingredients: [
      "200g Lean Sirloin Steak",
      "250g Sweet Potato (Cubed)",
      "100g Steamed Broccoli",
      "1 tsp Olive Oil",
      "Sea Salt & Cracked Pepper",
      "Garlic Powder"
    ],
    instructions: [
      "Preheat air fryer or oven to 200°C for sweet potatoes.",
      "Toss sweet potato cubes in half the oil and salt. Roast for 20 minutes.",
      "Season steak liberally with salt, pepper, and garlic powder.",
      "Sear steak in a hot skillet for 3 minutes per side (medium-rare).",
      "Let steak rest for 5 minutes before slicing. Serve with roasted potatoes and broccoli."
    ]
  },
  { 
    id: "3", 
    title: "Quinoa Power Bowl", 
    desc: "Vibrant and nutrient dense meal for maximum fiber and micronutrient profile.", 
    kcal: 380, 
    pro: "22g", 
    carbs: "55g",
    fats: "10g",
    time: "12m", 
    tag: "Muscle Gain", 
    img: IMAGES.recipes.quinoa,
    accent: "emerald",
    bg: "bg-emerald-50/30",
    ingredients: [
      "1 cup Cooked Quinoa",
      "1/2 cup Chickpeas",
      "Handful of Spinach",
      "1/4 Avocado",
      "Cherry Tomatoes",
      "Lemon Tahini Dressing"
    ],
    instructions: [
      "Rinse and drain chickpeas and tomatoes.",
      "Combine quinoa, spinach, and chickpeas in a large bowl.",
      "Top with sliced avocado and cherry tomatoes.",
      "Drizzle with lemon tahini dressing and toss gently.",
      "Season with extra pepper if desired."
    ]
  },
  { 
    id: "4", 
    title: "Avocado Keto Crunch", 
    desc: "Low carb, high energy dense fuel source for sustained cognitive performance.", 
    kcal: 290, 
    pro: "12g", 
    carbs: "8g",
    fats: "24g",
    time: "8m", 
    tag: "Fat Loss", 
    img: IMAGES.recipes.ketoSalad,
    accent: "amber",
    bg: "bg-amber-50/30",
    ingredients: [
      "1 Large Avocado",
      "2 Hard Boiled Eggs",
      "20g Pumpkin Seeds",
      "Mixed Salad Greens",
      "Olive Oil & Apple Cider Vinegar"
    ],
    instructions: [
      "Slice boiled eggs and avocado into wedges.",
      "Arrange salad greens on a platter.",
      "Place egg and avocado on top.",
      "Sprinkle with pumpkin seeds for texture.",
      "Whisk oil and vinegar and drizzle over the salad."
    ]
  },
  { 
    id: "5", 
    title: "Mediterranean Salmon Matrix", 
    desc: "Omega-3 rich protocol designed for optimal recovery and joint health.", 
    kcal: 480, 
    pro: "42g", 
    carbs: "15g",
    fats: "28g",
    time: "20m", 
    tag: "Muscle Gain", 
    img: IMAGES.recipes.steak,
    accent: "primary",
    bg: "bg-primary/5",
    ingredients: [
      "200g Fresh Salmon Fillet",
      "100g Asparagus Spears",
      "15g Pitted Kalamata Olives",
      "10g Pine Nuts",
      "Lemon Zest & Fresh Dill"
    ],
    instructions: [
      "Preheat air fryer or pan to medium-high heat.",
      "Season salmon with salt, pepper, and lemon zest.",
      "Cook salmon for 4-5 minutes per side until flaky.",
      "Sauté asparagus in the same pan for 3 minutes.",
      "Serve topped with olives, pine nuts, and fresh dill."
    ]
  },
  { 
    id: "6", 
    title: "Overnight Oats Protocol", 
    desc: "Strategic slow-release carbohydrate matrix for morning endurance.", 
    kcal: 320, 
    pro: "25g", 
    carbs: "45g",
    fats: "8g",
    time: "5m", 
    tag: "Endurance", 
    img: "https://images.unsplash.com/photo-1517673400267-325336c7aa12?q=80&w=600&auto=format&fit=crop",
    accent: "secondary",
    bg: "bg-secondary/5",
    ingredients: [
      "50g Rolled Oats",
      "1 scoop Whey Protein",
      "120ml Low-Fat Milk",
      "10g Chia Seeds",
      "Handful of Blueberries"
    ],
    instructions: [
      "Mix all ingredients in a glass jar or airtight container.",
      "Shake well to ensure protein is fully integrated.",
      "Refrigerate for at least 6 hours (preferably overnight).",
      "Top with fresh blueberries before consumption."
    ]
  },
  { 
    id: "7", 
    title: "Chicken Tikka Matrix", 
    desc: "Spiced lean protein with high satiety and metabolic thermogenic effect.", 
    kcal: 460, 
    pro: "52g", 
    carbs: "12g",
    fats: "18g",
    time: "30m", 
    tag: "Muscle Gain", 
    img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=600&auto=format&fit=crop",
    accent: "primary",
    bg: "bg-primary/5",
    ingredients: [
      "250g Chicken Breast (Cubed)",
      "100g Greek Yogurt (Low-fat)",
      "Spices: Turmeric, Cumin, Coriander",
      "Fresh Ginger & Garlic",
      "Lemon Juice"
    ],
    instructions: [
      "Marinate chicken in yogurt and spice blend for at least 30 minutes.",
      "Preheat grill or non-stick pan to high heat.",
      "Grill chicken until charred and cooked through (approx 10-12 mins).",
      "Serve with a side of squeeze lemon and coriander."
    ]
  },
  { 
    id: "8", 
    title: "Lentil Power Soul", 
    desc: "Plant-based fiber powerhouse designed for digestive health and slow energy.", 
    kcal: 420, 
    pro: "28g", 
    carbs: "65g",
    fats: "6g",
    time: "35m", 
    tag: "Endurance", 
    img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=600&auto=format&fit=crop",
    accent: "secondary",
    bg: "bg-secondary/5",
    ingredients: [
      "150g Dried Red Lentils",
      "1 Onion, finely diced",
      "2 Carrots, chopped",
      "Vegetable Stock",
      "Spinach & Cumin"
    ],
    instructions: [
      "Sauté onion and carrots until soft.",
      "Add lentils and stock, bring to boil.",
      "Simmer for 20-25 minutes until lentils are tender.",
      "Stir in spinach at the end until wilted.",
      "Season with cumin and salt."
    ]
  },
  { 
    id: "9", 
    title: "Paneer Protein Stir-Fry", 
    desc: "High protein vegetarian fuel with essential fats for hormone support.", 
    kcal: 510, 
    pro: "32g", 
    carbs: "20g",
    fats: "35g",
    time: "15m", 
    tag: "Muscle Gain", 
    img: "https://images.unsplash.com/photo-1567188040759-fbba1883dbde?q=80&w=600&auto=format&fit=crop",
    accent: "primary",
    bg: "bg-primary/5",
    ingredients: [
      "200g Paneer (Cubed)",
      "Mixed Bell Peppers",
      "1 tbsp Soy Sauce (Low sodium)",
      "Sesame Oil",
      "Broccoli & Snap Peas"
    ],
    instructions: [
      "Heat sesame oil in a wok.",
      "Sauté paneer until edges are golden.",
      "Toss in vegetables and stir-fry for 5 minutes.",
      "Add soy sauce and finish with a 1-minute high-heat blast."
    ]
  },
  { 
    id: "10", 
    title: "Ancient Grain Power Matrix", 
    desc: "Buckwheat and farro complex for sustained glycogen availability.", 
    kcal: 440, 
    pro: "18g", 
    carbs: "75g",
    fats: "9g",
    time: "20m", 
    tag: "Endurance", 
    img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
    accent: "secondary",
    bg: "bg-secondary/5",
    ingredients: [
      "100g Cooked Buckwheat",
      "50g Farro",
      "Roasted Root Vegetables",
      "Pomegranate Seeds",
      "Balsamic Glaze"
    ],
    instructions: [
      "Whisk together cooked grains.",
      "Toss with roasted vegetables and pomegranate.",
      "Drizzle with glaze and serve cold or warm."
    ]
  },
  { 
    id: "11", 
    title: "Wild Cod & Grell Protocol", 
    desc: "Lean white fish for rapid protein absorption with zero inflammation.", 
    kcal: 310, 
    pro: "45g", 
    carbs: "5g",
    fats: "12g",
    time: "12m", 
    tag: "Fat Loss", 
    img: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600&auto=format&fit=crop",
    accent: "accent",
    bg: "bg-accent/5",
    ingredients: [
      "250g Wild Cod Fillet",
      "Lemon & Capers",
      "Steamed Spinach",
      "Olive Oil"
    ],
    instructions: [
      "Steam cod with lemon slices for 10 minutes.",
      "Drizzle with olive oil and top with capers.",
      "Serve with spinach."
    ]
  }
];
