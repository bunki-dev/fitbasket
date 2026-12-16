// Instant demo backend: a deterministic client-side agent over the real data in
// ./data/demoData.ts (the repo's own recipes, catalogue, exercises and demo
// profile). No model, no network, no keys: the keyword router and the reply
// wording mirror src/fitbasket/agent/providers/offline.py, and the planners
// mirror src/fitbasket/domain/{rules,meals,basket,workouts}.py line for line,
// so the page works in seconds even when Pyodide can't load. Every reply only
// states facts computed from that data, and every guardrail below mirrors
// domain/rules.py — allergies, diet, dislikes and avoided brands are enforced
// in code, never in a prompt. It is a demo of the design, labelled as one.
//
// The demo customer is Alex, exactly like the full agent's demo session
// (src/fitbasket/store.py UserState.demo()).
//
// Two deliberate deviations from the offline router, both using repo data:
//  - find_exercise_videos matches a free-text query to a known exercise by name
//    and returns its hand-checked video first (the Python router only curates
//    by exercise id; the video itself is repo data, not invented).
//  - Python's round() is banker's rounding; pyRound below reproduces it, so
//    servings and daily averages match the Python planner exactly.

import {
  DEMO_PANTRY,
  DEMO_PROFILE,
  EXERCISES,
  INGREDIENTS,
  PRODUCTS,
  RECIPES,
  type DemoExercise,
  type DemoProduct,
  type DemoProfile,
  type DemoRecipe,
} from "../data/demoData";
import type {
  AppState,
  Basket,
  BasketLine,
  Macros,
  MealPlan,
  PlannedMeal,
  Targets,
  ToolEvent,
  WorkoutExercise,
  WorkoutPlan,
} from "../types";
import type { Backend } from "./backend";
import type { FoodEntryOut } from "./foodlog";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SAVE_KEY = "fitbasket.instant-saved";

// Python round(): halves go to the even neighbour. JS Math.round goes up.
function pyRound(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  if (d < 0.5) return f;
  if (d > 0.5) return f + 1;
  return f % 2 === 0 ? f : f + 1;
}
const pyRound2 = (x: number): number => pyRound(x * 100) / 100;
// Python f"{q:g}": shortest form, up to 6 significant digits.
const gFmt = (q: number): string => String(Number(q.toPrecision(6)));
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

// ---------- reference data ----------

const ING_BY_KEY = new Map(INGREDIENTS.map((i) => [i.key, i]));
const RECIPE_BY_ID = new Map(RECIPES.map((r) => [r.id, r]));
const effectivePrice = (p: DemoProduct): number => p.special_price ?? p.price;
const onSpecial = (p: DemoProduct): boolean => p.special_price !== null;
const productsFor = (ingredient: string): DemoProduct[] => PRODUCTS.filter((p) => p.ingredient === ingredient);

// ---------- rules (domain/rules.py) ----------

const ACTIVITY_FACTORS: Record<string, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
const GOAL_ADJUST: Record<string, number> = { fat_loss: 0.82, maintain: 1.0, muscle_gain: 1.1 };
const PROTEIN_PER_KG: Record<string, number> = { fat_loss: 2.0, maintain: 1.6, muscle_gain: 1.8 };
const CALORIE_FLOOR: Record<string, number> = { male: 1500, female: 1200 };

export function nutritionTargets(p: DemoProfile): Targets {
  const bmr = 10 * p.weight_kg + 6.25 * p.height_cm - 5 * p.age + (p.sex === "male" ? 5 : -161);
  const tdee = bmr * ACTIVITY_FACTORS[p.activity_level];
  const kcal = Math.max(pyRound((tdee * GOAL_ADJUST[p.goal]) / 10) * 10, CALORIE_FLOOR[p.sex]);
  const protein = pyRound(p.weight_kg * PROTEIN_PER_KG[p.goal]);
  const fat = pyRound((kcal * 0.25) / 9);
  const carbs = Math.max(pyRound((kcal - protein * 4 - fat * 9) / 4), 0);
  return {
    kcal,
    protein_g: protein,
    carbs_g: carbs,
    fat_g: fat,
    note: `Estimated maintenance ~${pyRound(tdee)} kcal/day. These are general estimates, not medical or dietetic advice.`,
  };
}

function dietAllows(product: DemoProduct, p: DemoProfile): boolean {
  const flags = new Set(ING_BY_KEY.get(product.ingredient)?.animal_flags ?? []);
  if (p.diet === "vegan") return flags.size === 0 || product.tags.includes("vegan");
  if (p.diet === "vegetarian") return ![...flags].some((f) => f === "meat" || f === "fish");
  if (p.diet === "pescatarian") return !flags.has("meat");
  return true;
}

function productAllowed(product: DemoProduct, p: DemoProfile): boolean {
  if (product.allergens.some((a) => p.allergies.includes(a))) return false;
  if (p.avoid_brands.includes(product.brand)) return false;
  return dietAllows(product, p);
}

