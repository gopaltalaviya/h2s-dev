import { z } from 'zod';

/**
 * Single source of truth for the request/response contract.
 * Both the mock engine and the real Claude engine MUST return data that
 * passes `MealPlanSchema` before it reaches the client, so the UI can rely
 * on a stable shape regardless of how the plan was produced.
 */

export const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner'] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

export const DIETS = ['none', 'vegetarian', 'vegan', 'pescatarian'] as const;
export type Diet = (typeof DIETS)[number];

/** Incoming request body for POST /api/generate. */
export const GenerateRequestSchema = z
  .object({
    days: z.number().int().min(1).max(7),
    servings: z.number().int().min(1).max(12),
    budget: z.number().positive().max(100_000),
    diet: z.enum(DIETS),
    // Cap allergy entries to keep prompts/inputs bounded.
    allergies: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    mealsPerDay: z.array(z.enum(MEAL_SLOTS)).min(1).max(3),
  })
  .strict(); // reject unknown keys (defense in depth)

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export const IngredientSchema = z
  .object({
    name: z.string().min(1).max(80),
    qty: z.number().nonnegative(),
    unit: z.string().max(20),
    estCost: z.number().nonnegative(),
  })
  .strict();
export type Ingredient = z.infer<typeof IngredientSchema>;

export const SubstitutionSchema = z
  .object({
    ingredient: z.string().min(1).max(80),
    swap: z.string().min(1).max(80),
    reason: z.string().min(1).max(160),
  })
  .strict();
export type Substitution = z.infer<typeof SubstitutionSchema>;

export const MealSchema = z
  .object({
    slot: z.enum(MEAL_SLOTS),
    name: z.string().min(1).max(120),
    todos: z.array(z.string().min(1).max(200)).min(1).max(20),
    ingredients: z.array(IngredientSchema).min(1).max(30),
    substitutions: z.array(SubstitutionSchema).max(10),
  })
  .strict();
export type Meal = z.infer<typeof MealSchema>;

export const DayPlanSchema = z
  .object({
    day: z.number().int().min(1).max(7),
    meals: z.array(MealSchema).min(1).max(3),
  })
  .strict();
export type DayPlan = z.infer<typeof DayPlanSchema>;

export const GroceryItemSchema = z
  .object({
    name: z.string().min(1).max(80),
    qty: z.number().nonnegative(),
    unit: z.string().max(20),
    estCost: z.number().nonnegative(),
  })
  .strict();
export type GroceryItem = z.infer<typeof GroceryItemSchema>;

export const MealPlanSchema = z
  .object({
    days: z.array(DayPlanSchema).min(1).max(7),
    grocery: z.array(GroceryItemSchema),
    estimatedTotal: z.number().nonnegative(),
    budget: z.number().positive(),
    withinBudget: z.boolean(),
    source: z.enum(['ai', 'mock']),
    notes: z.array(z.string().max(240)).max(10),
  })
  .strict();
export type MealPlan = z.infer<typeof MealPlanSchema>;
