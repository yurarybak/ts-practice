---
name: new-lesson
description: Create lesson files in this repo from pasted exercise text (Ukrainian prompts with "Рівень N — …", "N. Title", "Що перевірити"). Creates the file(s) in the right topic folder, wraps each exercise in #region, and wires up index.ts and README.md. Never writes solutions.
argument-hint: "[topic] <pasted exercise text>"
disable-model-invocation: true
---

# New lesson from pasted exercise text

The user pastes the exercise text, sometimes with a topic name before it. Turn it into lesson file(s) that follow this repo's conventions, so the user only has to write solutions.

Input: $ARGUMENTS

## 1. Parse the text

The pasted text looks like this (copied from a course page, so spacing and blank lines vary):

```
Рівень 1 — Основи
0/5
[ ]
1. Generic identity<T>
Створи function identity<T>(value: T): T, ...
Використай її для string, number, ...
Що перевірити
Перевір усі чотири результати через assert.
[ ]
2. toArray<T>
...
```

Extract:
- **Levels:** each `Рівень N — <title>` line starts a new lesson file. If there's no `Рівень` line, the whole text is one lesson; ask the user for the level title.
- **Exercises:** `<number>. <title>` lines that start an exercise. Numbers increase by 1. Lines like `1. Валідний User` inside a "Що перевірити" section are sub-points of a check, not new exercises. Tell them apart by the numbering sequence.
- **Prompt:** the lines between the exercise title and `Що перевірити`.
- **Check:** the lines after `Що перевірити`, up to the next exercise or level.
- **Drop:** progress counters (`0/5`), checkboxes (`[ ]`, `[x]`), and empty lines at the edges of each section.

Keep the prompt and check text **verbatim**: don't translate, rephrase, fix typos or merge lines. Only trim trailing whitespace, and wrap long lines as described in "Line wrapping" (step 4), which changes line breaks only, never words. If a line contains `*/`, write it as `*\/` so it doesn't end the block comment.

## 2. Choose the topic folder

Topic folders are `src/NN-kebab-name/`, numbered in study order (`ls src`).

- If the user named a topic, or the content clearly belongs to an existing topic, use that folder.
- If it's a new topic, create the next number, `src/<next NN>-<english-kebab-name>/`, e.g. `06-utility-types`.
- If it's ambiguous (no topic given, and it could be either an existing topic or a new one), ask with AskUserQuestion before creating anything.

## 3. Name each lesson file

`src/<topic>/<NN>-<english-kebab-name>.ts`

- **NN:** each lesson holds 5 exercises, so NN = ceil(first exercise number / 5), zero-padded. Exercises 1–5 go to `01`, 21–25 to `05`, 36–40 to `08`.
- **Name:** the level title translated to short English kebab-case, consistent with the names already used in `src/` (`Основи` → `basics`, `Backend-практика` → `backend-practice`, `Власні Type Guards` → `custom-type-guards`). If the folder already has a lesson with that name, as in the second round of a topic, add `-review` (e.g. `05-basics-review`).
- **If the file already exists:** stop and ask. Never overwrite a lesson.

## 4. File content

Use exactly this layout (LF line endings, two-space indent, a blank line between regions):

```ts
import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 1 — Основи

// #region 1. Generic identity<T>
/*
 * Створи function identity<T>(value: T): T, ...
 * Використай її для string, number, ...
 *
 * Що перевірити:
 * Перевір усі чотири результати через assert.
 */

// #endregion

// #region 2. toArray<T>
/*
 * ...
 */

// #endregion
```

- Each prompt line becomes ` * <line>`. An empty line inside a section becomes ` *`.
- If an exercise has no "Що перевірити" section, leave out the ` *` separator and the `Що перевірити:` line.
- If an exercise has only a title and no text, write the `#region` / `#endregion` pair with no comment block, and mention it to the user.
- Leave the space between ` */` and `// #endregion` empty: **don't write solutions, stubs, or example code**. The user writes those.

### Line wrapping

Course text often comes as one long line per paragraph, and a comment line that runs past the editor width is hard to read. Wrap every prompt and check line so the file stays readable:

1. **One sentence per line.** Start each sentence on a new ` * ` line. A sentence ends at `.`, `?`, `!` or `;` followed by a space. Don't break at a dot that is part of code or a number: `Promise.all()`, `import.meta.url`, `1.5`, `e.g.`.
2. **Max width 100 columns**, counting the leading ` * `. If a sentence is still longer, wrap it at a space, and indent each continuation line by two extra spaces (` *   `) so it's clear where the next sentence starts.
3. **Don't split code fragments** such as `guard: (value:unknown) => value is TInput` or `Partial<Omit<T, 'id'>>` when you can break before or after them instead. If one fragment alone is longer than the limit, keep it whole on its own line and let that line run long.
4. Keep words, punctuation and spacing inside a line exactly as in the source: only line breaks are added.

Example. The source line

```
Створи class EntityStore<T extends {readonly id: string}> на основі Map. Методи: insert(entity:T): void, update(id:string, changes: Partial<Omit<T, 'id'>>): T | null, findById(id:string): T | null та findAll(): T[]. Insert повинен відхиляти повторний id.
```

becomes

```ts
 * Створи class EntityStore<T extends {readonly id: string}> на основі Map.
 * Методи: insert(entity:T): void, update(id:string, changes: Partial<Omit<T, 'id'>>): T | null,
 *   findById(id:string): T | null та findAll(): T[].
 * Insert повинен відхиляти повторний id.
```

## 5. Wire it up

1. Add `import "./<NN>-<name>";` to `src/<topic>/index.ts`, keeping the imports sorted by file name.
2. For a new topic, create `src/<topic>/index.ts` and add `import "./<topic>";` to `src/index.ts` in order.
3. In `README.md` under "Topics and progress", add an unchecked line per lesson in file order. Follow the format of the existing lines:
   `- [ ] [<NN>-<name>](src/<topic>/<NN>-<name>.ts): exercises <first>–<last>`
   For a new topic, add a `### <NN> — <Topic Title>` section after the last topic.

## 6. Verify

- `npx tsx src/<topic>/<file>.ts` must print the banner and exit with code 0.
- No comment line is longer than 100 columns, except a line that holds a single code fragment too long to split.
- `npm run check` must not report errors in the new files. Errors in other lessons are the user's unfinished work; ignore them.

Don't commit. The user commits on their own.

## 7. Report

Reply in Ukrainian, briefly:
- the created file paths, as markdown links;
- the exercise numbers and titles that went into each file;
- anything you had to guess or that looked off in the text (a missing "Що перевірити" section, a gap in the numbering, an exercise with no text).