const allowedProducts = (ingredient: string, p: DemoProfile): DemoProduct[] =>
  productsFor(ingredient).filter((x) => productAllowed(x, p));

function ingredientOk(ingredient: string, p: DemoProfile): boolean {
  return !p.dislikes.includes(ingredient) && allowedProducts(ingredient, p).length > 0;
}

function recipeOk(recipe: DemoRecipe, p: DemoProfile): boolean {
  return recipe.minutes <= p.max_prep_minutes && recipe.ingredients.every((i) => ingredientOk(i.ingredient, p));
}

function basketViolations(productIds: string[], p: DemoProfile): string[] {
  const byId = new Map(PRODUCTS.map((x) => [x.id, x]));
  const problems: string[] = [];
  for (const pid of productIds) {
    const prod = byId.get(pid);
    if (!prod) {
      problems.push(`unknown product ${pid}`);
      continue;
    }
    const hit = prod.allergens.filter((a) => p.allergies.includes(a)).sort();
    if (hit.length) problems.push(`${prod.name} contains ${hit.join(", ")}`);
    if (!dietAllows(prod, p)) problems.push(`${prod.name} does not fit a ${p.diet} diet`);
    if (p.avoid_brands.includes(prod.brand)) problems.push(`${prod.name} is from avoided brand ${prod.brand}`);
    if (p.dislikes.includes(prod.ingredient)) problems.push(`${prod.name} is a disliked ingredient`);
  }
  return problems;
}

// ---------- meals (domain/meals.py) ----------

const MAX_USES_PER_WEEK = 2;
const SERVING_STEP = 0.25;

function dealFraction(recipe: DemoRecipe, p: DemoProfile): number {
  const hits = recipe.ingredients.filter((i) =>
    allowedProducts(i.ingredient, p).some((x) => onSpecial(x)),
  ).length;
  return hits / recipe.ingredients.length;
}

function pantryFraction(recipe: DemoRecipe, pantry: Record<string, number>): number {
  const hits = recipe.ingredients.filter((i) => (pantry[i.ingredient] ?? 0) > 0).length;
  return hits / recipe.ingredients.length;
}

function scoreRecipe(recipe: DemoRecipe, p: DemoProfile, pantry: Record<string, number>): number {
  const proteinDensity = (recipe.per_serve.protein_g / Math.max(recipe.per_serve.kcal, 1)) * 100;
  return 2.0 * dealFraction(recipe, p) + 1.0 * pantryFraction(recipe, pantry) + 0.25 * proteinDensity;
}

function dailyAvg(meals: PlannedMeal[], nDays: number): Macros {
  const tot = { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };
  for (const m of meals) {
    const ps = RECIPE_BY_ID.get(m.recipe_id)?.per_serve;
    if (!ps) continue;
    for (const k of Object.keys(tot) as (keyof typeof tot)[]) tot[k] += ps[k] * m.servings;
  }
  const n = Math.max(nDays, 1);
  return {
    kcal: pyRound(tot.kcal / n),
    protein_g: pyRound(tot.protein_g / n),
    carbs_g: pyRound(tot.carbs_g / n),
    fat_g: pyRound(tot.fat_g / n),
  };
}

