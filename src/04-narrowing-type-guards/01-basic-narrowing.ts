import assert from "node:assert/strict";
import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 1 — Базове звуження

// #region 1. typeof — Identifier
/*
 * Створи type Identifier = string | number.
 * Напиши formatIdentifier(id: Identifier): string.
 * Для string повертай `STR-значення`, для number — `NUM-значення`.
 * Обов'язково використай typeof.
 *
 * Що перевірити:
 * assert для 'abc', 123 і 0; перевір помилку типізації boolean.
 */

type Identifier = string | number;

function formatIdentifier(id: Identifier): string {
  if (typeof id === "string") {
    return `STR-${id}`;
  }
  return `NUM-${id}`;
}

assert.equal(formatIdentifier("abc"), "STR-abc");
assert.equal(formatIdentifier(123), "NUM-123");
assert.equal(formatIdentifier(0), "NUM-0");

// @ts-expect-error - Error: Argument of type '{}' is not assignable to parameter of type 'Identifier'.
formatIdentifier({});

// #endregion

// #region 2. typeof — різні примітиви
/*
 * Створи type InputValue = string | number | boolean.
 * Напиши describeValue(value: InputValue): string.
 * Для string повертай рядок у верхньому регістрі, для number — число з двома знаками після коми, для boolean — 'YES' або 'NO'.
 *
 * Що перевірити:
 * 'hello', 12.345, true та false.
 */

type InputValue = string | number | boolean;
function describeValue(value: InputValue): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }
  if (typeof value === "number") {
    return value.toFixed(2);
  }
  return value === true ? "YES" : "NO";
}

assert.equal(describeValue("hello"), "HELLO");
assert.equal(describeValue(12.345), "12.35");
assert.equal(describeValue(true), "YES");
assert.equal(describeValue(false), "NO");

// #endregion

// #region 3. Null vs Empty String
/*
 * Створи type DisplayName = string | null | undefined.
 * Напиши normalizeName(name: DisplayName): string.
 * Для null або undefined повертай 'Anonymous', для порожнього рядка — саме '', для решти — trim().
 *
 * Що перевірити:
 * ' John ', '', null та undefined. Не застосовуй перевірку, що відхиляє порожній рядок.
 */

type DisplayName = string | null | undefined;

function normalizeName(name: DisplayName): string {
  if (name === null || name === undefined) {
    return "Anonymous";
  }
  if (name === "") {
    return "";
  }
  return name.trim();
}

assert.equal(normalizeName(" John "), "John");
assert.equal(normalizeName(""), "");
assert.equal(normalizeName(null), "Anonymous");
assert.equal(normalizeName(undefined), "Anonymous");

// #endregion

// #region 4. instanceof — Date
/*
 * Створи type DateValue = Date | string | null.
 * Реалізуй toISOString(value: DateValue): string.
 * Для null повертай 'No date', для Date і string — ISO дату.
 * Некоректні значення дати повинні викликати Error.
 *
 * Що перевірити:
 * Валідна Date, ISO-рядок, null, 'invalid-date' та new Date(NaN).
 * Для помилок використовуй assert.throws.
 */

type DateValue = Date | string | null;

function toISOString(value: DateValue): string {
  if (value === null) {
    return "No date";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${String(value)}`);
  }

  return date.toISOString();
}

const validDate = new Date("2026-11-20T10:00:00.000Z");
assert.equal(toISOString(validDate), "2026-11-20T10:00:00.000Z");
assert.equal(
  toISOString("2026-11-20T10:00:00.000Z"),
  "2026-11-20T10:00:00.000Z",
);
assert.equal(toISOString(null), "No date");

assert.throws(() => toISOString("invalid-date"), Error);
assert.throws(() => toISOString(new Date(NaN)), Error);

// #endregion

// #region 5. Array.isArray
/*
 * Створи функцію sumNumbers(value: number | number[]): number.
 * Для одного числа повертай його, а для масиву — суму елементів через reduce().
 * Використай Array.isArray() для звуження типу.
 *
 * Що перевірити:
 * 5, [1,2,3], порожній масив та неправильний тип через @ts-expect-error.
 */

function sumNumbers(value: number | number[]): number {
  if (Array.isArray(value)) {
    return value.reduce((accum, item) => {
      return accum + item;
    }, 0);
  }

  return value;
}

assert.equal(sumNumbers(5), 5);
assert.equal(sumNumbers([1, 2, 3]), 6);

// #endregion
