import assert from "node:assert/strict";
import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 1 — Основи Generics

// #region 1. Generic identity<T>
/*
 * Створи function identity<T>(value: T): T, яка повертає передане значення без змін.
 * Використай її для string, number, boolean та об'єкта User з id і name.
 * Спробуй як явно передавати T, так і дозволяти TypeScript визначати тип автоматично.
 *
 * Що перевірити:
 * Перевір усі чотири результати через assert.
 * Додай приклад, де TypeScript забороняє присвоїти результат identity('hello') змінній типу number.
 */

function identity<T>(value: T): T {
  return value;
}

type User = {
  id: number;
  name: string;
};

assert.equal(identity(1), 1);
assert.equal(identity("hello"), "hello");
assert.equal(identity<boolean>(true), true);
assert.deepEqual(
  identity<User>({
    id: 1,
    name: "test",
  }),
  {
    id: 1,
    name: "test",
  },
);

// @ts-expect-error - Error: Type 'string' is not assignable to type 'number'.
const wrongNumber: number = identity("hello");

// #endregion

// #region 2. toArray<T>
/*
 * Напиши function toArray<T>(value: T): T[], яка перетворює одне значення на масив з одним елементом.
 * Використай string, number та Product.
 *
 * Що перевірити:
 * Перевір результат через assert.deepEqual().
 * Досліди, що відбудеться, якщо передати масив як один аргумент.
 */

function toArray<T>(value: T): T[] {
  return [value];
}

type Product = {
  id: number;
  name: string;
};

assert.deepEqual(
  toArray<Product>({
    id: 1,
    name: "test",
  }),
  [
    {
      id: 1,
      name: "test",
    },
  ],
);
assert.deepEqual(toArray(1), [1]);
assert.deepEqual(toArray("hello"), ["hello"]);

// Дослідження: якщо передати масив як один аргумент,
// T виводиться як number[], а результат має тип number[][] — масив із одним елементом (вкладеним масивом).
const nestedFromArray: number[][] = toArray([1, 2, 3]);
assert.deepEqual(nestedFromArray, [[1, 2, 3]]);

// #endregion

// #region 3. firstOrNull<T>
/*
 * Реалізуй function firstOrNull<T>(items: readonly T[]): T | null.
 * Функція повертає перший елемент або null, якщо масив порожній.
 * Вона не повинна змінювати вхідний масив.
 *
 * Що перевірити:
 * Масив number[], string[], User[] та порожній масив. Додай перевірку readonly-масиву.
 */

function firstOrNull<T>(items: readonly T[]): T | null {
  return items.length > 0 ? items[0] : null;
}

assert.equal(firstOrNull([1, 2]), 1);
assert.equal(firstOrNull(["1", "2"]), "1");
assert.deepEqual(
  firstOrNull<User>([
    {
      id: 1,
      name: "Name_!",
    },
  ]),
  {
    id: 1,
    name: "Name_!",
  },
);
assert.equal(firstOrNull([]), null);

// #endregion

// #region 4. Generic Box<T>
/*
 * Створи type Box<T> з value: T і createdAt: Date.
 * Реалізуй createBox<T>(value: T): Box<T>.
 * Тип значення повинен визначатися автоматично, без обов'язкового явного зазначення T.
 *
 * Що перевірити:
 * Створи Box<number>, Box<string> і Box<User>. Перевір value та createdAt instanceof Date.
 */

type Box<T> = {
  value: T;
  createdAt: Date;
};

function createBox<T>(value: T): Box<T> {
  return {
    value,
    createdAt: new Date(),
  };
}

const boxNumber = createBox<number>(1);
assert.equal(boxNumber.value, 1);
assert.equal(boxNumber.createdAt instanceof Date, true);

const boxString = createBox("1");
assert.equal(boxString.value, "1");
assert.equal(boxString.createdAt instanceof Date, true);

const boxUser = createBox<User>({
  id: 1,
  name: "Name_1",
});
assert.deepEqual(boxUser.value, {
  id: 1,
  name: "Name_1",
});
assert.equal(boxUser.createdAt instanceof Date, true);

// #endregion

// #region 5. Кілька Generic-параметрів
/*
 * Напиши function createPair<T, U>(first: T, second: U): [T, U].
 * Після цього створи type KeyValuePair<K, V> із key: K, value: V та функцію createKeyValuePair<K, V>().
 *
 * Що перевірити:
 * Перевір [string, number], [number, boolean], KeyValuePair<string, number> та KeyValuePair<number, User>.
 */

function createPair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

type KeyValuePair<K, V> = {
  key: K;
  value: V;
};

function createKeyValuePair<K, V>(key: K, value: V): KeyValuePair<K, V> {
  return {
    key,
    value,
  };
}

// 1. [string, number]
const pairStringNumber: [string, number] = createPair("age", 30);
assert.deepEqual(pairStringNumber, ["age", 30]);

// 2. [number, boolean]
const pairNumberBoolean: [number, boolean] = createPair(1, true);
assert.deepEqual(pairNumberBoolean, [1, true]);

// 3. KeyValuePair<string, number>
const kvStringNumber: KeyValuePair<string, number> = createKeyValuePair(
  "score",
  100,
);
assert.deepEqual(kvStringNumber, { key: "score", value: 100 });

// 4. KeyValuePair<number, User>
const user: User = { id: 1, name: "Alice" };
const kvNumberUser: KeyValuePair<number, User> = createKeyValuePair(1, user);
assert.deepEqual(kvNumberUser, {
  key: 1,
  value: { id: 1, name: "Alice" },
});

// #endregion
