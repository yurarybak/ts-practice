import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 3 — Advanced Generics

// #region 31. mapResult<T, U, E>()
/*
 * Створи Result<T, E = string> як Discriminated Union: success=true із data:T або success=false із error:E.
 * Реалізуй mapResult<T, U, E>(result: Result<T, E>, mapper: (data: T) => U): Result<U, E>.
 * Якщо result успішний — перетвори data. Якщо помилка — поверни її без змін і не викликай mapper.
 *
 * Що перевірити:
 * User → UserDto, number → string, помилка-рядок та помилка-об'єкт {code,message}.
 * Перевір, що mapper не викликається для failure, через лічильник викликів.
 */

type SuccessResult<T> = {
  success: true;
  data: T;
};

type FailureResult<E> = {
  success: false;
  error: E;
};

type Result<T, E = string> = SuccessResult<T> | FailureResult<E>;

function mapResult<T, U, E = string>(
  result: Result<T, E>,
  mapper: (data: T) => U,
): Result<U, E> {
  if (result.success === false) {
    return result;
  }

  return {
    success: true,
    data: mapper(result.data),
  };
}

// --- Тести ---
type User = {
  id: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
};

type UserDto = {
  id: string;
  fullName: string;
};

type ApiError = {
  code: number;
  message: string;
};

// 1. User -> UserDto
const userSuccess: Result<User> = {
  success: true,
  data: {
    id: "u-1",
    firstName: "Anna",
    lastName: "Koval",
    passwordHash: "secret_123",
  },
};

const mappedUser = mapResult<User, UserDto>(userSuccess, (user) => ({
  id: user.id,
  fullName: `${user.firstName} ${user.lastName}`,
}));

assert.deepEqual(mappedUser, {
  success: true,
  data: {
    id: "u-1",
    fullName: "Anna Koval",
  },
});

// 2. number -> string
const numberSuccess: Result<number> = {
  success: true,
  data: 42,
};

const mappedNumber = mapResult(numberSuccess, (num) => `Value: ${num}`);
assert.deepEqual(mappedNumber, {
  success: true,
  data: "Value: 42",
});

// 3. Помилка-рядок + перевірка, що mapper не викликається
let stringErrorMapperCalls = 0;
const stringFailure: Result<User, string> = {
  success: false,
  error: "User not found",
};

const mappedStringFailure = mapResult<User, UserDto, string>(
  stringFailure,
  (user) => {
    stringErrorMapperCalls += 1;
    return { id: user.id, fullName: user.firstName };
  },
);

assert.equal(stringErrorMapperCalls, 0);
assert.deepEqual(mappedStringFailure, {
  success: false,
  error: "User not found",
});

// 4. Помилка-об'єкт { code, message } + перевірка лічильника викликів
let objectErrorMapperCalls = 0;
const apiFailure: Result<number, ApiError> = {
  success: false,
  error: { code: 500, message: "Internal Server Error" },
};

const mappedApiFailure = mapResult<number, string, ApiError>(
  apiFailure,
  (num) => {
    objectErrorMapperCalls += 1;
    return String(num);
  },
);

assert.equal(objectErrorMapperCalls, 0);
assert.deepEqual(mappedApiFailure, {
  success: false,
  error: { code: 500, message: "Internal Server Error" },
});

// #endregion

// #region 32. mapAsync<T, U>()
/*
 * Реалізуй async mapAsync<T, U>(items: readonly T[], mapper: (item: T, index: number) => Promise<U>): Promise<U[]>.
 * Обробляй елементи через Promise.all(), зберігай їхній початковий порядок у результаті.
 *
 * Що перевірити:
 * number[] → string[], User[] → UserDto[], порожній масив і rejected Promise від mapper.
 * Для помилки застосуй await assert.rejects().
 */

async function mapAsync<T, U>(
  items: readonly T[],
  mapper: (item: T, index: number) => Promise<U>,
): Promise<U[]> {
  const promises = items.map(mapper);

  return Promise.all(promises);
}

const mappedNumbers: string[] = await mapAsync([10, 20, 30], async (num) =>
  num.toString(),
);
assert.deepEqual(mappedNumbers, ["10", "20", "30"]);

// 2. User[] -> UserDto[]
const users: readonly User[] = [
  { id: "u-1", firstName: "Ivan", lastName: "Petrenko", passwordHash: "" },
  { id: "u-2", firstName: "Olena", lastName: "Shevchenko", passwordHash: "" },
];

const userDtos: UserDto[] = await mapAsync(users, async (user) => ({
  id: user.id,
  fullName: `${user.firstName} ${user.lastName}`,
}));

assert.deepEqual(userDtos, [
  { id: "u-1", fullName: "Ivan Petrenko" },
  { id: "u-2", fullName: "Olena Shevchenko" },
]);

// 3. Порожній масив
const emptyResult: string[] = await mapAsync<number, string>([], async (num) =>
  String(num),
);
assert.deepEqual(emptyResult, []);

// 4. Rejected Promise від mapper
await assert.rejects(
  () =>
    mapAsync([1, 2, 3], async (num) => {
      if (num === 2) {
        throw new Error("Failed on item 2");
      }
      return String(num);
    }),
  {
    name: "Error",
    message: "Failed on item 2",
  },
);

// #endregion

// #region 33. validateArray<T>()
/*
 * Створи validateArray<T>(value: unknown, guard: (item: unknown) => item is T): T[].
 * Перевір, що value є масивом і кожен елемент відповідає guard.
 * Якщо перевірка не проходить, кидай Error. При успіху повертай типізований масив.
 *
 * Що перевірити:
 * Масив рядків, масив User, масив із неправильним елементом, порожній масив та null.
 * Порожній масив повинен проходити перевірку. Без any та as.
 */

