# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A personal TypeScript learning workspace: self-checking exercise files organized by topic. It's not an application or a library. Exercises check themselves with `node:assert/strict` at runtime and with `// @ts-expect-error` at compile time. There is no linter.

The exercise prompts inside lesson files are in Ukrainian. They are the user's course material, so don't translate or rewrite them.

Some lessons intentionally fail (`npm test` ✖, or `npm run check` errors): they're unfinished exercises the user is working on. Don't "fix" a solution unless asked. Point out the problem instead.

## Commands

- `npm test`: runs each lesson file (`src/**/NN-*.ts`) in its own process via `tsx --test`, with ✔/✖ per lesson. This is the main way to see which lessons pass.
- `npm run check`: `tsc --noEmit` over `src/`. This verifies the compile-time exercises; an unused `@ts-expect-error` is an error.
- `npm start` / `npm run dev`: run everything through `src/index.ts` in one process. Stops at the first failing lesson.
- Single lesson: `npx tsx src/05-generics/03-generic-types.ts`

## Structure

- `src/NN-topic/NN-name.ts`: one lesson. Topic folders are numbered in study order (interfaces → type aliases → union/intersection → narrowing → generics).
- Each topic has two rounds of four levels (basics → intermediate → advanced → backend practice): lessons 01–04 hold exercises 1–20, and 05–08 hold exercises 21–40. File names come from each file's `// Рівень N — …` header.
- `src/NN-topic/index.ts` only imports that topic's lessons in order, and `src/index.ts` only imports the topics. When you add a lesson or a topic, add its import there too.
- `src/01-interfaces/00-intro.ts` holds the first examples and the interface vs type notes. `09-final-project.ts` is the interfaces capstone.
- New lessons are created from pasted exercise text with the project skill `/new-lesson` (`.claude/skills/new-lesson/SKILL.md`).
- `README.md` holds the per-lesson progress checklist. Update it when a lesson's status changes.
- `.history/` holds VS Code Local History snapshots and is gitignored. Ignore it, and never import from it (VS Code auto-import has done that before).

## Lesson file conventions

- Each lesson has `export {};` so that it's a module and top-level names don't clash between files. Lessons don't import from each other; the only shared code is `src/utils/`.
- Each lesson prints its header with `banner(import.meta.url)` from `src/utils/banner.ts`. The header text comes from the file path, so never hand-write lesson numbers.
- Each exercise is wrapped in `// #region N. Title` … `// #endregion` (VS Code folds these). The prompt sits in a `/* … */` block right after the region line, with a "Що перевірити:" (what to check) section. The solution follows, inside the same region.
- Expected type errors use `// @ts-expect-error - <explanation>` on the line before the offending code.
- Prefer `assert` over `console.log` for checking results. Keep `console.log` for output that's part of the exercise itself (e.g. a simulated notification sender).

## TypeScript / runtime config

The package is `"type": "module"` (ESM), so top-level `await` works in lessons. `strict` is on. The target is ES2022, with `module: Preserve` and `moduleResolution: bundler`. The compiler is TypeScript 7, and `tsx` runs the code (no build output).
