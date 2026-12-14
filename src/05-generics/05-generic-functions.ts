import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 1 — Generic Functions

// #region 21. repeat<T>()
/*
 * Реалізуй функцію repeat<T>(value: T, count: number): T[], яка створює масив із count повторень переданого значення.
 * Count повинен бути невід'ємним цілим числом.
 * При неправильному count кидай Error.
 * Функція повинна працювати з number, string та об'єктами.
 *
 * Що перевірити:
 * repeat('A', 3), repeat(5, 2), repeat({id:'1'}, 2), repeat('A', 0).
 * Перевір count=-1, 1.5, NaN та Infinity через assert.throws().
 * Для об'єктів поясни, чи створюються нові об'єкти, чи повторюється те саме посилання.
 */

function repeat<T>(value: T, count: number): T[] {
  if (!Number.isInteger(count) || count < 0 || !Number.isFinite(count)) {
    throw new Error("Count must be a non-negative integer");
  }
  return new Array<T>(count).fill(value);
}

// 1. Валідні виклики
assert.deepEqual(repeat("A", 3), ["A", "A", "A"]);
assert.deepEqual(repeat(5, 2), [5, 5]);
assert.deepEqual(repeat({ id: "1" }, 2), [{ id: "1" }, { id: "1" }]);
assert.deepEqual(repeat("A", 0), []);

// 2. Перевірка посилань для об'єктів: повторюється те саме посилання, нові об'єкти не створюються
const sourceObj = { id: "1" };
const repeatedObjects = repeat(sourceObj, 2);
assert.strictEqual(repeatedObjects[0], sourceObj);
assert.strictEqual(repeatedObjects[1], sourceObj);
assert.strictEqual(repeatedObjects[0], repeatedObjects[1]);

// 3. Невалідні значення count через assert.throws()
for (const invalidCount of [-1, 1.5, NaN, Infinity]) {
  assert.throws(() => {
    repeat("A", invalidCount);
  }, Error);
}

// #endregion

// #region 22. reverseArray<T>()
/*
 * Створи reverseArray<T>(items: readonly T[]): T[].
 * Функція повертає новий масив у зворотному порядку, не змінюючи вхідний.
 * Використай її для number[], string[] і масиву User.
 *
 * Що перевірити:
 * Перевір усі три типи, порожній масив, масив із одним елементом та незмінність початкового масиву.
 * Додай приклад із readonly number[].
 */

function reverseArray<T>(items: readonly T[]): T[] {
  return [...items].reverse();
}

type User = { id: string; name: string; age: number };

const arr: readonly number[] = [1, 2, 3];
assert.deepEqual(reverseArray(arr), [3, 2, 1]);
assert.deepEqual(reverseArray(["1", "2", "3"]), ["3", "2", "1"]);

const users: User[] = [
  { id: "1", name: "Name_1", age: 20 },
  { id: "2", name: "Name_2", age: 30 },
];
assert.deepEqual(reverseArray(users), [
  { id: "2", name: "Name_2", age: 30 },
  { id: "1", name: "Name_1", age: 20 },
]);

// #endregion

// #region 23. mapItems<T, U>()
/*
 * Реалізуй mapItems<T, U>(items: readonly T[], mapper: (item: T, index: number) => U): U[].
 * Тип вхідних елементів і тип результату можуть відрізнятися.
 * Generic-параметри повинні автоматично визначатися TypeScript.
 *
 * Що перевірити:
 * Перетвори number[] на string[], User[] на масив ID, а Product[] на масив об'єктів {id, priceWithTax}.
 * Перевір використання index та порожній масив.
 */

function mapItems<T, U>(
  items: readonly T[],
  mapper: (item: T, index: number) => U,
): U[] {
  return items.map(mapper);
}

type Product = {
  id: string;
  price: number;
};

// 1. number[] -> string[] (автоматичний вивід T = number, U = string)
const numbersAsStrings: string[] = mapItems([1, 2, 3], (num) => String(num));
assert.deepEqual(numbersAsStrings, ["1", "2", "3"]);

// 2. User[] -> масив ID (T = User, U = string)
const userIds: string[] = mapItems(users, (user) => user.id);
assert.deepEqual(userIds, ["1", "2"]);

// 3. Product[] -> масив об'єктів { id, priceWithTax } (T = Product, U = { id: string; priceWithTax: number })
const products: Product[] = [
  { id: "p-1", price: 100 },
  { id: "p-2", price: 200 },
];
const productsWithTax = mapItems(products, (product) => ({
  id: product.id,
  priceWithTax: product.price * 1.2,
}));
assert.deepEqual(productsWithTax, [
  { id: "p-1", priceWithTax: 120 },
  { id: "p-2", priceWithTax: 240 },
]);

// 4. Використання index
const indexedItems = mapItems(
  ["a", "b", "c"],
  (item, index) => `${index}:${item}`,
);
assert.deepEqual(indexedItems, ["0:a", "1:b", "2:c"]);

