import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 2 — Власні Type Guards

// #region 26. Type Guard — isNonEmptyString()
/*
 * Створи function isNonEmptyString(value: unknown): value is string.
 * Функція повинна повертати true лише для рядка, який після trim() не є порожнім.
 * Створи масив unknown[] і відфільтруй лише непорожні рядки через filter(isNonEmptyString).
 *
 * Що перевірити:
 * 'hello', '  test  ', '', '   ', 123, null, undefined, true. Перевір фінальний масив через assert.deepEqual().
 */

function isNonEmptyString(value: unknown): value is string {
  if (typeof value === "string" && value.trim() !== "") {
    return true;
  }

  return false;
}

assert.deepEqual(
  ["hello", "  test  ", "", "   ", 123, null, undefined, true].filter(
    isNonEmptyString,
  ),
  ["hello", "  test  "],
);

// #endregion

// #region 27. Type Guard — isRecord()
/*
 * Створи function isRecord(value: unknown): value is Record<string, unknown>.
 * Поверни true для об'єктів на кшталт {} і {id: 1}.
 * Поверни false для null, масивів, примітивів і Date.
 * Для цього завдання достатньо перевірок typeof, null, Array.isArray та instanceof Date.
 *
 * Що перевірити:
 * {}, {id:1}, null, [], [1,2], new Date(), 'text', 10, false.
 */

function isRecord(value: unknown): value is Record<string, unknown> {
  if (
    typeof value === "object" &&
    !Array.isArray(value) &&
    value !== null &&
    !(value instanceof Date)
  ) {
    return true;
  }
  return false;
}

assert.equal(isRecord({}), true);
assert.equal(isRecord({ id: 1 }), true);
assert.equal(isRecord(null), false);
assert.equal(isRecord([]), false);
assert.equal(isRecord([1, 2]), false);
assert.equal(isRecord(new Date()), false);
assert.equal(isRecord("text"), false);
assert.equal(isRecord(10), false);
assert.equal(isRecord(false), false);

// #endregion

// #region 28. Type Guard — isCoordinates()
/*
 * Створи type Coordinates = readonly [number, number].
 * Напиши isCoordinates(value: unknown): value is Coordinates.
 * Значення повинно бути масивом рівно з двох елементів; обидва — скінченні числа.
 *
 * Що перевірити:
 * [10,20] → true; [], [10], [10,20,30], ['10',20], [NaN,20], [Infinity,20], null → false. Перевір через assert.
 */

type Coordinates = readonly [number, number];

function isCoordinates(value: unknown): value is Coordinates {
  if (!Array.isArray(value)) {
    return false;
  }

  if (value.length !== 2) {
    return false;
  }

  const [lat, lng] = value;

  if (lat < 0 || !Number.isFinite(lat)) {
    return false;
  }
  if (lng < 0 || !Number.isFinite(lng)) {
    return false;
  }

  return true;
}

assert.equal(isCoordinates([10, 20]), true);
assert.equal(isCoordinates([]), false);
assert.equal(isCoordinates([10]), false);
assert.equal(isCoordinates([10, 20, 30]), false);
assert.equal(isCoordinates(["10", 20]), false);
assert.equal(isCoordinates([NaN, 20]), false);
assert.equal(isCoordinates([Infinity, 20]), false);
assert.equal(isCoordinates(null), false);

// #endregion

// #region 29. Type Guard — isProduct()
/*
 * Створи type Product із id: string, name: string, price: number, isAvailable: boolean.
 * Реалізуй isProduct(value: unknown): value is Product.
 * Перевір усі властивості, заборони порожній id та name, вимагай додатну скінченну price.
 *
 * Що перевірити:
 * Валідний Product; відсутній id; порожній name; price=0, NaN, Infinity; isAvailable='true'; null; масив.
 */

type Product = {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
};

function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price > 0 &&
    typeof value.isAvailable === "boolean"
  );
}

assert.equal(
  isProduct({
    id: "1",
    name: "name",
    price: 10,
    isAvailable: true,
  }),
  true,
);

assert.equal(
  isProduct({
    name: "name",
    price: 10,
    isAvailable: true,
  }),
  false,
);

assert.equal(
  isProduct({
    id: "1",
    name: "",
    price: 10,
    isAvailable: true,
  }),
  false,
);
assert.equal(
  isProduct({
    id: "1",
    name: "Name",
    price: 0,
    isAvailable: true,
  }),
  false,
);
assert.equal(
  isProduct({
    id: "1",
    name: "Name",
    price: NaN,
    isAvailable: true,
  }),
  false,
);
assert.equal(
  isProduct({
    id: "1",
    name: "Name",
    price: Infinity,
    isAvailable: true,
  }),
  false,
);
assert.equal(
  isProduct({
    id: "1",
    name: "Name",
    price: 10,
    isAvailable: "true",
  }),
  false,
);
assert.equal(isProduct(null), false);
assert.equal(isProduct([]), false);

// #endregion

// #region 30. Type Guard — isProductArray()
/*
 * Використай Product та isProduct() з №29.
 * Реалізуй isProductArray(value: unknown): value is Product[].
 * Перевіряй, що value є масивом і кожен елемент проходить isProduct().
 *
 * Що перевірити:
 * Масив із двох товарів; один некоректний товар; []; {}; null. Важливо: порожній масив повинен повертати true.
 */

function isProductArray(value: unknown): value is Product[] {
  if (!Array.isArray(value)) {
    return false;
  }

  if (!value.length) return true;

  return value.every((item) => isProduct(item));
}

assert.equal(
  isProductArray([
    {
      id: "1",
      name: "name_1",
      price: 10,
      isAvailable: true,
    },
    {
      id: "2",
      name: "name_2",
      price: 20,
      isAvailable: true,
    },
  ]),
  true,
);

assert.equal(
  isProductArray([
    {
      id: "1",
      name: "name_1",
      price: 10,
      isAvailable: true,
    },
    {
      name: "name_2",
      price: 20,
      isAvailable: true,
    },
  ]),
  false,
);

assert.equal(isProductArray([]), true);
assert.equal(isProductArray({}), false);
assert.equal(isProductArray(null), false);

// #endregion
