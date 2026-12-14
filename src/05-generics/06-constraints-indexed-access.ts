import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 2 — Constraints, keyof та T[K]

// #region 26. uniqueBy<T, K extends keyof T>()
/*
 * Реалізуй uniqueBy<T, K extends keyof T>(items: readonly T[], key: K): T[].
 * Потрібно залишити тільки перший елемент із кожним унікальним значенням властивості key.
 * Початковий порядок зберігай, вхідний масив не змінюй.
 *
 * Що перевірити:
 * Масив користувачів із повторними id, масив товарів із повторними category та порожній масив.
 * Перевір, що перший дублікат залишається, а наступні видаляються.
 * Невідомий ключ повинен спричиняти помилку TypeScript.
 */

function uniqueBy<T, K extends keyof T>(items: readonly T[], key: K): T[] {
  const seen = new Set<T[K]>();
  const result: T[] = [];

  for (const item of items) {
    const propValue = item[key];
    if (!seen.has(propValue)) {
      seen.add(propValue);
      result.push(item);
    }
  }

  return result;
}

type User = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  title: string;
  category: string;
};

// 1. Користувачі з повторними id (залишається перший "u-1", наступні дублікати відкидаються)
const users: User[] = [
  { id: "u-1", name: "First Alice" },
  { id: "u-2", name: "Bob" },
  { id: "u-1", name: "Duplicate Alice" },
  { id: "u-2", name: "Duplicate Bob" },
];
const usersSnapshot = structuredClone(users);

const uniqueUsers: User[] = uniqueBy(users, "id");
assert.deepEqual(uniqueUsers, [
  { id: "u-1", name: "First Alice" },
  { id: "u-2", name: "Bob" },
]);
assert.deepEqual(users, usersSnapshot);

// 2. Товари з повторними category
const products: Product[] = [
  { id: "p-1", title: "Laptop", category: "electronics" },
  { id: "p-2", title: "Book", category: "books" },
  { id: "p-3", title: "Phone", category: "electronics" },
];

const uniqueByCategory: Product[] = uniqueBy(products, "category");
assert.deepEqual(uniqueByCategory, [
  { id: "p-1", title: "Laptop", category: "electronics" },
  { id: "p-2", title: "Book", category: "books" },
]);

// 3. Порожній масив
assert.deepEqual(uniqueBy<User, "id">([], "id"), []);

// #endregion

// #region 27. indexBy<T, K extends keyof T>()
/*
 * Створи indexBy<T, K extends keyof T>(items: readonly T[], key: K): Map<T[K], T>.
 * Функція будує Map, де ключем є значення вибраної властивості, а значенням — відповідний об'єкт.
 * Якщо значення ключа повторюється, останній об'єкт замінює попередній.
 *
 * Що перевірити:
 * User[] індексуй за id, Product[] — за category.
 * Перевір пошук у Map, повторний ключ, розмір Map і порожній масив. Не використовуй any.
 */

function indexBy<T, K extends keyof T>(
  items: readonly T[],
  key: K,
): Map<T[K], T> {
  const storage = new Map<T[K], T>();

  for (const item of items) {
    storage.set(item[key], item);
  }

  return storage;
}

// 1. User[] індексуємо за id + повторний ключ ("u-1" перезаписується останнім об'єктом)
const users_1: User[] = [
  { id: "u-1", name: "Alice v1" },
  { id: "u-2", name: "Bob" },
  { id: "u-1", name: "Alice v2" },
];

const usersById: Map<string, User> = indexBy(users_1, "id");

assert.equal(usersById.size, 2);
assert.deepEqual(usersById.get("u-1"), {
  id: "u-1",
  name: "Alice v2",
});
assert.deepEqual(usersById.get("u-2"), {
  id: "u-2",
  name: "Bob",
});
assert.equal(usersById.get("missing"), undefined);

// 2. Product[] індексуємо за category (останній товар у категорії замінює попередній)
const products_1: Product[] = [
  { id: "p-1", title: "Laptop", category: "electronics" },
  { id: "p-2", title: "Book", category: "books" },
  { id: "p-3", title: "Phone", category: "electronics" },
];

const productsByCategory: Map<string, Product> = indexBy(
  products_1,
  "category",
);

assert.equal(productsByCategory.size, 2);
assert.deepEqual(productsByCategory.get("electronics"), {
  id: "p-3",
  title: "Phone",
  category: "electronics",
});
assert.deepEqual(productsByCategory.get("books"), {
  id: "p-2",
  title: "Book",
  category: "books",
});

// 3. Порожній масив
const emptyMap: Map<string, User> = indexBy<User, "id">([], "id");
assert.equal(emptyMap.size, 0);
assert.equal(emptyMap.get("u-1"), undefined);

// #endregion

// #region 28. compareByKey<T, K>()
/*
 * Реалізуй compareByKey<T extends object, K extends keyof T>(first: T, second: T, key: K): boolean.
 * Функція порівнює значення конкретної властивості двох об'єктів через Object.is().
 * Не потрібно порівнювати об'єкти рекурсивно.
 *
 * Що перевірити:
 * Порівняй користувачів за id і name, товари за price, а також значення NaN та два окремі вкладені об'єкти.
 * Продемонструй заборону невідомого ключа.
 */

function compareByKey<T extends object, K extends keyof T>(
  first: T,
  second: T,
  key: K,
): boolean {
  return Object.is(first[key], second[key]);
}

type User1 = {
  id: string;
  name: string;
  rating: number;
};

const user1: User1 = {
  id: "u-1",
  name: "Alice",
  rating: NaN,
};