function planMeals(
  profile: DemoProfile,
  pantry: Record<string, number>,
  days = 7,
  excludeRecipes: string[] = [],
  includeRecipes: string[] = [],
): MealPlan {
  const targets = nutritionTargets(profile);
  const exclude = new Set(excludeRecipes);
  const include = includeRecipes.filter((r) => RECIPE_BY_ID.has(r));
  const dayNames = DAYS.slice(0, Math.max(1, Math.min(days, 7)));

  const candidates = new Map<string, DemoRecipe[]>();
  for (const mealType of profile.meals_per_day) {
    const pool = RECIPES.filter(
      (r) => r.meal_type === mealType && !exclude.has(r.id) && recipeOk(r, profile),
    ).sort((a, b) => {
      const ia = include.includes(a.id) ? 0 : 1;
      const ib = include.includes(b.id) ? 0 : 1;
      if (ia !== ib) return ia - ib;
      const s = scoreRecipe(b, profile, pantry) - scoreRecipe(a, profile, pantry);
      if (s !== 0) return s;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
    candidates.set(mealType, pool);
  }

  const uses = new Map<string, number>();
  const meals: PlannedMeal[] = [];
  const previous = new Map<string, string>();
  for (const day of dayNames) {
    const dayMeals: { mealType: string; recipe: DemoRecipe }[] = [];
    for (const mealType of profile.meals_per_day) {
      const pool = candidates.get(mealType) ?? [];
      if (!pool.length) continue;
      const choice =
        pool.find((r) => (uses.get(r.id) ?? 0) < MAX_USES_PER_WEEK && r.id !== previous.get(mealType)) ??
        pool.reduce((best, r) => ((uses.get(r.id) ?? 0) < (uses.get(best.id) ?? 0) ? r : best), pool[0]);
      uses.set(choice.id, (uses.get(choice.id) ?? 0) + 1);
      previous.set(mealType, choice.id);
      dayMeals.push({ mealType, recipe: choice });
    }
    const dayKcal = dayMeals.reduce((n, d) => n + d.recipe.per_serve.kcal, 0) || 1;
    const factor = Math.min(Math.max(targets.kcal / dayKcal, 0.75), 1.75);
    const servings = pyRound(factor / SERVING_STEP) * SERVING_STEP;
    for (const { mealType, recipe } of dayMeals) {
      meals.push({
        day,
        meal_type: mealType as PlannedMeal["meal_type"],
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        servings,
      });
    }
  }
  return {
    days: dayNames,
    meals,
    daily_avg: dailyAvg(meals, dayNames.length),
    targets: { kcal: targets.kcal, protein_g: targets.protein_g, note: targets.note },
  };
}

// ---------- basket (domain/basket.py) ----------

function fmtQty(q: number, unit: string): string {
  if (unit === "g" || unit === "ml") return `${gFmt(q)} ${unit}`;
  const n = Math.ceil(q);
  return unit === "slice" ? `${n} slice${n !== 1 ? "s" : ""}` : String(n);
}

function packLabel(p: DemoProduct): string {
  if (p.unit === "g" || p.unit === "ml") {
    return p.pack_size >= 1000
      ? `${gFmt(p.pack_size / 1000)} ${p.unit === "g" ? "kg" : "L"}`
      : `${gFmt(p.pack_size)} ${p.unit}`;
  }
  if (p.pack_size === 1) return "each";
  return `${gFmt(p.pack_size)} ${p.unit === "slice" ? "slices" : "pack"}`;
}

function pickPack(candidates: DemoProduct[], need: number): { product: DemoProduct; packs: number } {
  const cost = (p: DemoProduct): [number, number] => {
    const packs = Math.ceil(need / p.pack_size);
    return [packs * effectivePrice(p), packs * p.pack_size - need];
  };
  let best = candidates[0];
  for (const c of candidates) {
    const [cb, wb] = cost(c);
    const [bb, bw] = cost(best);
    if (cb < bb || (cb === bb && wb < bw)) best = c;
  }
  return { product: best, packs: Math.ceil(need / best.pack_size) };
}

function budgetTips(lines: BasketLine[], total: number, budget: number | null): string[] {
  if (budget === null || total <= budget) return [];
  const over = total - budget;
  const tips = [`This shop is $${over.toFixed(2)} over your $${budget.toFixed(0)} budget.`];
  const bulk = lines
    .filter((ln) => ln.used_fraction < 0.5)
    .sort((a, b) => b.line_total - a.line_total)
    .slice(0, 3);
  for (const ln of bulk) {
    tips.push(
      `${ln.name} ($${ln.line_total.toFixed(2)}): only ${Math.round(ln.used_fraction * 100)}% is used this week, ` +
        "so skip it if you can make do, or swap the meals that need it.",
    );
  }
  const pricey = lines.reduce< BasketLine | null>(
    (best, ln) => (!best || ln.line_total > best.line_total ? ln : best),
    null,
  );
  if (pricey && !bulk.includes(pricey)) {
    tips.push(
      `Biggest single cost: ${pricey.name} ($${pricey.line_total.toFixed(2)}). ` +
        "Swapping some of those meals would save the most.",
    );
  }
  return tips;
}

function buildBasket(
  profile: DemoProfile,
  pantry: Record<string, number>,
  mealPlan: MealPlan,
): Basket {
  const need = new Map<string, number>();
  for (const m of mealPlan.meals) {
    const recipe = RECIPE_BY_ID.get(m.recipe_id);
    if (!recipe) continue;
    for (const ing of recipe.ingredients) {
      need.set(ing.ingredient, (need.get(ing.ingredient) ?? 0) + ing.qty * m.servings);
    }
  }

  const lines: BasketLine[] = [];
  const fromPantry: string[] = [];
  const unavailable: string[] = [];
  for (const ing of [...need.keys()].sort()) {
    const unit = ING_BY_KEY.get(ing)?.unit ?? "";
    const remaining = pyRound2((need.get(ing) ?? 0) - (pantry[ing] ?? 0));
    if (remaining <= 0) {
      fromPantry.push(ING_BY_KEY.get(ing)?.name ?? ing);
      continue;
    }
    const candidates = allowedProducts(ing, profile);
    if (!candidates.length) {
      unavailable.push(ING_BY_KEY.get(ing)?.name ?? ing);
      continue;
    }
    const preferred = profile.preferred_brands[ing];
    const preferredPool = preferred ? candidates.filter((c) => c.brand === preferred) : [];
    let product: DemoProduct;
    let packs: number;
    let reason: string;
    if (preferredPool.length) {
      ({ product, packs } = pickPack(preferredPool, remaining));
      reason = `Your preferred brand (${preferred})`;
      if (onSpecial(product)) reason += ", on special this week";
    } else {
      ({ product, packs } = pickPack(candidates, remaining));
      if (onSpecial(product)) {
        reason = `Weekly special, saves $${((product.price - (product.special_price ?? product.price)) * packs).toFixed(2)}`;
      } else {
        reason = `Best value for ${fmtQty(remaining, unit)} needed`;
      }
      if (pantry[ing]) reason += ` (pantry covers ${fmtQty(pantry[ing], unit)})`;
    }
    const saving = (product.price - effectivePrice(product)) * packs;
    lines.push({
      product_id: product.id,
      name: product.name,
      brand: product.brand,
      ingredient: ing,
      packs,
      unit_price: effectivePrice(product),
      line_total: pyRound2(packs * effectivePrice(product)),
      on_special: onSpecial(product),
      saving: pyRound2(saving),
      needed_qty: remaining,
      unit,
      used_fraction: pyRound2(remaining / (packs * product.pack_size)),
      pack_label: packLabel(product),
      was_price: onSpecial(product) ? product.price : null,
      reason,
    });
  }

  const total = pyRound2(lines.reduce((n, l) => n + l.line_total, 0));
  const budget = profile.weekly_budget;
  return {
    lines,
    total,
    total_saving: pyRound2(lines.reduce((n, l) => n + l.saving, 0)),
    specials_used: lines.filter((l) => l.on_special).length,
    covered_by_pantry: fromPantry,
    unavailable,
    budget,
    within_budget: budget === null ? null : total <= budget,
    tips: budgetTips(lines, total, budget),
  };
}

// ---------- workouts (domain/workouts.py) ----------

const LEVELS = ["beginner", "intermediate", "advanced"];
const TEMPLATES: Record<string, [string, string[]]> = {
  lower: ["Lower body + core", ["quads", "glutes", "hamstrings"]],
  upper: ["Upper body + core", ["chest", "back", "shoulders", "triceps", "biceps"]],
  conditioning: ["Conditioning + core", ["cardio"]],
  full: ["Full body + mobility", ["quads", "chest", "back", "glutes"]],
  recovery: ["Core + mobility (recovery)", []],
};
const ROTATION = ["lower", "upper", "conditioning", "full", "upper", "lower"];

function planWorkouts(p: DemoProfile): WorkoutPlan {
  const pool = EXERCISES.filter(
    (e) => LEVELS.indexOf(e.level) <= LEVELS.indexOf(p.training.level) && p.training.equipment.includes(e.equipment),
  );
  const core = pool.filter((e) => e.type === "core");
  const mobility = pool.filter((e) => e.type === "mobility");
  const perSession = Math.max(3, Math.min(8, Math.floor(p.training.session_minutes / 7)));
  const coreCount = p.training.focus.includes("core") ? 2 : 1;

  const blocked = new Set([...p.training.unavailable_days, ...p.training.sport_days]);
  const free = DAYS.filter((d) => !blocked.has(d));
  const n = Math.min(p.training.days_per_week, free.length);
  const days: string[] = [];
  if (n > 0) {
    const step = free.length / n;
    for (let i = 0; i < n; i++) days.push(free[Math.floor(i * step)]);
  }

  const dayBeforeSport = new Set(p.training.sport_days.map((s) => DAYS[(DAYS.indexOf(s) - 1 + 7) % 7]));
  const dayAfterSport = new Set(p.training.sport_days.map((s) => DAYS[(DAYS.indexOf(s) + 1) % 7]));
  const heavySportWeek = p.training.sport_days.length >= 3;
  const sessions: WorkoutPlan["sessions"] = [];
  let recoveryDone = false;
  const rotate = <T,>(arr: T[], i: number): T[] => {
    if (!arr.length) return [];
    const k = i % arr.length;
    return [...arr.slice(k), ...arr.slice(0, k)];
  };
  days.forEach((day, i) => {
    let kind = ROTATION[i % ROTATION.length];
    if (dayBeforeSport.has(day) && (kind === "lower" || kind === "conditioning" || kind === "full")) kind = "upper";
    if (heavySportWeek && dayAfterSport.has(day) && !recoveryDone) {
      kind = "recovery";
      recoveryDone = true;
    }
    const [label, hints] = TEMPLATES[kind];
    let main: DemoExercise[] = [];
    if (kind === "recovery") main = [];
    else if (kind === "conditioning") main = pool.filter((e) => e.type === "cardio");
    else main = pool.filter((e) => e.type === "strength" && e.muscles.some((m) => hints.includes(m)));
    main = rotate(main, i);
    let chosen: DemoExercise[] = main.slice(0, perSession - coreCount);
    chosen = [...chosen, ...rotate(core, i).slice(0, coreCount)];
    if (kind === "full" && mobility.length) chosen.push(mobility[i % mobility.length]);
    if (kind === "recovery") chosen = [...rotate(core, i).slice(0, 3), ...mobility.slice(0, 3)];
    sessions.push({
      day,
      focus: label,
      exercises: chosen.map(
        (e): WorkoutExercise => ({
          exercise_id: e.id,
          name: e.name,
          prescription: e.prescription,
          video_query: e.video_query,
          video_id: e.video_id,
          video_title: e.video_title,
        }),
      ),
    });
  });

  const notes = [
    "Warm up for 5 minutes (easy cardio + dynamic stretches) before every session.",
    "Progress by adding 1-2 reps or a little weight each week while form stays clean.",
    "Visible abs depend mostly on body-fat level, so the meal plan matters as much as core work.",
    "Stop and get medical advice if an exercise causes pain (not just effort).",
  ];
  if (heavySportWeek) {
    notes.push(
      `You play ${p.training.sport_days.length} days a week, so sessions stay short and there's no extra ` +
        "conditioning. Sleep and recovery come first; skip a session if you're still sore.",
    );
  }
  if (p.training.sport_days.length) {
    notes.push(`No hard leg or conditioning work the day before ${p.training.sport_days.join(", ")} (sport day).`);
  }
  const sport = DAYS.filter((d) => p.training.sport_days.includes(d));
  const rest = DAYS.filter((d) => !days.includes(d) && !sport.includes(d));
  return { sessions, rest_days: rest, sport_days: sport, notes };
}

// ---------- videos (domain/videos.py, no-key behaviour) ----------

function searchLink(query: string): { title: string; url: string } {
  const q = encodeURIComponent(query).replace(/%20/g, "+");
  return { title: `YouTube search: ${query}`, url: `https://www.youtube.com/results?search_query=${q}` };
}

function findVideos(query: string): { query: string; videos: { title: string; url: string }[] } {
  const words = query.toLowerCase();
  // A query naming a known exercise gets its hand-checked video first.
  const ex = EXERCISES.find(
    (e) => words.includes(e.name.toLowerCase()) || e.video_query.split(" ").every((w) => words.includes(w)),
  );
  if (ex?.video_id) {
    return {
      query,
      videos: [
        { title: ex.video_title ?? ex.name, url: `https://www.youtube.com/watch?v=${ex.video_id}` },
        searchLink(query),
      ],
    };
  }
  return { query, videos: [searchLink(query)] };
}

// ---------- tools (tools.py, instant subset) ----------

interface InstantState {
  profile: DemoProfile;
  pantry: Record<string, number>;
  mealPlan: MealPlan | null;
  basket: Basket | null;
  workoutPlan: WorkoutPlan | null;
}

type ToolResult = { ok: boolean; data: Record<string, unknown> | null; error?: string };

function snapshot(state: InstantState): AppState {
  return {
    profile: { ...clone(state.profile) } as AppState["profile"],
    pantry: { ...state.pantry },
    meal_plan: state.mealPlan ? clone(state.mealPlan) : null,
    basket: state.basket ? clone(state.basket) : null,
    workout_plan: state.workoutPlan ? clone(state.workoutPlan) : null,
    targets: nutritionTargets(state.profile),
  };
}

function toolEvent(name: string, args: Record<string, unknown>, started: number, err?: string): ToolEvent {
  return { name, arguments: args, ok: !err, duration_ms: Date.now() - started, error: err ?? null };
}

function runTool(
  state: InstantState,
  name: string,
  args: Record<string, unknown>,
  intake: FoodEntryOut[],
): ToolResult {
  const t = nutritionTargets(state.profile);
  try {
    if (name === "update_profile") {
      const changes = args as {
        allergies?: string[];
        diet?: string;
        weekly_budget?: number;
        training_days_per_week?: number;
        sport_days?: string[];
      };
      // Same bounds as the Python ProfileUpdate model (tools.py); out-of-range
      // values are a tool error there, so they are one here too.
      if (changes.weekly_budget !== undefined && (changes.weekly_budget < 0 || changes.weekly_budget > 2000)) {
        throw new Error("Invalid arguments for update_profile: weekly_budget must be between 0 and 2000.");
      }
      if (
        changes.training_days_per_week !== undefined &&
        (changes.training_days_per_week < 1 || changes.training_days_per_week > 6)
      ) {
        throw new Error("Invalid arguments for update_profile: training_days_per_week must be between 1 and 6.");
      }
      const updated = Object.keys(args).sort();
      const next = clone(state.profile);
      if (changes.allergies !== undefined) next.allergies = changes.allergies;
      if (changes.diet !== undefined) next.diet = changes.diet as DemoProfile["diet"];
      if (changes.weekly_budget !== undefined) next.weekly_budget = changes.weekly_budget;
      if (changes.training_days_per_week !== undefined) {
        next.training = { ...next.training, days_per_week: changes.training_days_per_week };
      }
      if (changes.sport_days !== undefined) {
        next.training = { ...next.training, sport_days: changes.sport_days };
      }
      state.profile = next;
      state.mealPlan = state.basket = state.workoutPlan = null;
      return {
        ok: true,
        data: {
          updated,
          profile: { ...clone(state.profile), targets: nutritionTargets(state.profile) },
          note: "Existing plans were cleared because the profile changed.",
        },
      };
    }
    if (name === "create_meal_plan") {
      const plan = planMeals(state.profile, state.pantry, 7);
      if (!plan.meals) throw new Error("No recipes fit this profile (check allergies, diet, dislikes and max prep time).");
      state.mealPlan = plan;
      state.basket = null;
      const byDay: Record<string, string[]> = {};
      for (const m of plan.meals) {
        (byDay[m.day] ??= []).push(`${m.meal_type}: ${m.recipe_name} x${gFmt(m.servings)}`);
      }
      return { ok: true, data: { targets: plan.targets, daily_avg: plan.daily_avg, plan: byDay } };
    }
    if (name === "build_shopping_basket") {
      if (!state.mealPlan) throw new Error("No meal plan yet. Create a meal plan before building the basket.");
      const basket = buildBasket(state.profile, state.pantry, state.mealPlan);
      const problems = basketViolations(
        basket.lines.map((l) => l.product_id),
        state.profile,
      );
      if (problems.length) throw new Error("Basket failed safety checks: " + problems.join("; "));
      state.basket = basket;
      return {
        ok: true,
        data: {
          total: basket.total,
          total_saving: basket.total_saving,
          specials_used: basket.specials_used,
          budget: basket.budget,
          within_budget: basket.within_budget,
          tips: basket.tips,
          covered_by_pantry: basket.covered_by_pantry,
          unavailable: basket.unavailable,
          lines: basket.lines.map((ln) => `${ln.packs} x ${ln.name} $${ln.line_total.toFixed(2)} (${ln.reason})`),
        },
      };
    }
    if (name === "create_workout_plan") {
      const plan = planWorkouts(state.profile);
      if (!plan.sessions.length) throw new Error("No training days are available. Ask the user which days they can train.");
      state.workoutPlan = plan;
      const sessions: Record<string, { focus: string; exercises: string[] }> = {};
      for (const s of plan.sessions) {
        sessions[s.day] = {
          focus: s.focus,
          exercises: s.exercises.map((e) => `${e.name} (${e.prescription}) [${e.exercise_id}]`),
        };
      }
      return {
        ok: true,
        data: {
          sessions,
          rest_days: plan.rest_days,
          sport_days: plan.sport_days,
          notes: plan.notes,
          videos: "Every exercise has a hand-picked how-to video, shown in the Workouts tab.",
        },
      };
    }
    if (name === "find_exercise_videos") {
      const query = String(args.query ?? "");
      const found = findVideos(query);
      return { ok: true, data: { query: found.query, videos: found.videos } };
    }
    if (name === "search_products") {
      const pool: DemoProduct[] = [];
      for (const ing of INGREDIENTS) {
        for (const p of allowedProducts(ing.key, state.profile)) {
          if (onSpecial(p)) pool.push(p);
        }
      }
      return {
        ok: true,
        data: {
          products: pool.slice(0, 40).map((p) => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            pack: `${gFmt(p.pack_size)} ${p.unit}`,
            price: p.price,
            special_price: p.special_price,
          })),
        },
      };
    }
    if (name === "get_todays_intake") {
      const keys = ["kcal", "protein_g", "carbs_g", "fat_g"] as const;
      const eaten = Object.fromEntries(
        keys.map((k) => [k, Math.round(intake.reduce((n, e) => n + e[k], 0) * 10) / 10]),
      ) as Record<(typeof keys)[number], number>;
      const remaining = Object.fromEntries(
        keys.map((k) => [k, Math.round((t[k] - eaten[k]) * 10) / 10]),
      ) as Record<(typeof keys)[number], number>;
      return {
        ok: true,
        data: {
          logged_items: intake.length,
          eaten,
          targets: { kcal: t.kcal, protein_g: t.protein_g, carbs_g: t.carbs_g, fat_g: t.fat_g },
          remaining,
          entries: intake.map((e) => `${e.name} (${gFmt(e.grams)} g): ${e.kcal.toFixed(0)} kcal, ${e.protein_g.toFixed(0)} g protein`),
          note: intake.length
            ? "Logged by the user in the Macros tab (barcode scans and manual entries)."
            : "Nothing logged today yet. The user can scan a barcode or add food in the Macros tab.",
        },
      };
    }
    if (name === "get_profile") {
      return { ok: true, data: { ...clone(state.profile), targets: nutritionTargets(state.profile) } };
    }
    throw new Error(`Unknown tool '${name}'.`);
  } catch (e) {
    return { ok: false, data: null, error: (e as Error).message };
  }
}