// 5. Порожній масив
assert.deepEqual(
  mapItems([], (item) => item),
  [],
);

// #endregion

// #region 24. partition<T>()
/*
 * Створи partition<T>(items: readonly T[], predicate: (item: T) => boolean): {passed: T[]; failed: T[]}.
 * Функція розділяє вхідний масив на дві частини, зберігаючи порядок елементів у кожній.
 * Початковий масив не повинен змінюватися.
 *
 * Що перевірити:
 * Розділи числа на парні/непарні, користувачів на активних/неактивних та перевір порожній масив.
 * Обов'язково assert.deepEqual() для обох результатів.
 */

function partition<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
): { passed: T[]; failed: T[] } {
  const passed: T[] = [];
  const failed: T[] = [];

  items.forEach((item) => {
    if (predicate(item)) {
      passed.push(item);
    } else {
      failed.push(item);
    }
  });

  return {
    passed,
    failed,
  };
}

// 1. Числа на парні / непарні
const numbers = [1, 2, 3, 4, 5, 6];
const evenOdd = partition(numbers, (n) => n % 2 === 0);

assert.deepEqual(evenOdd.passed, [2, 4, 6]);
assert.deepEqual(evenOdd.failed, [1, 3, 5]);
assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6]);

// 2. Користувачі на активних / неактивних
type User_2 = {
  id: string;
  name: string;
  isActive: boolean;
};
const users_2: User_2[] = [
  { id: "1", name: "Alice", isActive: true },
  { id: "2", name: "Bob", isActive: false },
  { id: "3", name: "Charlie", isActive: true },
];
const activeInactive = partition(users_2, (user) => user.isActive);

assert.deepEqual(activeInactive.passed, [
  { id: "1", name: "Alice", isActive: true },
  { id: "3", name: "Charlie", isActive: true },
]);
assert.deepEqual(activeInactive.failed, [
  { id: "2", name: "Bob", isActive: false },
]);
assert.deepEqual(users_2, [
  { id: "1", name: "Alice", isActive: true },
  { id: "2", name: "Bob", isActive: false },
  { id: "3", name: "Charlie", isActive: true },
]);

// 3. Порожній масив
const emptyPartition = partition<number>([], (n) => n > 0);
assert.deepEqual(emptyPartition.passed, []);
assert.deepEqual(emptyPartition.failed, []);

// #endregion

// #region 25. findFirst<T>()
/*
 * Реалізуй findFirst<T>(items: readonly T[], predicate: (item: T) => boolean): T | undefined.
 * Функція повертає перший елемент, який відповідає умові.
 * Generic має зберігати точний тип знайденого значення.
 *
 * Що перевірити:
 * Пошук числа > 10, користувача за email, товару за price.
 * Перевір відсутній елемент і порожній масив. Використай assert.equal та assert.deepEqual.
 */

function findFirst<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
): T | undefined {
  return items.find(predicate);
}

type User_3 = {
  id: string;
  name: string;
  email: string;
};

type Product_3 = {
  id: string;
  title: string;
  price: number;
};

// 1. Пошук числа більше 10 (повертає перше підходяще число — 15, а не 20)
const numbers_3 = [3, 10, 15, 20, 25];
const firstGreaterThanTen: number | undefined = findFirst(
  numbers_3,
  (num) => num > 10,
);
assert.equal(firstGreaterThanTen, 15);

// 2. Пошук користувача за email
const users_3: User_3[] = [
  { id: "u-1", name: "Alice", email: "alice@example.com" },
  { id: "u-2", name: "Bob", email: "bob@example.com" },
];
const foundUser: User_3 | undefined = findFirst(
  users_3,
  (user) => user.email === "bob@example.com",
);
assert.deepEqual(foundUser, {
  id: "u-2",
  name: "Bob",
  email: "bob@example.com",
});

// 3. Пошук товару за price
const products_3: Product_3[] = [
  { id: "p-1", title: "Keyboard", price: 80 },
  { id: "p-2", title: "Monitor", price: 300 },
  { id: "p-3", title: "Mouse", price: 300 },
];
const foundProduct: Product_3 | undefined = findFirst(
  products_3,
  (product) => product.price === 300,
);
assert.deepEqual(foundProduct, {
  id: "p-2",
  title: "Monitor",
  price: 300,
});

// 4. Відсутній елемент -> undefined
const missingUser = findFirst(
  users_3,
  (user) => user.email === "nobody@example.com",
);
assert.equal(missingUser, undefined);

const missingNumber = findFirst(numbers, (num) => num > 100);
assert.equal(missingNumber, undefined);

// 5. Порожній масив -> undefined
const emptyResult = findFirst<number>([], (num) => num > 0);
assert.equal(emptyResult, undefined);

// #endregion