const user2: User1 = {
  id: "u-1",
  name: "Bob",
  rating: NaN,
};

// 1. Порівняння користувачів за id та name
assert.equal(compareByKey(user1, user2, "id"), true);
assert.equal(compareByKey(user1, user2, "name"), false);

type Product1 = {
  id: string;
  title: string;
  price: number;
};

// 2. Порівняння товарів за price
const product1: Product1 = { id: "p-1", title: "Keyboard", price: 100 };
const product2: Product1 = { id: "p-2", title: "Mouse", price: 100 };
const product3: Product1 = { id: "p-3", title: "Monitor", price: 250 };

assert.equal(compareByKey(product1, product2, "price"), true);
assert.equal(compareByKey(product1, product3, "price"), false);

// 3. Значення NaN через Object.is()
assert.equal(compareByKey(user1, user2, "rating"), true);
assert.equal(compareByKey(user1, { ...user1, rating: 5 }, "rating"), false);

// #endregion

// #region 29. sortByKey<T, K>()
/*
 * Створи sortByKey<T extends object, K extends keyof T>(items: readonly T[], key: K, compare: (a: T[K], b: T[K]) => number): T[].
 * Функція сортує за вибраною властивістю, використовуючи переданий компаратор.
 * Не змінюй вхідний масив.
 *
 * Що перевірити:
 * Відсортуй товари за price зростанням і спаданням, користувачів за name,
 * а також перевір порожній масив. TypeScript повинен правильно визначати тип аргументів компаратора.
 */

function sortByKey<T extends object, K extends keyof T>(
  items: readonly T[],
  key: K,
  compare: (a: T[K], b: T[K]) => number,
): T[] {
  return [...items].sort((first, second) => compare(first[key], second[key]));
}

// 1. Товари за price зростанням
const products2: readonly Product1[] = [
  { id: "p-1", title: "Laptop", price: 1200 },
  { id: "p-2", title: "Mouse", price: 40 },
  { id: "p-3", title: "Keyboard", price: 150 },
];

const sortedAsc = sortByKey(products2, "price", (a, b) => a - b);
assert.deepEqual(sortedAsc, [
  { id: "p-2", title: "Mouse", price: 40 },
  { id: "p-3", title: "Keyboard", price: 150 },
  { id: "p-1", title: "Laptop", price: 1200 },
]);
// Вхідний масив не змінився
assert.equal(products[0].id, "p-1");

// 2. Товари за price спаданням
const sortedDesc = sortByKey(products2, "price", (a, b) => b - a);
assert.deepEqual(sortedDesc, [
  { id: "p-1", title: "Laptop", price: 1200 },
  { id: "p-3", title: "Keyboard", price: 150 },
  { id: "p-2", title: "Mouse", price: 40 },
]);

// 3. Користувачі за name (алфавітний порядок)
const users2: readonly User[] = [
  { id: "u-1", name: "Charlie" },
  { id: "u-2", name: "Alice" },
  { id: "u-3", name: "Bob" },
];

const sortedUsersByName = sortByKey(users2, "name", (a, b) =>
  a.localeCompare(b),
);
assert.deepEqual(sortedUsersByName, [
  { id: "u-2", name: "Alice" },
  { id: "u-3", name: "Bob" },
  { id: "u-1", name: "Charlie" },
]);

// 4. Порожній масив
const emptySorted = sortByKey<Product1, "price">([], "price", (a, b) => a - b);
assert.deepEqual(emptySorted, []);

// #endregion

// #region 30. mergeWithDefaults<T>()
/*
 * Реалізуй mergeWithDefaults<T extends object>(defaults: T, overrides: Partial<T>): T.
 * Поверни новий об'єкт, що поєднує значення за замовчуванням із переданими перевизначеннями.
 * Поверхневе об'єднання достатнє.
 *
 * Що перевірити:
 * Створи AppConfig з host, port, debug.
 * Перевизнач лише port, потім debug і host.
 * Перевір збереження defaults, порожні overrides, помилку типізації при port: '3000' та нове посилання результату.
 */

function mergeWithDefaults<T extends object>(
  defaults: T,
  overrides: Partial<T>,
): T {
  return {
    ...defaults,
    ...overrides,
  };
}

type AppConfig = {
  host: string;
  port: number;
  debug: boolean;
};

const config: AppConfig = {
  port: 3000,
  host: "localhost",
  debug: true,
};

// 1. Перевизначення лише port + нове посилання
const withPort = mergeWithDefaults(config, { port: 8000 });
assert.notStrictEqual(withPort, config);
assert.deepEqual(withPort, {
  port: 8000,
  host: "localhost",
  debug: true,
});

// 2. Перевизначення debug та host + нове посилання
const withDebugAndHost = mergeWithDefaults(config, {
  debug: false,
  host: "http://test.com",
});
assert.notStrictEqual(withDebugAndHost, config);
assert.deepEqual(withDebugAndHost, {
  port: 3000,
  host: "http://test.com",
  debug: false,
});

// 3. Порожні overrides -> копія з тими ж значеннями, але нове посилання
const withEmptyOverrides = mergeWithDefaults(config, {});
assert.notStrictEqual(withEmptyOverrides, config);
assert.deepEqual(withEmptyOverrides, {
  port: 3000,
  host: "localhost",
  debug: true,
});

// 4. Початковий defaults не змінився
assert.deepEqual(config, {
  port: 3000,
  host: "localhost",
  debug: true,
});

// 5. Помилка типізації при port: '3000' (або '8000')
// Error: Type 'string' is not assignable to type 'number'.
// mergeWithDefaults(config, { port: "3000" });

// #endregion
