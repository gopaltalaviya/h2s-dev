# Cooking To-Do AI

An AI microservice + web app that generates a **personalized cooking to-do list**: meals organized by
**Breakfast / Lunch / Dinner**, a consolidated **grocery list**, **ingredient substitutions**, and
**budget-feasibility logic**.

Built with **Next.js (App Router) + TypeScript (strict) + Tailwind CSS**. The API route is the
microservice; it uses the **Anthropic Claude API** when a key is configured and falls back to a
**deterministic offline engine** otherwise.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

No API key is required — the app works out of the box using the built-in engine.

### Enable real AI generation (optional)

```bash
cp .env.example .env.local
# edit .env.local and set ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

The key is read **server-side only** (in `app/api/**`) and is never sent to the browser.

## Scripts

| Command             | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the dev server                     |
| `npm run build`     | Production build                         |
| `npm run typecheck` | `tsc --noEmit` (strict)                  |
| `npm run lint`      | ESLint (next core-web-vitals)            |
| `npm test`          | Run the vitest suite                     |
| `npm run format`    | Prettier                                 |

## API

`POST /api/generate`

```jsonc
// request
{
  "days": 3, "servings": 2, "budget": 40,
  "diet": "vegetarian",              // none | vegetarian | vegan | pescatarian
  "allergies": ["gluten"],
  "mealsPerDay": ["breakfast", "lunch", "dinner"]
}
```

Returns a `MealPlan`: `days[].meals[]` (with `todos`, `ingredients`, `substitutions`), a consolidated
`grocery[]`, `estimatedTotal`, `withinBudget`, `source` (`ai`|`mock`), and human-readable `notes`.

## How the priorities are met

This project was built against six ordered priorities. Mapping:

1. **Code quality** — TypeScript `strict` + `noUncheckedIndexedAccess`, ESLint + Prettier, small
   single-responsibility modules, all types derived from one zod schema (`lib/schema.ts`) via `z.infer`.
2. **Problem-statement alignment** — B/L/D plan, grocery list, substitutions, and budget logic each map
   to a dedicated module/component.
3. **Security** — API key server-side only (never `NEXT_PUBLIC_`); strict zod validation rejecting
   unknown keys; request body size cap; per-IP rate limiting; generic error messages (no internals
   leaked); security headers + CSP in `next.config.mjs`; all text rendered as React text (XSS-safe).
4. **Efficiency** — instant/free offline engine; fast `claude-haiku-4-5` model with bounded `max_tokens`;
   O(n) grocery aggregation; minimal client deps.
5. **Testing** — 35 vitest tests covering budget logic, grocery aggregation, schema validation, the
   deterministic engine, rate limiting, and the form component (React Testing Library).
6. **Accessibility** — semantic landmarks, skip link, labelled controls, `aria-live` status region,
   real keyboard-operable checkboxes, visible focus rings, WCAG-AA contrast, no color-only meaning,
   reduced-motion support.

## Architecture

```
app/                     UI pages + API route (the microservice)
  api/generate/route.ts  POST endpoint: rate-limit → validate → generate → return
components/               accessible React/Tailwind UI
lib/
  schema.ts              zod contract — single source of truth
  ai/{mock,anthropic,index,finalize}.ts   engines + shared finalize (grocery + budget)
  budget.ts grocery.ts rateLimit.ts storage.ts
data/recipes.ts          seeded recipe dataset (costs, diets, allergens, substitutions)
__tests__/               vitest unit + component tests
```

## Notes & scope

- "Subtitles" in the original brief was interpreted as **ingredient substitutions** (cooking context).
- Persistence is **localStorage** (plans + checked-off items survive refresh); no database, no auth, per
  the "simple app" scope.
- Rate limiting is **in-memory** (single instance; resets on restart) — sufficient for this scope; use a
  shared store (e.g. Redis) for multi-instance deployments.
