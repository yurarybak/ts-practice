import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 9 — Generic Functions і колекції

// #region 41. zipPairs — об'єднання двох масивів
/*
 * zipPairs<TLeft, TRight>(left: readonly TLeft[], right: readonly TRight[]): Array<[TLeft, TRight]>
 *
 * Об'єднай два масиви в масив пар за однаковими індексами.
 * Якщо довжини різні, зайві елементи довшого масиву ігноруй.
 * Початкові масиви не змінюй.
 *
 * Що перевірити:
 * string[] + number[], number[] + boolean[], два масиви об'єктів різних структур, різна довжина,
 *   порожні масиви.
 * Перевір точний тип Array<[string, number]>.
 */

function zipPairs<TLeft, TRight>(
  left: readonly TLeft[],
  right: readonly TRight[],
): Array<[TLeft, TRight]> {
  const minLength = Math.min(left.length, right.length);
  const result: Array<[TLeft, TRight]> = [];

  for (let i = 0; i < minLength; i++) {
    result.push([left[i], right[i]]);
  }

  return result;
}

// string[] + number[]
assert.deepEqual(zipPairs(["1", "2"], [1, 2]), [
  ["1", 1],
  ["2", 2],
]);

// number[] + boolean[]
assert.deepEqual(zipPairs([1, 2], [true, false]), [
  [1, true],
  [2, false],
]);

// два масиви об'єктів різних структур
assert.deepEqual(
  zipPairs([{ id: 1 }, { id: 2 }], [{ name: "1" }, { name: "2" }]),
  [
    [{ id: 1 }, { name: "1" }],
    [{ id: 2 }, { name: "2" }],
  ],
);

// різна довжина
assert.deepEqual(zipPairs(["1", "2"], [1, 2, 3]), [
  ["1", 1],
  ["2", 2],
]);

// #endregion

// #region 42. chunkItems — розбиття масиву
/*
 * chunkItems<T>(items: readonly T[], chunkSize: number): T[][]
 *
 * Розбий масив на частини по chunkSize елементів.
 * Остання частина може бути коротшою.
 * chunkSize — додатне ціле число, інакше Error.
 * Вхідний масив не змінюй.
 *
 * Що перевірити:
 * 7 чисел із chunkSize=3;
 * рядки з chunkSize=2;
 * порожній масив;
 * chunkSize більше довжини;
 * 0, -1, 1.5, NaN, Infinity через assert.throws.
 */

function chunkItems<T>(items: readonly T[], chunkSize: number): T[][] {
  if (
    typeof chunkSize !== "number" ||
    !Number.isFinite(chunkSize) ||
    !Number.isInteger(chunkSize) ||
    chunkSize <= 0
  ) {
    throw new Error("Incorrect chunkSize value");
  }

  const result: T[][] = [];

  const copied = [...items];

  while (copied.length > 0) {
    const removed = copied.splice(0, chunkSize);

    result.push(removed);
  }

  return result;
}

// 7 чисел із chunkSize=3;
assert.deepEqual(chunkItems([1, 2, 3, 4, 5, 6, 7], 3), [
  [1, 2, 3],
  [4, 5, 6],
  [7],
]);

// рядки з chunkSize=2
assert.deepEqual(chunkItems(["1", "2", "3", "4", "5", "6", "7"], 2), [
  ["1", "2"],
  ["3", "4"],
  ["5", "6"],
  ["7"],
]);

// порожній масив;
assert.deepEqual(chunkItems([], 3), []);

// chunkSize більше довжини;
assert.deepEqual(chunkItems([1, 2, 3, 4, 5, 6, 7], 10), [
  [1, 2, 3, 4, 5, 6, 7],
]);

// 0, -1, 1.5, NaN, Infinity через assert.throws.
for (const invalidChunkSize of [0, -1, 1.5, NaN, Infinity]) {
  assert.throws(() => chunkItems([1, 2, 3], invalidChunkSize), Error);
}

// #endregion

// #region 43. flattenRows — вкладені масиви
/*
 * flattenRows<T>(rows: readonly (readonly T[])[]): T[]
 *
 * Об'єднай вкладені масиви в один, прибираючи рівно один рівень вкладеності.
 * Збережи порядок елементів.
 * Не змінюй початкові масиви.
 *
 * Що перевірити:
 * number[][], string[][], масиви об'єктів, [], порожні внутрішні масиви, readonly вкладений масив.
 * Перевір, що глибші рівні не розгортаються автоматично.
 */

