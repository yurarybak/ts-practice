import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 3 — Власні Type Guards

// #region 11. Власний isString()
/*
 * Створи function isString(value: unknown): value is string.
 * Передай масив unknown[] зі значеннями 'hello', 10, null, 'world', true.
 * Через filter(isString) отримай тільки рядки.
 *
 * Що перевірити:
 * assert.deepEqual для ['hello','world']. Без as і any.
 */

function isString(value: unknown): value is string {
  return typeof value === "string";
}

assert.deepEqual(["hello", 10, null, "world", true].filter(isString), [
  "hello",
  "world",
]);

// #endregion

// #region 12. Власний isObject()
/*
 * Створи function isObject(value: unknown): value is Record<string, unknown>.
 * Вона має повертати true для звичайних об'єктів та false для null, рядків, чисел і масивів.
 *
 * Що перевірити:
 * {}, { id: 1 }, null, [], 'text', 10. Використай typeof, null-check і Array.isArray.
 */

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

assert.equal(isObject({}), true);
assert.equal(isObject({ id: 1 }), true);
assert.equal(isObject(null), false);
assert.equal(isObject([]), false);
assert.equal(isObject("text"), false);
assert.equal(isObject(10), false);

// #endregion

// #region 13. Type Guard isUser()
/*
 * Створи User з id: string, name: string, isActive: boolean.
 * Напиши isUser(value: unknown): value is User, яка перевіряє структуру об'єкта та всі три поля.
 *
 * Що перевірити:
 * Валідний User; відсутній name; id: number; isActive: 'true'; null; масив. Використай assert.
 */

type User = {
  id: string;
  name: string;
  isActive: boolean;
};

function isUser(value: unknown): value is User {
  if (!isObject(value)) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "isActive" in value &&
    typeof value.isActive === "boolean"
  );
}

assert.equal(
  isUser({
    id: "1",
    name: "Name_1",
    isActive: true,
  }),
  true,
);

assert.equal(
  isUser({
    id: 1,
    isActive: "true",
  }),
  false,
);

assert.equal(isUser(null), false);
assert.equal(isUser([]), false);

// #endregion

// #region 14. Type Guard isUserArray()
/*
 * Використай User та isUser() з №13.
 * Напиши isUserArray(value: unknown): value is User[].
 * Перевіряй, що значення є масивом і кожен елемент проходить isUser().
 *
 * Що перевірити:
 * Масив із двох User, масив із некоректним елементом, порожній масив і звичайний об'єкт.
 */

function isUserArray(value: unknown): value is User[] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((item) => isUser(item));
}

assert.equal(
  isUserArray([
    {
      id: "1",
      name: "name_1",
      isActive: true,
    },
    {
      id: "2",
      name: "name_2",
      isActive: true,
    },
  ]),
  true,
);
assert.equal(
  isUserArray([
    {
      id: 1,
      isActive: "true",
    },
  ]),
  false,
);

assert.equal(isUserArray([]), true);

assert.equal(isUserArray({}), false);

// #endregion

// #region 15. Type Guard isPositiveNumber()
/*
 * Створи isPositiveNumber(value: unknown): value is number.
 * Вона повинна повертати true лише для додатного скінченного числа.
 * Використай її у функції calculatePrice(value: unknown, quantity: number): number, яка відхиляє неправильну ціну та quantity.
 *
 * Що перевірити:
 * 10, 0, -1, NaN, Infinity, '10'; quantity=2, 0 та 1.5.
 */

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function calculatePrice(value: unknown, quantity: number): number {
  const isPositiveValue = isPositiveNumber(value);

  if (!isPositiveValue) {
    throw new Error("value is not positive");
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Invalid quantity");
  }

  return value * quantity;
}

assert.equal(isPositiveNumber(10), true);
assert.equal(isPositiveNumber(1.5), true);
assert.equal(isPositiveNumber(0), false);
assert.equal(isPositiveNumber(-1), false);
assert.equal(isPositiveNumber(NaN), false);
assert.equal(isPositiveNumber(Infinity), false);
assert.equal(isPositiveNumber(-Infinity), false);
assert.equal(isPositiveNumber("10"), false);
assert.equal(calculatePrice(10, 2), 20);
assert.throws(() => calculatePrice(10, 0), Error);
assert.throws(() => calculatePrice(10, 1.5), Error);

// #endregion