function validateArray<T>(
  items: unknown,
  guard: (item: unknown) => item is T,
): T[] {
  if (!Array.isArray(items)) {
    throw new Error("Param items is not an array");
  }

  const isValidItems = items.every(guard);

  if (!isValidItems) {
    throw new Error("Items are not valid");
  }

  return items;
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

type User1 = {
  id: string;
  name: string;
  age?: number;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function isUser(value: unknown): value is User1 {
  if (!isObject(value)) return false;

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    value.id.trim().length > 0 &&
    value.name.trim().length > 0 &&
    (value.age === undefined ||
      (typeof value.age === "number" && Number.isFinite(value.age)))
  );
}

// 1. Масив рядків
const strings: string[] = validateArray(["a", "b", "c"], isString);
assert.deepEqual(strings, ["a", "b", "c"]);

// 2. Масив User
const users2: User1[] = validateArray(
  [
    { id: "1", name: "Alice" },
    { id: "2", name: "Bob" },
  ],
  isUser,
);
assert.deepEqual(users2, [
  { id: "1", name: "Alice" },
  { id: "2", name: "Bob" },
]);

// 3. Масив із неправильним елементом -> Error
assert.throws(() => {
  validateArray(["a", 123, "c"], isString);
}, Error);

assert.throws(() => {
  validateArray([{ id: "1", name: "Alice" }, { id: "2" }], isUser);
}, Error);

// 4. Порожній масив -> проходить перевірку і повертає []
const emptyStrings: string[] = validateArray([], isString);
assert.deepEqual(emptyStrings, []);

// 5. null -> Error
assert.throws(() => {
  validateArray(null, isString);
}, Error);

// #endregion

// #region 34. parseJson<T>()
/*
 * Напиши parseJson<T>(json: string, guard: (value: unknown) => value is T): T.
 * Результат JSON.parse спочатку зберігай як unknown, перевіряй через переданий guard і повертай T тільки після успішної валідації.
 *
 * Що перевірити:
 * Валідний User, валідний Product[], неправильний тип поля, відсутнє поле та синтаксично невалідний JSON.
 * Для негативних випадків assert.throws().
 */

type Product = {
  id: string;
  title: string;
  price: number;
};

function parseJson<T>(json: string, guard: (value: unknown) => value is T): T {
  const parsedJson: unknown = JSON.parse(json);

  if (!guard(parsedJson)) {
    throw new Error("Invalid JSON payload");
  }

  return parsedJson;
}

function isProduct(value: unknown): value is Product {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price)
  );
}

function isProductArray(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every(isProduct);
}

// 1. Валідний User
const userJson = JSON.stringify({ id: "u-1", name: "Olena", age: 28 });
const parsedUser: User1 = parseJson(userJson, isUser);
assert.deepEqual(parsedUser, { id: "u-1", name: "Olena", age: 28 });

// 2. Валідний Product[]
const productsJson = JSON.stringify([
  { id: "p-1", title: "Book", price: 15 },
  { id: "p-2", title: "Pen", price: 3 },
]);
const parsedProducts: Product[] = parseJson(productsJson, isProductArray);
assert.deepEqual(parsedProducts, [
  { id: "p-1", title: "Book", price: 15 },
  { id: "p-2", title: "Pen", price: 3 },
]);

// 3. Неправильний тип поля (age передано як рядок "28" замість числа)
const invalidFieldTypeJson = JSON.stringify({
  id: "u-1",
  name: "Olena",
  age: "28",
});
assert.throws(() => {
  parseJson(invalidFieldTypeJson, isUser);
}, Error);

// 4. Відсутнє поле (немає поля name)
const missingFieldJson = JSON.stringify({ id: "u-1", age: 28 });
assert.throws(() => {
  parseJson(missingFieldJson, isUser);
}, Error);

// 5. Синтаксично невалідний JSON
assert.throws(() => {
  parseJson("{ id: 'broken' }", isUser);
}, Error);

// #endregion

// #region 35. compose<T, U, V>()
/*
 * Реалізуй compose<T, U, V>(first: (value: T) => U, second: (value: U) => V): (value: T) => V.
 * Функція створює нову функцію, яка послідовно застосовує first і second.
 * Generic-параметри повинні встановлювати коректний зв'язок між результатом першої функції та входом другої.
 *
 * Що перевірити:
 * number → string → number, User → email → boolean, перевір результат.
 * Продемонструй через @ts-expect-error, що несумісні first та second заборонені компілятором.
 */

function compose<T, U, V>(
  first: (value: T) => U,
  second: (value: U) => V,
): (value: T) => V {
  return (value) => {
    return second(first(value));
  };
}

// 1. number -> string -> number (наприклад, довжина рядкового представлення числа)
const numberToLength = compose<number, string, number>(
  (num) => `value:${num}`,
  (str) => str.length,
);

const lengthResult: number = numberToLength(12345);
assert.equal(lengthResult, "value:12345".length);
assert.equal(lengthResult, 11);

// 2. User -> email -> boolean (перевірка, чи email належить домену @example.com)
type UserEmail = {
  id: string;
  name: string;
  email: string;
};
const hasExampleEmail = compose<UserEmail, string, boolean>(
  (user) => user.email,
  (email) => email.endsWith("@example.com"),
);

const alice: UserEmail = {
  id: "u-1",
  name: "Alice",
  email: "alice@example.com",
};

const bob: UserEmail = {
  id: "u-2",
  name: "Bob",
  email: "bob@other.org",
};

const aliceResult: boolean = hasExampleEmail(alice);
const bobResult: boolean = hasExampleEmail(bob);

assert.equal(aliceResult, true);
assert.equal(bobResult, false);

// #endregion
