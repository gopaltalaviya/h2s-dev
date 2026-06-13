import type { Diet, MealSlot } from '@/lib/schema';

/**
 * Seeded recipe dataset used by the deterministic mock engine and by the
 * budget down-scaling logic. Costs are per-serving estimates in a generic
 * currency unit. `tags` drives diet/allergy filtering.
 *
 * Keep this data pure (no logic) so it is trivially testable and reusable.
 */

export interface RecipeIngredient {
  name: string;
  qty: number;
  unit: string;
  /** Estimated cost per serving for this ingredient. */
  costPerServing: number;
  /** Optional cheaper swap used by budget down-scaling. */
  substitution?: { swap: string; reason: string; costPerServing: number };
}

export interface Recipe {
  id: string;
  name: string;
  slot: MealSlot;
  /** Diets this recipe is compatible with. */
  diets: Diet[];
  /** Allergen keywords present (lowercased) for filtering. */
  allergens: string[];
  todos: string[];
  ingredients: RecipeIngredient[];
}

export const RECIPES: Recipe[] = [
  // ---------- Breakfast ----------
  {
    id: 'oatmeal-banana',
    name: 'Banana Oatmeal',
    slot: 'breakfast',
    diets: ['none', 'vegetarian', 'vegan', 'pescatarian'],
    allergens: ['gluten'],
    todos: ['Boil water or plant milk', 'Stir in oats and cook 5 min', 'Top with sliced banana'],
    ingredients: [
      { name: 'Rolled oats', qty: 0.5, unit: 'cup', costPerServing: 0.3 },
      { name: 'Banana', qty: 1, unit: 'each', costPerServing: 0.25 },
      {
        name: 'Plant milk',
        qty: 1,
        unit: 'cup',
        costPerServing: 0.4,
        substitution: { swap: 'Water', reason: 'Cheaper, still creamy with oats', costPerServing: 0 },
      },
    ],
  },
  {
    id: 'veggie-scramble',
    name: 'Veggie Egg Scramble',
    slot: 'breakfast',
    diets: ['none', 'vegetarian', 'pescatarian'],
    allergens: ['egg'],
    todos: ['Whisk eggs', 'Sauté peppers and onion', 'Add eggs and scramble until set'],
    ingredients: [
      { name: 'Eggs', qty: 2, unit: 'each', costPerServing: 0.5 },
      { name: 'Bell pepper', qty: 0.5, unit: 'each', costPerServing: 0.45 },
      { name: 'Onion', qty: 0.25, unit: 'each', costPerServing: 0.15 },
    ],
  },
  {
    id: 'tofu-toast',
    name: 'Avocado & Tofu Toast',
    slot: 'breakfast',
    diets: ['vegan', 'vegetarian'],
    allergens: ['gluten', 'soy'],
    todos: ['Toast bread', 'Mash avocado', 'Pan-fry seasoned tofu and assemble'],
    ingredients: [
      { name: 'Whole-grain bread', qty: 2, unit: 'slice', costPerServing: 0.4 },
      {
        name: 'Avocado',
        qty: 0.5,
        unit: 'each',
        costPerServing: 0.9,
        substitution: { swap: 'Hummus', reason: 'Cheaper spread with protein', costPerServing: 0.35 },
      },
      { name: 'Firm tofu', qty: 0.25, unit: 'block', costPerServing: 0.5 },
    ],
  },

  // ---------- Lunch ----------
  {
    id: 'chickpea-salad',
    name: 'Chickpea Salad Bowl',
    slot: 'lunch',
    diets: ['none', 'vegetarian', 'vegan', 'pescatarian'],
    allergens: [],
    todos: ['Drain chickpeas', 'Chop cucumber and tomato', 'Toss with lemon and olive oil'],
    ingredients: [
      { name: 'Chickpeas', qty: 0.5, unit: 'cup', costPerServing: 0.4 },
      { name: 'Cucumber', qty: 0.5, unit: 'each', costPerServing: 0.3 },
      { name: 'Tomato', qty: 1, unit: 'each', costPerServing: 0.35 },
      {
        name: 'Olive oil',
        qty: 1,
        unit: 'tbsp',
        costPerServing: 0.25,
        substitution: { swap: 'Vegetable oil', reason: 'Lower cost cooking oil', costPerServing: 0.1 },
      },
    ],
  },
  {
    id: 'turkey-wrap',
    name: 'Turkey & Veg Wrap',
    slot: 'lunch',
    diets: ['none'],
    allergens: ['gluten'],
    todos: ['Lay out tortilla', 'Layer turkey, lettuce, tomato', 'Roll tightly and slice'],
    ingredients: [
      {
        name: 'Turkey breast',
        qty: 3,
        unit: 'oz',
        costPerServing: 1.5,
        substitution: { swap: 'Canned beans', reason: 'Cheaper protein source', costPerServing: 0.4 },
      },
      { name: 'Tortilla', qty: 1, unit: 'each', costPerServing: 0.35 },
      { name: 'Lettuce', qty: 0.5, unit: 'cup', costPerServing: 0.2 },
    ],
  },
  {
    id: 'tuna-rice',
    name: 'Tuna Rice Bowl',
    slot: 'lunch',
    diets: ['pescatarian', 'none'],
    allergens: ['fish'],
    todos: ['Cook rice', 'Flake canned tuna', 'Combine with soy sauce and scallion'],
    ingredients: [
      { name: 'Canned tuna', qty: 0.5, unit: 'can', costPerServing: 1.0 },
      { name: 'Rice', qty: 0.5, unit: 'cup', costPerServing: 0.25 },
      { name: 'Scallion', qty: 1, unit: 'stalk', costPerServing: 0.1 },
    ],
  },

  // ---------- Dinner ----------
  {
    id: 'lentil-curry',
    name: 'Red Lentil Curry',
    slot: 'dinner',
    diets: ['none', 'vegetarian', 'vegan', 'pescatarian'],
    allergens: [],
    todos: ['Sauté onion and spices', 'Add lentils and water', 'Simmer 20 min, serve with rice'],
    ingredients: [
      { name: 'Red lentils', qty: 0.5, unit: 'cup', costPerServing: 0.45 },
      { name: 'Onion', qty: 0.5, unit: 'each', costPerServing: 0.2 },
      { name: 'Curry spices', qty: 1, unit: 'tbsp', costPerServing: 0.2 },
      { name: 'Rice', qty: 0.5, unit: 'cup', costPerServing: 0.25 },
    ],
  },
  {
    id: 'chicken-stirfry',
    name: 'Chicken Veg Stir-Fry',
    slot: 'dinner',
    diets: ['none'],
    allergens: ['soy'],
    todos: ['Slice chicken', 'Stir-fry with mixed veg', 'Add sauce and serve over rice'],
    ingredients: [
      {
        name: 'Chicken thigh',
        qty: 4,
        unit: 'oz',
        costPerServing: 1.6,
        substitution: { swap: 'Tofu', reason: 'Cheaper plant protein', costPerServing: 0.6 },
      },
      { name: 'Mixed vegetables', qty: 1, unit: 'cup', costPerServing: 0.7 },
      { name: 'Soy sauce', qty: 1, unit: 'tbsp', costPerServing: 0.1 },
      { name: 'Rice', qty: 0.5, unit: 'cup', costPerServing: 0.25 },
    ],
  },
  {
    id: 'salmon-veg',
    name: 'Baked Salmon & Greens',
    slot: 'dinner',
    diets: ['pescatarian', 'none'],
    allergens: ['fish'],
    todos: ['Season salmon', 'Bake 15 min at 200C', 'Steam greens and plate'],
    ingredients: [
      {
        name: 'Salmon fillet',
        qty: 5,
        unit: 'oz',
        costPerServing: 2.8,
        substitution: { swap: 'Canned sardines', reason: 'Cheaper omega-3 source', costPerServing: 0.9 },
      },
      { name: 'Broccoli', qty: 1, unit: 'cup', costPerServing: 0.5 },
      { name: 'Lemon', qty: 0.25, unit: 'each', costPerServing: 0.15 },
    ],
  },
  {
    id: 'veggie-pasta',
    name: 'Tomato Veggie Pasta',
    slot: 'dinner',
    diets: ['none', 'vegetarian', 'vegan', 'pescatarian'],
    allergens: ['gluten'],
    todos: ['Boil pasta', 'Simmer tomato sauce with veg', 'Combine and season'],
    ingredients: [
      { name: 'Pasta', qty: 2, unit: 'oz', costPerServing: 0.4 },
      { name: 'Tomato sauce', qty: 0.5, unit: 'cup', costPerServing: 0.45 },
      { name: 'Zucchini', qty: 0.5, unit: 'each', costPerServing: 0.35 },
    ],
  },
];
