# TypeScript Lessons

Self-checking TypeScript exercises, organized by topic. Each lesson file contains the exercise prompts (in Ukrainian) followed by solutions. The solutions check themselves:

- **Runtime:** `assert` from `node:assert/strict`. A lesson fails if any assertion throws.
- **Compile time:** `// @ts-expect-error` on code that must not type-check. `npm run check` fails if the expected error is missing.

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs every lesson in its own process and reports ✔/✖ per lesson |
| `npm run check` | Type-checks all of `src/` |
| `npm start` | Runs all lessons in one process, in order (stops at the first failure) |
| `npm run dev` | Same as `npm start`, re-running on file changes |
| `npx tsx src/05-generics/03-generic-types.ts` | Runs a single lesson |
| `npx tsx src/05-generics` | Runs a single topic |

## Structure

```
src/
├── index.ts                  # imports every topic
├── utils/banner.ts           # prints each lesson's header
└── NN-topic/
    ├── index.ts              # imports every lesson in the topic
    └── NN-lesson-name.ts     # one difficulty level, 5 exercises
```

Every topic has two rounds of four levels (basics → intermediate → advanced → backend practice): lessons 01–04 hold exercises 1–20, and lessons 05–08 hold exercises 21–40.

Each exercise is a `// #region N. Title` … `// #endregion` block: the prompt as a comment, then the solution. In VS Code, **Ctrl+K Ctrl+8** folds all regions (so only the exercise titles are visible) and **Ctrl+K Ctrl+9** unfolds them.

## Topics and progress

A lesson is checked when its exercises are written and it passes both `npm test` and `npm run check`.

### 01 — Interfaces

- [x] [00-intro](src/01-interfaces/00-intro.ts): interface vs type, first examples
- [x] [01-basics](src/01-interfaces/01-basics.ts): exercises 1–5
- [x] [02-contracts](src/01-interfaces/02-contracts.ts): exercises 6–10
- [x] [03-advanced](src/01-interfaces/03-advanced.ts): exercises 11–16
- [ ] [04-backend-practice](src/01-interfaces/04-backend-practice.ts): exercises 17–20 (all code is commented out)
- [x] [05-basics-review](src/01-interfaces/05-basics-review.ts): exercises 21–25
- [x] [06-contracts-review](src/01-interfaces/06-contracts-review.ts): exercises 26–30
- [x] [07-advanced-review](src/01-interfaces/07-advanced-review.ts): exercises 31–35
- [x] [08-backend-practice](src/01-interfaces/08-backend-practice.ts): exercises 36–40
- [x] [09-final-project](src/01-interfaces/09-final-project.ts): customers, products and orders on top of a generic repository

### 02 — Type Aliases

- [x] [01-basics](src/02-type-aliases/01-basics.ts): exercises 1–5
- [x] [02-union-tuple-intersection](src/02-type-aliases/02-union-tuple-intersection.ts): exercises 6–10
- [x] [03-narrowing-and-generics](src/02-type-aliases/03-narrowing-and-generics.ts): exercises 11–15
- [x] [04-backend-practice](src/02-type-aliases/04-backend-practice.ts): exercises 16–20
- [x] [05-basics-review](src/02-type-aliases/05-basics-review.ts): exercises 21–25
- [x] [06-union-intersection](src/02-type-aliases/06-union-intersection.ts): exercises 26–30
- [x] [07-functions-and-generics](src/02-type-aliases/07-functions-and-generics.ts): exercises 31–35
- [x] [08-backend-practice](src/02-type-aliases/08-backend-practice.ts): exercises 36–40

### 03 — Union & Intersection Types

- [x] [01-basics](src/03-union-intersection/01-basics.ts): exercises 1–5
- [x] [02-object-unions](src/03-union-intersection/02-object-unions.ts): exercises 6–10
- [x] [03-discriminated-unions](src/03-union-intersection/03-discriminated-unions.ts): exercises 11–15
- [x] [04-backend-practice](src/03-union-intersection/04-backend-practice.ts): exercises 16–20
- [x] [05-basics-review](src/03-union-intersection/05-basics-review.ts): exercises 21–25
- [x] [06-object-unions-review](src/03-union-intersection/06-object-unions-review.ts): exercises 26–30
- [x] [07-discriminated-unions-never](src/03-union-intersection/07-discriminated-unions-never.ts): exercises 31–35
- [ ] [08-backend-practice](src/03-union-intersection/08-backend-practice.ts): exercises 36–40 (36 has only a title, with no prompt or solution)

### 04 — Type Narrowing & Type Guards

- [x] [01-basic-narrowing](src/04-narrowing-type-guards/01-basic-narrowing.ts): exercises 1–5
- [x] [02-object-narrowing](src/04-narrowing-type-guards/02-object-narrowing.ts): exercises 6–10
- [x] [03-custom-type-guards](src/04-narrowing-type-guards/03-custom-type-guards.ts): exercises 11–15
- [x] [04-backend-practice](src/04-narrowing-type-guards/04-backend-practice.ts): exercises 16–20
- [x] [05-basic-narrowing-review](src/04-narrowing-type-guards/05-basic-narrowing-review.ts): exercises 21–25
- [x] [06-custom-type-guards-review](src/04-narrowing-type-guards/06-custom-type-guards-review.ts): exercises 26–30
- [x] [07-runtime-validation](src/04-narrowing-type-guards/07-runtime-validation.ts): exercises 31–35
- [x] [08-backend-practice](src/04-narrowing-type-guards/08-backend-practice.ts): exercises 36–40