// ---------- router (agent/providers/offline.py) ----------

const ALLERGENS: [string, string][] = [
  ["peanut", "peanut"],
  ["nut", "tree_nut"],
  ["dairy", "dairy"],
  ["lactose", "dairy"],
  ["gluten", "gluten"],
  ["egg", "egg"],
  ["fish", "fish"],
  ["seafood", "fish"],
  ["soy", "soy"],
  ["sesame", "sesame"],
];
const DAY_WORDS: Record<string, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

function videoQuery(t: string): string {
  const m = t.match(
    /(?:how (?:do|to) i do|how to do|show me how to do|video (?:for|of|on))\s+(?:a |an |the )?([a-z' -]+)/,
  );
  return ((m?.[1] ?? "").trim() || "beginner core workout") + " form";
}

interface PlannedCall {
  name: string;
  args: Record<string, unknown>;
}

function route(text: string): PlannedCall[] {
  const t = text.toLowerCase();
  const calls: PlannedCall[] = [];
  const update: Record<string, unknown> = {};
  const allergies = [...new Set(ALLERGENS.filter(([k]) => new RegExp(`allerg\\w*[^.]*\\b${k}`).test(t)).map(([, v]) => v))].sort();
  if (allergies.length) update.allergies = allergies;
  for (const diet of ["vegan", "vegetarian", "pescatarian"]) {
    if (new RegExp(`\\b(i'?m|i am|go|going|eat)\\b[^.]*\\b${diet}`).test(t)) update.diet = diet;
  }
  const budget = t.match(/budget[^0-9$]*\$?\s?(\d{2,4})|\$(\d{2,4})\s*(a|per)\s*week/);
  if (budget) update.weekly_budget = Number(budget[1] ?? budget[2]);
  const days = t.match(/(\d)\s*(days?|x|times)\s*(a|per)\s*week/);
  if (days) update.training_days_per_week = Number(days[1]);
  const sport = t.match(/(?:play|game|match)\w*[^.]*?\bon\s+(\w+)/);
  if (sport) {
    const d = DAY_WORDS[sport[1].slice(0, 3)];
    if (d) update.sport_days = [d];
  }
  if (Object.keys(update).length) calls.push({ name: "update_profile", args: update });

  const wantsShop = /shop|basket|grocer|shopping list|buy/.test(t);
  const wantsMeals = wantsShop || /meal|eat|food|diet plan|menu|recipes for the week/.test(t);
  const wantsWorkout = /workout|train|exercise|gym|abs|routine/.test(t);
  const wantsVideo = /video|how (do|to) i do|how to do|show me how|youtube/.test(t);
  const wantsDeals = /special|deal|on sale|discount/.test(t) && !wantsShop;

  const wantsIntake =
    /(left|remaining|so far|eaten|logged|today|intake|tracked)/.test(t) &&
    /(macro|calorie|kcal|protein|carb|fat|eat|food|intake|today)/.test(t) &&
    !/plan|shop|basket|week/.test(t);
  if (wantsIntake) return [{ name: "get_todays_intake", args: {} }];
  if (wantsVideo) calls.push({ name: "find_exercise_videos", args: { query: videoQuery(t) } });
  else if (wantsWorkout) calls.push({ name: "create_workout_plan", args: {} });
  if (wantsMeals) calls.push({ name: "create_meal_plan", args: { days: 7 } });
  if (wantsShop) calls.push({ name: "build_shopping_basket", args: {} });
  if (wantsDeals) calls.push({ name: "search_products", args: { specials_only: true } });
  if (!calls.length && /profile|target|calorie|protein|macro/.test(t)) {
    calls.push({ name: "get_profile", args: {} });
  }
  return calls;
}

// ---------- reply composition (offline.py _compose_reply) ----------

function compose(results: { name: string; data: Record<string, unknown> | null; error?: string }[]): string {
  const parts: string[] = [];
  for (const r of results) {
    if (r.error || !r.data) {
      parts.push(`I hit a problem: ${r.error ?? "unknown error"}`);
      continue;
    }
    const d = r.data;
    if (r.name === "update_profile") {
      parts.push(`Updated your profile (${(d.updated as string[]).join(", ")}).`);
    } else if (r.name === "create_meal_plan") {
      const t = d.targets as { kcal: number; protein_g: number };
      const a = d.daily_avg as Macros;
      parts.push(
        `Your 7-day meal plan averages ${a.kcal.toFixed(0)} kcal and ${a.protein_g.toFixed(0)} g protein a day ` +
          `(target ${t.kcal} kcal, ${t.protein_g} g protein), favouring this week's specials.`,
      );
    } else if (r.name === "build_shopping_basket") {
      let s =
        `Your basket comes to $${(d.total as number).toFixed(2)} with ${d.specials_used} specials saving ` +
        `$${(d.total_saving as number).toFixed(2)}.`;
      const covered = d.covered_by_pantry as string[];
      if (covered.length) s += ` Already in your pantry: ${covered.join(", ")}.`;
      if (d.within_budget === false) s += " " + (d.tips as string[]).slice(0, 2).join(" ");
      parts.push(s);
    } else if (r.name === "create_workout_plan") {
      const sessions = d.sessions as Record<string, { focus: string }>;
      const days = Object.entries(sessions)
        .map(([day, v]) => `${day} (${v.focus})`)
        .join(", ");
      parts.push(`Workout plan: ${days}. Rest days: ${(d.rest_days as string[]).join(", ")}.`);
    } else if (r.name === "find_exercise_videos") {
      const v = (d.videos as { url: string }[])[0];
      parts.push(`Here's a how-to for ${d.query}: ${v.url}`);
    } else if (r.name === "search_products") {
      const deals = (d.products as { name: string; special_price: number; price: number }[])
        .slice(0, 6)
        .map((p) => `${p.name} $${p.special_price.toFixed(2)} (was $${p.price.toFixed(2)})`);
      parts.push("This week's specials: " + deals.join("; ") + ".");
    } else if (r.name === "get_todays_intake") {
      if (!(d.logged_items as number)) {
        parts.push(d.note as string);
      } else {
        const e = d.eaten as Macros;
        const left = d.remaining as Macros;
        parts.push(
          `Today so far: ${e.kcal.toFixed(0)} kcal, ${e.protein_g.toFixed(0)} g protein, ` +
            `${e.carbs_g.toFixed(0)} g carbs, ${e.fat_g.toFixed(0)} g fat. Left for today: ` +
            `${Math.max(left.kcal, 0).toFixed(0)} kcal and ${Math.max(left.protein_g, 0).toFixed(0)} g protein.`,
        );
      }
    } else if (r.name === "get_profile") {
      const t = (d.targets as Targets);
      parts.push(`Your daily targets are about ${t.kcal} kcal and ${t.protein_g} g protein. ${t.note}`);
    }
  }
  return parts.join(" ") || "Done.";
}

// ---------- backend ----------

function freshState(): InstantState {
  return {
    profile: clone(DEMO_PROFILE),
    pantry: { ...DEMO_PANTRY },
    mealPlan: null,
    basket: null,
    workoutPlan: null,
  };
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function restore(): InstantState {
  try {
    const raw = read(SAVE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw) as InstantState;
    if (!saved?.profile?.name || !saved.profile.training) return freshState();
    return {
      profile: { ...clone(DEMO_PROFILE), ...saved.profile, training: { ...clone(DEMO_PROFILE.training), ...saved.profile.training } },
      pantry: saved.pantry ?? { ...DEMO_PANTRY },
      mealPlan: saved.mealPlan ?? null,
      basket: saved.basket ?? null,
      workoutPlan: saved.workoutPlan ?? null,
    };
  } catch {
    return freshState();
  }
}

let traceSeq = 0;

export function createInstantBackend(): Backend {
  let state = restore();
  const persist = () => store(SAVE_KEY, JSON.stringify(state));

  return {
    kind: "browser",
    start(progress) {
      progress("Starting the instant demo…");
      return Promise.resolve({ state: snapshot(state), turns: [] });
    },
    describe: () => Promise.resolve({ provider: "instant-demo", model: "no download" }),
    async chat(message, intake) {
      const started = Date.now();
      const calls = route(message);
      const events: ToolEvent[] = [];
      const results: { name: string; data: Record<string, unknown> | null; error?: string; ok: boolean }[] = [];
      for (const c of calls) {
        const t0 = Date.now();
        const res = runTool(state, c.name, c.args, intake ?? []);
        events.push(toolEvent(c.name, c.args, t0, res.ok ? undefined : res.error));
        results.push({ name: c.name, data: res.data, error: res.error, ok: res.ok });
      }
      const reply =
        results.length > 0
          ? compose(results)
          : "I can build a weekly meal plan, a deal-aware shopping basket from it, and a workout plan with " +
            "how-to videos. Tell me your goal, any allergies, your budget and which days you train.";
      persist();
      return {
        reply,
        tool_events: events,
        usage: { input_tokens: 0, output_tokens: 0 },
        est_cost_usd: null,
        latency_ms: Date.now() - started,
        flags: ["instant_demo"],
        trace: { trace_id: `instant-${++traceSeq}`, spans: [] },
        state: snapshot(state),
      };
    },
    async reset() {
      state = freshState();
      store(SAVE_KEY, null);
      return { state: snapshot(state), turns: [] };
    },
  };
}
