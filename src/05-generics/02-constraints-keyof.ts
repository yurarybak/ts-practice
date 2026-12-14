import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 2 — Constraints та keyof

// #region 6. lastOrNull<T>
/*
 * Реалізуй function lastOrNull<T>(items: readonly T[]): T | null.
 * Потрібно повернути останній елемент без мутації масиву.
 *
 * Що перевірити:
 * number[], string[], масив об'єктів, порожній масив. Перевір, що початковий масив не змінився.
 */

function lastOrNull<T>(items: readonly T[]): T | null {
  return items.length > 0 ? items[items.length - 1] : null;
}

assert.equal(lastOrNull([1, 2, 3]), 3);
assert.equal(lastOrNull(["1", "2", "3"]), "3");
assert.deepEqual(lastOrNull([{ id: 1 }, { id: 2 }]), { id: 2 });
assert.deepEqual(lastOrNull([]), null);

// #endregion

// #region 7. Generic filterItems<T>
/*
 * Напиши function filterItems<T>(items: readonly T[], predicate: (item: T) => boolean): T[].
 * Використай її для фільтрації чисел > 10, рядків, що починаються з 'A', та товарів із price >= 100.
 *
 * Що перевірити:
 * Три масиви різних типів. Перевір граничне значення price=100 і порожній масив.
 */

function filterItems<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
): T[] {
  return items.filter(predicate);
}

function filterNumber(number: number): boolean {
  return number > 10;
}

function filterString(str: string): boolean {
  return str.startsWith("A");
}

type Product = {
  id: string;
  price: number;
  isAvailable: boolean;
};

function filterProduct(product: Product): boolean {
  return product.price >= 100;
}

assert.deepEqual(filterItems([1, 2, 20], filterNumber), [20]);
assert.deepEqual(filterItems(["A", "B", "C"], filterString), ["A"]);
assert.deepEqual(
  filterItems(
    [
      {
        id: "1",
        price: 100,
        isAvailable: true,
      },
      {
        id: "2",
        price: 10,
        isAvailable: true,
      },
    ],
    filterProduct,
  ),
  [{ id: "1", price: 100, isAvailable: true }],
);

// #endregion

// #region 8. Generic Constraint — HasId
/*
 * Створи type Identifiable = { readonly id: string }.
 * Напиши function getIds<T extends Identifiable>(items: readonly T[]): string[], яка повертає всі id.
 * Використай User і Product з різними додатковими полями.
 *
 * Що перевірити:
 * Перевір обидві сутності. Спробуй викликати getIds([{ name: 'John' }]) і переконайся, що TypeScript забороняє такий виклик.
 */

type Identifiable = {
  readonly id: string;
};

function getIds<T extends Identifiable>(items: readonly T[]): string[] {
  return items.map((item) => item.id);
}

type User = {
  id: string;
  name: string;
  age: number;
};

assert.deepEqual(
  getIds<User>([
    {
      id: "1",
      name: "Name_1",
      age: 20,
    },
    {
      id: "2",
      name: "Name_2",
      age: 20,
    },
  ]),
  ["1", "2"],
);

assert.deepEqual(
  getIds<Product>([
    {
      id: "1",
      price: 10,
      isAvailable: true,
    },
    {
      id: "2",
      price: 20,
      isAvailable: true,
    },
  ]),
  ["1", "2"],
);

// Error: Object literal may only specify known properties, and 'name' does not exist in type 'Identifiable'.
// getIds([{ name: "John" }]);

// #endregion

// #region 9. keyof — getProperty<T, K>
/*
 * Реалізуй function getProperty<T extends object, K extends keyof T>(object: T, key: K): T[K].
 * Використай User з id, name, age та Product з id, price, isAvailable.
 *
 * Що перевірити:
 * Перевір усі типи властивостей. Через @ts-expect-error продемонструй помилку для ключа, якого немає в об'єкті.
 */

function getProperty<T extends object, K extends keyof T>(
  object: T,
  key: K,
): T[K] {
  return object[key];
}

assert.deepEqual(
  getProperty(
    {
      id: "1",
      name: "Name_1",
      age: 20,
    },
    "id",
  ),
  "1",
);

assert.deepEqual(
  getProperty(
    {
      id: "1",
      price: 10,
      isAvailable: true,
    },
    "price",
  ),
  10,
);

// assert.deepEqual(
//   getProperty(
//     {
//       id: "1",
//       price: 10,
//       isAvailable: true,
//     },
//     // @ts-expect-error - Error: Argument of type '"price_1"' is not assignable to parameter of type '"id" | "price" | "isAvailable"'.
//     "price_1",
//   ),
//   10,
// );

// #endregion

// #region 10. Generic updateProperty<T, K>
/*
 * Напиши function updateProperty<T extends object, K extends keyof T>(object: T, key: K, value: T[K]): T.
 * Вона повинна повертати новий об'єкт, зберігаючи початковий без змін.
 *
 * Що перевірити:
 * Онови User.name, User.age, Product.price.
 * Перевір, що TypeScript забороняє передати string як значення для age.
 * Використай assert.notStrictEqual для перевірки нового об'єкта.
 */

function updateProperty<T extends object, K extends keyof T>(
  object: T,
  key: K,
  value: T[K],
): T {
  return {
    ...object,
    [key]: value,
  };
}

const user: User = {
  id: "1",
  name: "Name_1",
  age: 20,
};

const product: Product = {
  id: "1",
  price: 20,
  isAvailable: true,
};

// 1. Оновлення User.name + перевірка, що це новий об'єкт і оригінал не змінено
const updatedUserName = updateProperty(user, "name", "name_1_updated");
assert.notStrictEqual(updatedUserName, user);
assert.deepEqual(updatedUserName, {
  id: "1",
  name: "name_1_updated",
  age: 20,
});
assert.deepEqual(user, {
  id: "1",
  name: "Name_1",
  age: 20,
});

// 2. Оновлення User.age
const updatedUserAge = updateProperty(user, "age", 21);
assert.notStrictEqual(updatedUserAge, user);
assert.deepEqual(updatedUserAge, {
  id: "1",
  name: "Name_1",
  age: 21,
});

// 3. Оновлення Product.price
const updatedProductPrice = updateProperty(product, "price", 21);
assert.notStrictEqual(updatedProductPrice, product);
assert.deepEqual(updatedProductPrice, {
  id: "1",
  price: 21,
  isAvailable: true,
});
assert.deepEqual(product, {
  id: "1",
  price: 20,
  isAvailable: true,
});

// 4. TypeScript забороняє передати string як значення для age (T["age"] === number):
// updateProperty(user, "age", "21");
// Error: Argument of type 'string' is not assignable to parameter of type 'number'.

// #endregion