### 05 — Generics

- [x] [01-basics](src/05-generics/01-basics.ts): exercises 1–5
- [x] [02-constraints-keyof](src/05-generics/02-constraints-keyof.ts): exercises 6–10
- [x] [03-generic-types](src/05-generics/03-generic-types.ts): exercises 11–15
- [x] [04-backend-practice](src/05-generics/04-backend-practice.ts): exercises 16–20
- [x] [05-generic-functions](src/05-generics/05-generic-functions.ts): exercises 21–25
- [x] [06-constraints-indexed-access](src/05-generics/06-constraints-indexed-access.ts): exercises 26–30
- [x] [07-advanced-generics](src/05-generics/07-advanced-generics.ts): exercises 31–35
- [x] [08-backend-practice](src/05-generics/08-backend-practice.ts): exercises 36–40
- [x] [09-generic-functions-collections](src/05-generics/09-generic-functions-collections.ts): exercises 41–44
- [x] [10-constraints-keyof-indexed-access](src/05-generics/10-constraints-keyof-indexed-access.ts): exercises 46–50
- [x] [11-generic-types-interfaces](src/05-generics/11-generic-types-interfaces.ts): exercises 51–55
- [ ] [12-generic-classes](src/05-generics/12-generic-classes.ts): exercises 56–60 (56 is empty)
- [x] [13-async-generics](src/05-generics/13-async-generics.ts): exercises 61–65
- [ ] [14-conditional-infer-mapped-types](src/05-generics/14-conditional-infer-mapped-types.ts): exercises 66–70 (66–70 are empty)
- [x] [15-advanced-backend-generics](src/05-generics/15-advanced-backend-generics.ts): exercises 71–75
- [x] [16-backend-mini-projects](src/05-generics/16-backend-mini-projects.ts): exercises 76–80

### 06 — Utility Types

- [x] [01-basics](src/06-utility-types/01-basics.ts): exercises 1–5
- [ ] [02-combining-and-record](src/06-utility-types/02-combining-and-record.ts): exercises 6–10 (6–8 lack the required @ts-expect-error checks; the one in 7 is commented out)
- [ ] [03-union-and-function-types](src/06-utility-types/03-union-and-function-types.ts): exercises 11–15 (12 has no tests)
- [x] [04-backend-practice](src/06-utility-types/04-backend-practice.ts): exercises 16–20
- [ ] [05-pick-omit-partial-record](src/06-utility-types/05-pick-omit-partial-record.ts): exercises 21–25 (empty; same exercises as 05-pick-omit-partial-required)
- [x] [05-pick-omit-partial-required](src/06-utility-types/05-pick-omit-partial-required.ts): exercises 21–25
- [x] [06-record-and-combining](src/06-utility-types/06-record-and-combining.ts): exercises 26–30
- [x] [07-extract-exclude-returntype-awaited](src/06-utility-types/07-extract-exclude-returntype-awaited.ts): exercises 31–35
- [x] [08-backend-practice-review](src/06-utility-types/08-backend-practice-review.ts): exercises 36–40

### 07 — Mapped Types

- [ ] [01-basics](src/07-mapped-types/01-basics.ts): exercises 1–5 (1–3 lack the required @ts-expect-error checks)
- [ ] [02-conditional-types](src/07-mapped-types/02-conditional-types.ts): exercises 6–10 (6 has types only, no tests)
- [x] [03-template-literal-types](src/07-mapped-types/03-template-literal-types.ts): exercises 11–15
- [x] [04-key-remapping](src/07-mapped-types/04-key-remapping.ts): exercises 16–20
- [x] [05-pick-omit-partial-record](src/07-mapped-types/05-pick-omit-partial-record.ts): exercises 21–25
- [x] [06-combining-types-backend](src/07-mapped-types/06-combining-types-backend.ts): exercises 26–30
- [x] [07-async-api-contracts](src/07-mapped-types/07-async-api-contracts.ts): exercises 31–35
- [x] [08-backend-practice](src/07-mapped-types/08-backend-practice.ts): exercises 36–40

### 08 — as const & satisfies

- [x] [01-basics](src/08-as-const-satisfies/01-basics.ts): exercises 1–5
- [x] [02-backend-practice](src/08-as-const-satisfies/02-backend-practice.ts): exercises 6–10

### 09 — Function Overloads

- [x] [01-basics](src/09-function-overloads/01-basics.ts): exercises 1–5
- [x] [02-backend-contracts](src/09-function-overloads/02-backend-contracts.ts): exercises 6–10

### 10 — Structural Typing & Data Validation

- [ ] [01-structural-typing-and-validation](src/10-structural-typing-validation/01-structural-typing-and-validation.ts): exercises 1–5 (1, 2 and 5 lack the required compile-time checks)
- [x] [02-safe-backend-contracts](src/10-structural-typing-validation/02-safe-backend-contracts.ts): exercises 6–10

### 11 — Decorators

- [ ] [01-basic-decorators](src/11-decorators/01-basic-decorators.ts): exercises 1–5 (solutions are written, but there are no runtime tests)
- [x] [02-backend-scenarios](src/11-decorators/02-backend-scenarios.ts): exercises 6–10