function flattenRows<T>(rows: readonly (readonly T[])[]): T[] {
  const copied = [...rows];

  return copied.flat();
}

// number[][]
assert.deepEqual(flattenRows([[1], [2]]), [1, 2]);

// string[][]
assert.deepEqual(flattenRows([["1"], ["2"]]), ["1", "2"]);

// масиви об'єктів
assert.deepEqual(flattenRows([[{ id: 1 }], [{ id: 2 }]]), [
  { id: 1 },
  { id: 2 },
]);

// порожні внутрішні масиви
assert.deepEqual(flattenRows([[1], []]), [1]);

// readonly вкладений масив
const readonlyRows: readonly (readonly string[])[] = [["a", "b"], ["c"]];
assert.deepEqual(flattenRows(readonlyRows), ["a", "b", "c"]);

// #endregion

// #region 44. distinctBySelector — унікальні елементи
/*
 * distinctBySelector<T, TKey>(items: readonly T[], selector: (item: T) => TKey): T[]
 *
 * Використай Set<TKey>, щоб залишити перший елемент для кожного унікального ключа.
 * Створи LibraryBook44 (isbn, title, author) та AirportGate44 (terminal, gate).
 * Початковий порядок повинен зберігатися.
 *
 * Що перевірити:
 * Книги з однаковим isbn, виходи з однаковим gate, дублікати чисел, порожній масив.
 * Перевір, що з дублікатів залишається саме перший.
 */

type LibraryBook44 = {
  isbn: string;
  title: string;
  author: string;
};

type AirportGate44 = {
  terminal: string;
  gate: string;
};

function distinctBySelector<T, TKey>(
  items: readonly T[],
  selector: (item: T) => TKey,
): T[] {
  const storage = new Set<TKey>();
  const result: T[] = [];

  items.forEach((item) => {
    const key: TKey = selector(item);

    if (!storage.has(key)) {
      storage.add(key);
      result.push(item);
    }
  });

  return result;
}

// 1. Книги з однаковим isbn — залишається перша книга, порядок зберігається
const books: readonly LibraryBook44[] = [
  { isbn: "978-1", title: "Clean Code (First)", author: "Robert C. Martin" },
  { isbn: "978-2", title: "Refactoring", author: "Martin Fowler" },
  {
    isbn: "978-1",
    title: "Clean Code (Duplicate)",
    author: "Robert C. Martin",
  },
  { isbn: "978-3", title: "Domain-Driven Design", author: "Eric Evans" },
];

const uniqueBooks = distinctBySelector(books, (book) => book.isbn);

assert.deepEqual(uniqueBooks, [
  { isbn: "978-1", title: "Clean Code (First)", author: "Robert C. Martin" },
  { isbn: "978-2", title: "Refactoring", author: "Martin Fowler" },
  { isbn: "978-3", title: "Domain-Driven Design", author: "Eric Evans" },
]);

// 2. Виходи в аеропорту з однаковим gate — залишається перший вихід
{
  const gates: readonly AirportGate44[] = [
    { terminal: "A", gate: "A12" },
    { terminal: "B", gate: "A12" },
    { terminal: "C", gate: "C04" },
    { terminal: "D", gate: "A12" },
  ];

  const uniqueGates = distinctBySelector(gates, (item) => item.gate);

  assert.deepEqual(uniqueGates, [
    { terminal: "A", gate: "A12" },
    { terminal: "C", gate: "C04" },
  ]);
  assert.strictEqual(uniqueGates[0]?.terminal, "A");
}

// 3. Дублікати чисел — зберігається порядок перших появ
{
  const numbers = [5, 2, 5, 8, 2, 1, 8];
  const uniqueNumbers = distinctBySelector(numbers, (n) => n);

  assert.deepEqual(uniqueNumbers, [5, 2, 8, 1]);
}

// 4. Порожній масив
const emptyResult = distinctBySelector<LibraryBook44, string>(
  [],
  (book) => book.isbn,
);

assert.deepEqual(emptyResult, []);

// #endregion
