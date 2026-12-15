// Demo data for the instant demo backend (web/src/runtime/instantDemo.ts).
//
// Transcribed verbatim from src/fitbasket/data/*.json in this repo: 20 recipes,
// 71 catalogue products, 25 exercises, 38 ingredients, and the demo profile.
// Two fields were deliberately left out because no demo code reads them:
// recipe `steps` and product `special_label`. Everything else is exact —
// check counts (20/71/25/38) and spot-check values against the JSON before
// changing this file. Prices are the repo's fictional demo catalogue prices.

export interface DemoMacros {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface DemoRecipeIngredient {
  ingredient: string;
  qty: number;
}

export interface DemoRecipe {
  id: string;
  name: string;
  meal_type: "breakfast" | "lunch" | "dinner" | "snack";
  minutes: number;
  ingredients: DemoRecipeIngredient[];
  per_serve: DemoMacros;
}

export interface DemoProduct {
  id: string;
  ingredient: string;
  brand: string;
  name: string;
  pack_size: number;
  unit: string;
  price: number;
  special_price: number | null;
  allergens: string[];
  tags: string[];
}

export interface DemoIngredient {
  key: string;
  name: string;
  unit: string;
  animal_flags: string[];
}

export interface DemoExercise {
  id: string;
  name: string;
  type: "strength" | "core" | "cardio" | "mobility";
  muscles: string[];
  equipment: string;
  level: "beginner" | "intermediate" | "advanced";
  prescription: string;
  video_query: string;
  video_id: string | null;
  video_title: string | null;
}

export interface DemoTraining {
  days_per_week: number;
  session_minutes: number;
  equipment: string[];
  level: "beginner" | "intermediate" | "advanced";
  focus: string[];
  sport_days: string[];
  unavailable_days: string[];
}

export interface DemoProfile {
  name: string;
  age: number;
  sex: "male" | "female";
  height_cm: number;
  weight_kg: number;
  goal: "fat_loss" | "maintain" | "muscle_gain";
  activity_level: "sedentary" | "light" | "moderate" | "active";
  diet: "omnivore" | "pescatarian" | "vegetarian" | "vegan";
  allergies: string[];
  dislikes: string[];
  preferred_brands: Record<string, string>;
  avoid_brands: string[];
  weekly_budget: number | null;
  meals_per_day: ("breakfast" | "lunch" | "dinner" | "snack")[];
  max_prep_minutes: number;
  training: DemoTraining;
}

export const DEMO_PROFILE: DemoProfile = {
  name: "Alex",
  age: 31,
  sex: "male",
  height_cm: 175,
  weight_kg: 80,
  goal: "fat_loss",
  activity_level: "light",
  diet: "omnivore",
  allergies: [],
  dislikes: ["feta"],
  preferred_brands: { chicken_breast: "Paddock Co", greek_yoghurt: "Alpine Creamery" },
  avoid_brands: [],
  weekly_budget: 180,
  meals_per_day: ["breakfast", "lunch", "dinner", "snack"],
  max_prep_minutes: 35,
  training: {
    days_per_week: 3,
    session_minutes: 30,
    equipment: ["none"],
    level: "beginner",
    focus: ["core", "fat_loss"],
    sport_days: ["Tue", "Thu", "Sat", "Sun"],
    unavailable_days: [],
  },
};

export const DEMO_PANTRY: Record<string, number> = {
  olive_oil: 500,
  soy_sauce: 200,
  honey: 300,
  rolled_oats: 400,
  garlic: 6,
  brown_rice: 300,
};

export const INGREDIENTS: DemoIngredient[] = [
  { key: "chicken_breast", name: "Chicken breast", unit: "g", animal_flags: ["meat"] },
  { key: "beef_mince_lean", name: "Lean beef mince", unit: "g", animal_flags: ["meat"] },
  { key: "salmon_fillet", name: "Salmon fillet", unit: "g", animal_flags: ["fish"] },
  { key: "canned_tuna", name: "Tuna in springwater", unit: "g", animal_flags: ["fish"] },
  { key: "tofu_firm", name: "Firm tofu", unit: "g", animal_flags: [] },
  { key: "eggs", name: "Eggs", unit: "each", animal_flags: ["egg"] },
  { key: "greek_yoghurt", name: "Greek yoghurt", unit: "g", animal_flags: ["dairy"] },
  { key: "milk", name: "Milk", unit: "ml", animal_flags: ["dairy"] },
  { key: "cheddar", name: "Cheddar cheese", unit: "g", animal_flags: ["dairy"] },
  { key: "feta", name: "Feta", unit: "g", animal_flags: ["dairy"] },
  { key: "rolled_oats", name: "Rolled oats", unit: "g", animal_flags: [] },
  { key: "brown_rice", name: "Brown rice", unit: "g", animal_flags: [] },
  { key: "wholemeal_pasta", name: "Wholemeal pasta", unit: "g", animal_flags: [] },
  { key: "wholemeal_wraps", name: "Wholemeal wraps", unit: "each", animal_flags: [] },
  { key: "wholemeal_bread", name: "Wholemeal bread", unit: "slice", animal_flags: [] },
  { key: "sweet_potato", name: "Sweet potato", unit: "g", animal_flags: [] },
  { key: "banana", name: "Banana", unit: "each", animal_flags: [] },
  { key: "berries_frozen", name: "Frozen mixed berries", unit: "g", animal_flags: [] },
  { key: "broccoli", name: "Broccoli", unit: "g", animal_flags: [] },
  { key: "baby_spinach", name: "Baby spinach", unit: "g", animal_flags: [] },
  { key: "mixed_salad", name: "Mixed salad leaves", unit: "g", animal_flags: [] },
  { key: "capsicum", name: "Red capsicum", unit: "each", animal_flags: [] },
  { key: "zucchini", name: "Zucchini", unit: "each", animal_flags: [] },
  { key: "carrot", name: "Carrot", unit: "each", animal_flags: [] },
  { key: "onion", name: "Brown onion", unit: "each", animal_flags: [] },
  { key: "garlic", name: "Garlic clove", unit: "each", animal_flags: [] },
  { key: "avocado", name: "Avocado", unit: "each", animal_flags: [] },
  { key: "lemon", name: "Lemon", unit: "each", animal_flags: [] },
  { key: "tomatoes_canned", name: "Diced tomatoes (canned)", unit: "g", animal_flags: [] },
  { key: "chickpeas_canned", name: "Chickpeas (canned)", unit: "g", animal_flags: [] },
  { key: "black_beans_canned", name: "Black beans (canned)", unit: "g", animal_flags: [] },
  { key: "olive_oil", name: "Olive oil", unit: "ml", animal_flags: [] },
  { key: "peanut_butter", name: "Peanut butter", unit: "g", animal_flags: [] },
  { key: "almonds", name: "Almonds", unit: "g", animal_flags: [] },
  { key: "honey", name: "Honey", unit: "g", animal_flags: ["bee"] },
  { key: "soy_sauce", name: "Soy sauce", unit: "ml", animal_flags: [] },
  { key: "taco_seasoning", name: "Taco seasoning", unit: "g", animal_flags: [] },
  { key: "whey_protein", name: "Whey protein powder", unit: "g", animal_flags: ["dairy"] },
];

export const RECIPES: DemoRecipe[] = [
  { id: "overnight_oats", name: "Protein Overnight Oats", meal_type: "breakfast", minutes: 10, ingredients: [{ ingredient: "rolled_oats", qty: 60 }, { ingredient: "greek_yoghurt", qty: 150 }, { ingredient: "milk", qty: 100 }, { ingredient: "berries_frozen", qty: 80 }, { ingredient: "honey", qty: 10 }], per_serve: { kcal: 480, protein_g: 32, carbs_g: 66, fat_g: 9 } },
  { id: "egg_spinach_toast", name: "Eggs & Spinach on Toast", meal_type: "breakfast", minutes: 10, ingredients: [{ ingredient: "eggs", qty: 3 }, { ingredient: "wholemeal_bread", qty: 2 }, { ingredient: "baby_spinach", qty: 40 }, { ingredient: "olive_oil", qty: 5 }], per_serve: { kcal: 440, protein_g: 27, carbs_g: 30, fat_g: 22 } },
  { id: "pb_banana_smoothie", name: "PB Banana Protein Smoothie", meal_type: "breakfast", minutes: 5, ingredients: [{ ingredient: "banana", qty: 1 }, { ingredient: "milk", qty: 300 }, { ingredient: "whey_protein", qty: 30 }, { ingredient: "peanut_butter", qty: 15 }, { ingredient: "rolled_oats", qty: 30 }], per_serve: { kcal: 560, protein_g: 44, carbs_g: 62, fat_g: 16 } },
  { id: "tofu_scramble", name: "Turmeric Tofu Scramble Wrap", meal_type: "breakfast", minutes: 15, ingredients: [{ ingredient: "tofu_firm", qty: 150 }, { ingredient: "baby_spinach", qty: 40 }, { ingredient: "capsicum", qty: 0.5 }, { ingredient: "wholemeal_wraps", qty: 1 }, { ingredient: "olive_oil", qty: 5 }], per_serve: { kcal: 420, protein_g: 26, carbs_g: 32, fat_g: 20 } },
  { id: "yoghurt_bowl", name: "Greek Yoghurt Berry Bowl", meal_type: "breakfast", minutes: 5, ingredients: [{ ingredient: "greek_yoghurt", qty: 200 }, { ingredient: "berries_frozen", qty: 100 }, { ingredient: "almonds", qty: 20 }, { ingredient: "honey", qty: 10 }], per_serve: { kcal: 400, protein_g: 26, carbs_g: 36, fat_g: 17 } },
  { id: "chicken_burrito_bowl", name: "Chicken Burrito Bowl", meal_type: "lunch", minutes: 25, ingredients: [{ ingredient: "chicken_breast", qty: 150 }, { ingredient: "brown_rice", qty: 70 }, { ingredient: "black_beans_canned", qty: 80 }, { ingredient: "capsicum", qty: 0.5 }, { ingredient: "avocado", qty: 0.5 }, { ingredient: "taco_seasoning", qty: 5 }], per_serve: { kcal: 640, protein_g: 50, carbs_g: 66, fat_g: 18 } },
  { id: "tuna_salad_wrap", name: "Tuna Salad Wrap", meal_type: "lunch", minutes: 10, ingredients: [{ ingredient: "canned_tuna", qty: 95 }, { ingredient: "wholemeal_wraps", qty: 1 }, { ingredient: "mixed_salad", qty: 40 }, { ingredient: "carrot", qty: 0.5 }, { ingredient: "greek_yoghurt", qty: 30 }, { ingredient: "lemon", qty: 0.25 }], per_serve: { kcal: 390, protein_g: 33, carbs_g: 34, fat_g: 10 } },
  { id: "chickpea_feta_salad", name: "Chickpea, Feta & Spinach Salad", meal_type: "lunch", minutes: 10, ingredients: [{ ingredient: "chickpeas_canned", qty: 150 }, { ingredient: "feta", qty: 40 }, { ingredient: "baby_spinach", qty: 50 }, { ingredient: "capsicum", qty: 0.5 }, { ingredient: "olive_oil", qty: 10 }, { ingredient: "lemon", qty: 0.25 }], per_serve: { kcal: 470, protein_g: 20, carbs_g: 36, fat_g: 26 } },
  { id: "chicken_pesto_pasta", name: "Chicken & Broccoli Pasta", meal_type: "lunch", minutes: 20, ingredients: [{ ingredient: "wholemeal_pasta", qty: 80 }, { ingredient: "chicken_breast", qty: 130 }, { ingredient: "broccoli", qty: 100 }, { ingredient: "olive_oil", qty: 10 }, { ingredient: "garlic", qty: 1 }, { ingredient: "cheddar", qty: 15 }], per_serve: { kcal: 650, protein_g: 52, carbs_g: 64, fat_g: 19 } },
  { id: "black_bean_wrap", name: "Black Bean & Avocado Wrap", meal_type: "lunch", minutes: 10, ingredients: [{ ingredient: "black_beans_canned", qty: 100 }, { ingredient: "wholemeal_wraps", qty: 1 }, { ingredient: "avocado", qty: 0.5 }, { ingredient: "mixed_salad", qty: 40 }, { ingredient: "taco_seasoning", qty: 3 }], per_serve: { kcal: 450, protein_g: 16, carbs_g: 52, fat_g: 18 } },
  { id: "salmon_sweet_potato", name: "Salmon, Sweet Potato & Greens", meal_type: "dinner", minutes: 30, ingredients: [{ ingredient: "salmon_fillet", qty: 150 }, { ingredient: "sweet_potato", qty: 200 }, { ingredient: "broccoli", qty: 120 }, { ingredient: "olive_oil", qty: 5 }, { ingredient: "lemon", qty: 0.25 }], per_serve: { kcal: 590, protein_g: 39, carbs_g: 44, fat_g: 26 } },
  { id: "beef_stir_fry", name: "Beef & Veg Stir-Fry", meal_type: "dinner", minutes: 20, ingredients: [{ ingredient: "beef_mince_lean", qty: 150 }, { ingredient: "brown_rice", qty: 70 }, { ingredient: "capsicum", qty: 0.5 }, { ingredient: "zucchini", qty: 0.5 }, { ingredient: "carrot", qty: 0.5 }, { ingredient: "soy_sauce", qty: 15 }, { ingredient: "garlic", qty: 1 }], per_serve: { kcal: 610, protein_g: 42, carbs_g: 62, fat_g: 19 } },
  { id: "chicken_tray_bake", name: "Lemon Chicken Tray Bake", meal_type: "dinner", minutes: 35, ingredients: [{ ingredient: "chicken_breast", qty: 170 }, { ingredient: "sweet_potato", qty: 150 }, { ingredient: "zucchini", qty: 0.5 }, { ingredient: "onion", qty: 0.5 }, { ingredient: "olive_oil", qty: 10 }, { ingredient: "lemon", qty: 0.5 }], per_serve: { kcal: 560, protein_g: 47, carbs_g: 40, fat_g: 21 } },
  { id: "tofu_veg_curry", name: "Tofu & Chickpea Tomato Curry", meal_type: "dinner", minutes: 25, ingredients: [{ ingredient: "tofu_firm", qty: 150 }, { ingredient: "chickpeas_canned", qty: 100 }, { ingredient: "tomatoes_canned", qty: 200 }, { ingredient: "baby_spinach", qty: 40 }, { ingredient: "onion", qty: 0.5 }, { ingredient: "brown_rice", qty: 60 }], per_serve: { kcal: 580, protein_g: 30, carbs_g: 70, fat_g: 17 } },
  { id: "beef_bolognese", name: "Lean Beef Bolognese", meal_type: "dinner", minutes: 30, ingredients: [{ ingredient: "beef_mince_lean", qty: 130 }, { ingredient: "wholemeal_pasta", qty: 80 }, { ingredient: "tomatoes_canned", qty: 200 }, { ingredient: "onion", qty: 0.5 }, { ingredient: "carrot", qty: 0.5 }, { ingredient: "garlic", qty: 1 }], per_serve: { kcal: 620, protein_g: 44, carbs_g: 70, fat_g: 15 } },
  { id: "salmon_rice_bowl", name: "Teriyaki-style Salmon Rice Bowl", meal_type: "dinner", minutes: 20, ingredients: [{ ingredient: "salmon_fillet", qty: 130 }, { ingredient: "brown_rice", qty: 70 }, { ingredient: "broccoli", qty: 80 }, { ingredient: "avocado", qty: 0.5 }, { ingredient: "soy_sauce", qty: 10 }, { ingredient: "honey", qty: 5 }], per_serve: { kcal: 650, protein_g: 36, carbs_g: 62, fat_g: 28 } },
  { id: "boiled_eggs_snack", name: "Boiled Eggs & Carrot Sticks", meal_type: "snack", minutes: 10, ingredients: [{ ingredient: "eggs", qty: 2 }, { ingredient: "carrot", qty: 1 }], per_serve: { kcal: 180, protein_g: 13, carbs_g: 7, fat_g: 10 } },
  { id: "yoghurt_almonds", name: "Yoghurt & Almonds", meal_type: "snack", minutes: 2, ingredients: [{ ingredient: "greek_yoghurt", qty: 150 }, { ingredient: "almonds", qty: 15 }], per_serve: { kcal: 230, protein_g: 18, carbs_g: 9, fat_g: 14 } },
  { id: "protein_shake", name: "Protein Shake", meal_type: "snack", minutes: 2, ingredients: [{ ingredient: "whey_protein", qty: 30 }, { ingredient: "milk", qty: 250 }], per_serve: { kcal: 280, protein_g: 32, carbs_g: 15, fat_g: 9 } },
  { id: "pb_banana", name: "Banana & Peanut Butter", meal_type: "snack", minutes: 2, ingredients: [{ ingredient: "banana", qty: 1 }, { ingredient: "peanut_butter", qty: 20 }], per_serve: { kcal: 220, protein_g: 6, carbs_g: 30, fat_g: 10 } },
];

export const PRODUCTS: DemoProduct[] = [
  { id: "p001", ingredient: "chicken_breast", brand: "Paddock Co", name: "Paddock Co Free Range Chicken Breast Fillets", pack_size: 500, unit: "g", price: 9.5, special_price: 7.0, allergens: [], tags: ["high_protein"] },
  { id: "p002", ingredient: "chicken_breast", brand: "Value Pick", name: "Value Pick Chicken Breast Fillets", pack_size: 1000, unit: "g", price: 13.0, special_price: null, allergens: [], tags: ["high_protein"] },
  { id: "p003", ingredient: "chicken_breast", brand: "Paddock Co", name: "Paddock Co Free Range Chicken Breast Fillets Bulk", pack_size: 1000, unit: "g", price: 18.0, special_price: null, allergens: [], tags: ["high_protein"] },
  { id: "p004", ingredient: "beef_mince_lean", brand: "Highland Grazing", name: "Highland Grazing Heart Smart 5 Star Beef Mince", pack_size: 500, unit: "g", price: 10.0, special_price: 8.0, allergens: [], tags: ["high_protein"] },
  { id: "p005", ingredient: "beef_mince_lean", brand: "Value Pick", name: "Value Pick Lean Beef Mince", pack_size: 500, unit: "g", price: 8.5, special_price: null, allergens: [], tags: ["high_protein"] },
  { id: "p006", ingredient: "salmon_fillet", brand: "Southern Ocean", name: "Southern Ocean Tasmanian Salmon Portions 2pk", pack_size: 250, unit: "g", price: 12.0, special_price: 9.0, allergens: ["fish"], tags: ["omega3"] },
  { id: "p007", ingredient: "salmon_fillet", brand: "Value Pick", name: "Value Pick Salmon Portions 4pk", pack_size: 500, unit: "g", price: 19.0, special_price: null, allergens: ["fish"], tags: ["omega3"] },
  { id: "p008", ingredient: "canned_tuna", brand: "Harbour Kitchen", name: "Harbour Kitchen Tuna in Springwater", pack_size: 95, unit: "g", price: 1.8, special_price: 1.2, allergens: ["fish"], tags: ["high_protein"] },
  { id: "p009", ingredient: "canned_tuna", brand: "Harbour Kitchen", name: "Harbour Kitchen Tuna in Springwater Multipack", pack_size: 380, unit: "g", price: 6.5, special_price: null, allergens: ["fish"], tags: ["high_protein"] },
  { id: "p010", ingredient: "canned_tuna", brand: "Value Pick", name: "Value Pick Tuna Chunks in Springwater", pack_size: 425, unit: "g", price: 5.0, special_price: null, allergens: ["fish"], tags: ["high_protein"] },
  { id: "p011", ingredient: "tofu_firm", brand: "Green Valley", name: "Green Valley Organic Firm Tofu", pack_size: 450, unit: "g", price: 4.5, special_price: null, allergens: ["soy"], tags: ["vegan", "high_protein"] },
  { id: "p012", ingredient: "tofu_firm", brand: "Lotus Garden", name: "Lotus Garden Firm Tofu", pack_size: 300, unit: "g", price: 3.2, special_price: 2.4, allergens: ["soy"], tags: ["vegan", "high_protein"] },
  { id: "p013", ingredient: "eggs", brand: "Sunny Hill Farm", name: "Sunny Hill Farm Free Range Eggs 12pk", pack_size: 12, unit: "each", price: 7.2, special_price: null, allergens: ["egg"], tags: ["vegetarian"] },
  { id: "p014", ingredient: "eggs", brand: "Value Pick", name: "Value Pick Cage Free Eggs 12pk", pack_size: 12, unit: "each", price: 5.4, special_price: null, allergens: ["egg"], tags: ["vegetarian"] },
  { id: "p015", ingredient: "eggs", brand: "Sunny Hill Farm", name: "Sunny Hill Farm Free Range Eggs 20pk", pack_size: 20, unit: "each", price: 11.0, special_price: 9.0, allergens: ["egg"], tags: ["vegetarian"] },
  { id: "p016", ingredient: "greek_yoghurt", brand: "Alpine Creamery", name: "Alpine Creamery Greek Style Yoghurt No Added Sugar", pack_size: 1000, unit: "g", price: 7.0, special_price: 5.0, allergens: ["dairy"], tags: ["high_protein", "vegetarian"] },
  { id: "p017", ingredient: "greek_yoghurt", brand: "Value Pick", name: "Value Pick Greek Style Yoghurt", pack_size: 1000, unit: "g", price: 4.8, special_price: null, allergens: ["dairy"], tags: ["vegetarian"] },
  { id: "p018", ingredient: "greek_yoghurt", brand: "Green Valley", name: "Green Valley Coconut Yoghurt Plain", pack_size: 500, unit: "g", price: 6.5, special_price: null, allergens: [], tags: ["vegan", "dairy_free"] },
  { id: "p019", ingredient: "milk", brand: "Southern Cross Dairy", name: "Southern Cross Dairy Full Cream Milk", pack_size: 2000, unit: "ml", price: 3.6, special_price: null, allergens: ["dairy"], tags: ["vegetarian"] },
  { id: "p020", ingredient: "milk", brand: "Value Pick", name: "Value Pick Light Milk", pack_size: 2000, unit: "ml", price: 3.1, special_price: null, allergens: ["dairy"], tags: ["vegetarian"] },
  { id: "p021", ingredient: "milk", brand: "Green Valley", name: "Green Valley Unsweetened Almond Milk", pack_size: 1000, unit: "ml", price: 3.0, special_price: 2.0, allergens: ["tree_nut"], tags: ["vegan", "dairy_free"] },
  { id: "p022", ingredient: "milk", brand: "Lotus Garden", name: "Lotus Garden Soy Milk", pack_size: 1000, unit: "ml", price: 2.8, special_price: null, allergens: ["soy"], tags: ["vegan", "dairy_free"] },
  { id: "p023", ingredient: "cheddar", brand: "Southern Cross Dairy", name: "Southern Cross Dairy Tasty Cheddar Block", pack_size: 500, unit: "g", price: 9.0, special_price: 6.5, allergens: ["dairy"], tags: ["vegetarian"] },
  { id: "p024", ingredient: "cheddar", brand: "Value Pick", name: "Value Pick Tasty Cheese Grated", pack_size: 250, unit: "g", price: 4.2, special_price: null, allergens: ["dairy"], tags: ["vegetarian"] },
  { id: "p025", ingredient: "feta", brand: "Alpine Creamery", name: "Alpine Creamery Danish Style Feta", pack_size: 200, unit: "g", price: 5.5, special_price: null, allergens: ["dairy"], tags: ["vegetarian"] },
  { id: "p026", ingredient: "rolled_oats", brand: "Morning Mill", name: "Morning Mill Traditional Rolled Oats", pack_size: 750, unit: "g", price: 4.2, special_price: 3.0, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p027", ingredient: "rolled_oats", brand: "Value Pick", name: "Value Pick Rolled Oats", pack_size: 1000, unit: "g", price: 2.8, special_price: null, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p028", ingredient: "rolled_oats", brand: "Morning Mill", name: "Morning Mill Gluten Free Oats", pack_size: 500, unit: "g", price: 6.5, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p029", ingredient: "brown_rice", brand: "Riverland Grains", name: "Riverland Grains Australian Brown Rice", pack_size: 1000, unit: "g", price: 4.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p030", ingredient: "brown_rice", brand: "Value Pick", name: "Value Pick Brown Rice", pack_size: 1000, unit: "g", price: 2.9, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p031", ingredient: "brown_rice", brand: "Riverland Grains", name: "Riverland Grains Microwave Brown Rice Cups 2pk", pack_size: 250, unit: "g", price: 3.5, special_price: 2.5, allergens: [], tags: ["vegan", "gluten_free", "quick"] },
  { id: "p032", ingredient: "wholemeal_pasta", brand: "Nonna's Table", name: "Nonna's Table Wholemeal Penne", pack_size: 500, unit: "g", price: 3.5, special_price: 2.0, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p033", ingredient: "wholemeal_pasta", brand: "Value Pick", name: "Value Pick Wholemeal Spaghetti", pack_size: 500, unit: "g", price: 1.6, special_price: null, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p034", ingredient: "wholemeal_pasta", brand: "Nonna's Table", name: "Nonna's Table Gluten Free Penne", pack_size: 500, unit: "g", price: 4.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p035", ingredient: "wholemeal_wraps", brand: "Golden Crust", name: "Golden Crust Wholemeal Wraps 8pk", pack_size: 8, unit: "each", price: 4.5, special_price: 3.5, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p036", ingredient: "wholemeal_wraps", brand: "Value Pick", name: "Value Pick Wholemeal Wraps 8pk", pack_size: 8, unit: "each", price: 2.8, special_price: null, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p037", ingredient: "wholemeal_wraps", brand: "Golden Crust", name: "Golden Crust Gluten Free Wraps 6pk", pack_size: 6, unit: "each", price: 6.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p038", ingredient: "wholemeal_bread", brand: "Golden Crust", name: "Golden Crust Wholemeal Sandwich Loaf (18 slices)", pack_size: 18, unit: "slice", price: 4.5, special_price: 3.4, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p039", ingredient: "wholemeal_bread", brand: "Value Pick", name: "Value Pick Wholemeal Bread (20 slices)", pack_size: 20, unit: "slice", price: 2.5, special_price: null, allergens: ["gluten"], tags: ["vegan"] },
  { id: "p040", ingredient: "sweet_potato", brand: "Fresh Fields", name: "Fresh Fields Gold Sweet Potato (per kg)", pack_size: 1000, unit: "g", price: 4.0, special_price: 3.0, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p041", ingredient: "banana", brand: "Fresh Fields", name: "Fresh Fields Cavendish Bananas (each)", pack_size: 1, unit: "each", price: 0.7, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p042", ingredient: "berries_frozen", brand: "Frosty Farm", name: "Frosty Farm Frozen Mixed Berries", pack_size: 500, unit: "g", price: 6.0, special_price: 4.5, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p043", ingredient: "berries_frozen", brand: "Value Pick", name: "Value Pick Frozen Mixed Berries", pack_size: 1000, unit: "g", price: 9.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p044", ingredient: "broccoli", brand: "Fresh Fields", name: "Fresh Fields Broccoli (per kg)", pack_size: 1000, unit: "g", price: 6.9, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p045", ingredient: "broccoli", brand: "Frosty Farm", name: "Frosty Farm Frozen Broccoli Florets", pack_size: 500, unit: "g", price: 3.5, special_price: 2.8, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p046", ingredient: "baby_spinach", brand: "Fresh Fields", name: "Fresh Fields Baby Spinach", pack_size: 120, unit: "g", price: 3.0, special_price: 2.0, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p047", ingredient: "baby_spinach", brand: "Fresh Fields", name: "Fresh Fields Baby Spinach Family Bag", pack_size: 280, unit: "g", price: 5.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p048", ingredient: "mixed_salad", brand: "Fresh Fields", name: "Fresh Fields Mixed Salad Leaves", pack_size: 200, unit: "g", price: 4.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p049", ingredient: "capsicum", brand: "Fresh Fields", name: "Fresh Fields Red Capsicum (each)", pack_size: 1, unit: "each", price: 1.8, special_price: 1.2, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p050", ingredient: "zucchini", brand: "Fresh Fields", name: "Fresh Fields Zucchini (each)", pack_size: 1, unit: "each", price: 1.2, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p051", ingredient: "carrot", brand: "Fresh Fields", name: "Fresh Fields Carrots 1kg Bag (~7)", pack_size: 7, unit: "each", price: 2.5, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p052", ingredient: "onion", brand: "Fresh Fields", name: "Fresh Fields Brown Onions 1kg Bag (~6)", pack_size: 6, unit: "each", price: 3.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p053", ingredient: "garlic", brand: "Fresh Fields", name: "Fresh Fields Garlic Bulb (~10 cloves)", pack_size: 10, unit: "each", price: 1.5, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p054", ingredient: "avocado", brand: "Fresh Fields", name: "Fresh Fields Hass Avocado (each)", pack_size: 1, unit: "each", price: 2.5, special_price: 1.5, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p055", ingredient: "lemon", brand: "Fresh Fields", name: "Fresh Fields Lemon (each)", pack_size: 1, unit: "each", price: 1.0, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p056", ingredient: "tomatoes_canned", brand: "Nonna's Table", name: "Nonna's Table Italian Diced Tomatoes", pack_size: 400, unit: "g", price: 1.8, special_price: 1.2, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p057", ingredient: "tomatoes_canned", brand: "Value Pick", name: "Value Pick Diced Tomatoes", pack_size: 400, unit: "g", price: 0.9, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p058", ingredient: "chickpeas_canned", brand: "Harvest Pantry", name: "Harvest Pantry Chickpeas No Added Salt", pack_size: 400, unit: "g", price: 1.6, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p059", ingredient: "chickpeas_canned", brand: "Value Pick", name: "Value Pick Chickpeas", pack_size: 400, unit: "g", price: 0.9, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p060", ingredient: "black_beans_canned", brand: "Harvest Pantry", name: "Harvest Pantry Black Beans", pack_size: 400, unit: "g", price: 1.8, special_price: 1.3, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p061", ingredient: "olive_oil", brand: "Coastal Grove", name: "Coastal Grove Extra Virgin Olive Oil", pack_size: 750, unit: "ml", price: 14.0, special_price: 10.0, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p062", ingredient: "olive_oil", brand: "Value Pick", name: "Value Pick Extra Virgin Olive Oil", pack_size: 1000, unit: "ml", price: 13.5, special_price: null, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p063", ingredient: "peanut_butter", brand: "Nutty Bros", name: "Nutty Bros Natural Smooth Peanut Butter", pack_size: 380, unit: "g", price: 5.5, special_price: 4.0, allergens: ["peanut"], tags: ["vegan"] },
  { id: "p064", ingredient: "peanut_butter", brand: "Value Pick", name: "Value Pick Smooth Peanut Butter", pack_size: 500, unit: "g", price: 3.5, special_price: null, allergens: ["peanut"], tags: ["vegan"] },
  { id: "p065", ingredient: "almonds", brand: "Nutty Bros", name: "Nutty Bros Natural Almonds", pack_size: 400, unit: "g", price: 9.0, special_price: 7.0, allergens: ["tree_nut"], tags: ["vegan", "gluten_free"] },
  { id: "p066", ingredient: "honey", brand: "Golden Hive", name: "Golden Hive Australian Pure Honey", pack_size: 500, unit: "g", price: 7.5, special_price: null, allergens: [], tags: ["vegetarian", "gluten_free"] },
  { id: "p067", ingredient: "soy_sauce", brand: "Lotus Garden", name: "Lotus Garden Salt Reduced Soy Sauce", pack_size: 250, unit: "ml", price: 3.2, special_price: null, allergens: ["soy", "gluten"], tags: ["vegan"] },
  { id: "p068", ingredient: "soy_sauce", brand: "Lotus Garden", name: "Lotus Garden Gluten Free Tamari", pack_size: 250, unit: "ml", price: 4.5, special_price: null, allergens: ["soy"], tags: ["vegan", "gluten_free"] },
  { id: "p069", ingredient: "taco_seasoning", brand: "Fiesta Pantry", name: "Fiesta Pantry Taco Spice Mix", pack_size: 35, unit: "g", price: 1.5, special_price: 1.0, allergens: [], tags: ["vegan", "gluten_free"] },
  { id: "p070", ingredient: "whey_protein", brand: "Peak Fuel", name: "Peak Fuel Whey Protein Isolate Vanilla", pack_size: 1000, unit: "g", price: 55.0, special_price: 42.0, allergens: ["dairy"], tags: ["high_protein"] },
  { id: "p071", ingredient: "whey_protein", brand: "Value Pick", name: "Value Pick Whey Protein Concentrate", pack_size: 1000, unit: "g", price: 35.0, special_price: null, allergens: ["dairy"], tags: ["high_protein"] },
];

export const EXERCISES: DemoExercise[] = [
  { id: "pushup", name: "Push-up", type: "strength", muscles: ["chest", "triceps", "core"], equipment: "none", level: "beginner", prescription: "3x10", video_query: "push up proper form", video_id: "zF0jbubK_jU", video_title: "How To Do A Push-Up: Proper Form & Technique" },
  { id: "incline_pushup", name: "Incline push-up", type: "strength", muscles: ["chest", "triceps"], equipment: "none", level: "beginner", prescription: "3x12", video_query: "incline push up form", video_id: "y8I66lWtNB8", video_title: "Incline Push Up: How To (3 steps to proper form)" },
  { id: "squat", name: "Bodyweight squat", type: "strength", muscles: ["quads", "glutes"], equipment: "none", level: "beginner", prescription: "3x15", video_query: "bodyweight squat form", video_id: "ZLJBfYF_oO0", video_title: "Bodyweight Squat: How To (3 steps to proper form)" },
  { id: "split_squat", name: "Bulgarian split squat", type: "strength", muscles: ["quads", "glutes"], equipment: "none", level: "intermediate", prescription: "3x8 each", video_query: "bulgarian split squat form", video_id: "VPhhE6bBzZE", video_title: "How To Do Bulgarian Split Squats Correctly" },
  { id: "glute_bridge", name: "Glute bridge", type: "strength", muscles: ["glutes", "hamstrings"], equipment: "none", level: "beginner", prescription: "3x15", video_query: "glute bridge form", video_id: "KI6fjDqGZh4", video_title: "Glute Bridge: How To (3 steps to proper form)" },
  { id: "reverse_lunge", name: "Reverse lunge", type: "strength", muscles: ["quads", "glutes"], equipment: "none", level: "beginner", prescription: "3x10 each", video_query: "reverse lunge form", video_id: "-HjB2x75haE", video_title: "Reverse Lunge: How To (3 steps to proper form)" },
  { id: "pike_pushup", name: "Pike push-up", type: "strength", muscles: ["shoulders", "triceps"], equipment: "none", level: "intermediate", prescription: "3x8", video_query: "pike push up form", video_id: "pHR5yG6xBps", video_title: "Pike Push Up Tutorial For Beginners (With Progressions)" },
  { id: "db_row", name: "Dumbbell row", type: "strength", muscles: ["back", "biceps"], equipment: "dumbbells", level: "beginner", prescription: "3x10 each", video_query: "one arm dumbbell row form", video_id: "vbechsUCn24", video_title: "Single Arm Dumbbell Row: How To" },
  { id: "db_press", name: "Dumbbell shoulder press", type: "strength", muscles: ["shoulders", "triceps"], equipment: "dumbbells", level: "beginner", prescription: "3x10", video_query: "dumbbell shoulder press form", video_id: "iZ7k3sJ-wZk", video_title: "Dumbbell Shoulder Press: How to" },
  { id: "db_rdl", name: "Dumbbell Romanian deadlift", type: "strength", muscles: ["hamstrings", "glutes", "back"], equipment: "dumbbells", level: "intermediate", prescription: "3x10", video_query: "dumbbell romanian deadlift form", video_id: "hQgFixeXdZo", video_title: "Dumbbell Romanian (RDL) Deadlift | Technique for Beginners" },
  { id: "goblet_squat", name: "Goblet squat", type: "strength", muscles: ["quads", "glutes", "core"], equipment: "dumbbells", level: "beginner", prescription: "3x12", video_query: "goblet squat form", video_id: "6mf0oa2GGUc", video_title: "Goblet Squat Tutorial - Proper Form and Technique" },
  { id: "superman", name: "Superman hold", type: "strength", muscles: ["back", "glutes"], equipment: "none", level: "beginner", prescription: "3x30s", video_query: "superman exercise form", video_id: "z6PJMT2y8GQ", video_title: "Exercise Tutorial - Superman" },
  { id: "plank", name: "Plank", type: "core", muscles: ["core"], equipment: "none", level: "beginner", prescription: "3x40s", video_query: "plank proper form", video_id: "6LqqeBtFn9M", video_title: "How to do the perfect plank: technique and common mistakes" },
  { id: "side_plank", name: "Side plank", type: "core", muscles: ["obliques", "core"], equipment: "none", level: "beginner", prescription: "3x30s each", video_query: "side plank form", video_id: "rCxF2nG9vQ0", video_title: "How to do the perfect side plank and most common mistakes" },
  { id: "dead_bug", name: "Dead bug", type: "core", muscles: ["core"], equipment: "none", level: "beginner", prescription: "3x10 each", video_query: "dead bug exercise form", video_id: "g_BYB0R-4Ws", video_title: "Core Exercise: Dead Bug" },
  { id: "hollow_hold", name: "Hollow body hold", type: "core", muscles: ["core"], equipment: "none", level: "intermediate", prescription: "3x25s", video_query: "hollow body hold tutorial", video_id: "ME4mv4lCsvo", video_title: "How To: Hollow Body Hold - Form & Technique" },
  { id: "leg_raise", name: "Lying leg raise", type: "core", muscles: ["lower abs", "core"], equipment: "none", level: "intermediate", prescription: "3x12", video_query: "lying leg raise form", video_id: "RRxM0jc7ZQA", video_title: "How To Do Lying Leg Raises - Ab Exercise Tutorial" },
  { id: "bicycle_crunch", name: "Bicycle crunch", type: "core", muscles: ["obliques", "core"], equipment: "none", level: "beginner", prescription: "3x20", video_query: "bicycle crunch form", video_id: "VaL7XWK3MVE", video_title: "How to Do a Bicycle Crunch Exercise" },
  { id: "mountain_climber", name: "Mountain climbers", type: "cardio", muscles: ["core", "shoulders"], equipment: "none", level: "beginner", prescription: "4x30s", video_query: "mountain climbers form", video_id: "gW-q50V6Z_0", video_title: "Mountain Climbers: How To (3 steps to proper form)" },
  { id: "burpee", name: "Burpee", type: "cardio", muscles: ["full body"], equipment: "none", level: "intermediate", prescription: "4x10", video_query: "burpee proper form", video_id: "G2hv_NYhM-A", video_title: "How To Do Burpees With Proper Form" },
  { id: "jump_squat", name: "Jump squat", type: "cardio", muscles: ["quads", "glutes"], equipment: "none", level: "intermediate", prescription: "4x12", video_query: "jump squat form", video_id: "8Sl9h44XNJA", video_title: "Squat Jump: How To (3 steps to proper form)" },
  { id: "high_knees", name: "High knees", type: "cardio", muscles: ["full body"], equipment: "none", level: "beginner", prescription: "4x30s", video_query: "high knees exercise", video_id: "WofWmk-4qU4", video_title: "HIIT Exercises: How to do High Knees" },
  { id: "hip_flexor_stretch", name: "Kneeling hip flexor stretch", type: "mobility", muscles: ["hips"], equipment: "none", level: "beginner", prescription: "2x45s each", video_query: "kneeling hip flexor stretch", video_id: "eEuMCk2x0r8", video_title: "Kneeling Hip Flexor Stretch" },
  { id: "worlds_greatest", name: "World's greatest stretch", type: "mobility", muscles: ["hips", "thoracic spine"], equipment: "none", level: "beginner", prescription: "2x5 each", video_query: "worlds greatest stretch", video_id: "_kW3RTmwufc", video_title: "World's Greatest Stretch How-To" },
  { id: "cat_cow", name: "Cat-cow", type: "mobility", muscles: ["spine"], equipment: "none", level: "beginner", prescription: "2x10", video_query: "cat cow stretch", video_id: "iKQ-DHgti20", video_title: "How to Do a Cat-Cow Stretch" },
];
