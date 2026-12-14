import assert from "node:assert/strict";
import { error } from "node:console";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 3 — Generic Types

// #region 11. Generic Result<T>
/*
 * Створи type Success<T> з success: true і data: T та type Failure з success: false і error: string.
 * Створи Result<T> як Union.
 * Реалізуй unwrap<T>(result: Result<T>): T — повертає data або кидає Error.
 *
 * Що перевірити:
 * Успішний User, Product[] та помилка. Використай assert.deepEqual та assert.throws.
 */

type User = {
  id: string;
  name: string;
  age: number;
};

type Product = {
  id: string;
  price: number;
  isAvailable: boolean;
};

type Success<T> = {
  success: true;
  data: T;
};

type Failure = {
  success: false;
  error: string;
};

type Result<T> = Success<T> | Failure;

function unwrap<T>(result: Result<T>): T {
  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}

assert.deepEqual(
  unwrap<User>({
    success: true,
    data: {
      id: "1",
      name: "Name_1",
      age: 20,
    },
  }),
  {
    id: "1",
    name: "Name_1",
    age: 20,
  },
);

assert.deepEqual(
  unwrap<Product[]>({
    success: true,
    data: [
      {
        id: "1",
        price: 100,
        isAvailable: true,
      },
    ],
  }),
  [
    {
      id: "1",
      price: 100,
      isAvailable: true,
    },
  ],
);

assert.throws(
  () =>
    unwrap({
      success: false,
      error: "some error",
    }),
  Error,
);

// #endregion

// #region 12. Pagination<T>
/*
 * Створи type PaginatedResult<T> з items: T[], page: number, limit: number, total: number і totalPages: number.
 * Напиши paginate<T>(items: readonly T[], page: number, limit: number): PaginatedResult<T>.
 * Відхиляй нецілі або недодатні page/limit.
 *
 * Що перевірити:
 * User[] та Product[], друга сторінка при limit=2, порожній масив, page=0, limit=NaN та Infinity.
 */

type PaginatedResult<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function paginate<T>(
  items: readonly T[],
  page: number,
  limit: number,
): PaginatedResult<T> {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a positive integer starting from 1");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Limit must be a positive integer starting from 1");
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const end = start + limit;
  const data = items.slice(start, end);
  const totalPages = Math.ceil(total / limit);

  return {
    items: data,
    page,
    limit,
    total,
    totalPages,
  };
}

assert.deepEqual(
  paginate<User>(
    [
      {
        id: "1",
        name: "Name_1",
        age: 20,
      },
      {
        id: "2",
        name: "Name_2",
        age: 23,
      },
      {
        id: "3",
        name: "Name_3",
        age: 32,
      },
      {
        id: "4",
        name: "Name_4",
        age: 33,
      },
    ],
    2,
    2,
  ),
  {
    items: [
      {
        id: "3",
        name: "Name_3",
        age: 32,
      },
      {
        id: "4",
        name: "Name_4",
        age: 33,
      },
    ],
    page: 2,
    limit: 2,
    total: 4,
    totalPages: 2,
  },
);

assert.deepEqual(
  paginate<Product>(
    [
      {
        id: "1",
        price: 5,
        isAvailable: true,
      },
      {
        id: "2",
        price: 10,
        isAvailable: true,
      },
      {
        id: "3",
        price: 100,
        isAvailable: true,
      },
      {
        id: "4",
        price: 200,
        isAvailable: true,
      },
    ],
    2,
    2,
  ),
  {
    items: [
      {
        id: "3",
        price: 100,
        isAvailable: true,
      },
      {
        id: "4",
        price: 200,
        isAvailable: true,
      },
    ],
    page: 2,
    limit: 2,
    total: 4,
    totalPages: 2,
  },
);

// Порожній масив (валідні page та limit)
assert.deepEqual(paginate<Product>([], 1, 2), {
  items: [],
  page: 1,
  limit: 2,
  total: 0,
  totalPages: 0,
});

// Невалідний page = 0
assert.throws(() => {
  paginate<Product>([], 0, 2);
}, Error);

// Невалідний limit = NaN
assert.throws(() => {
  paginate<Product>([], 1, NaN);
}, Error);

// Невалідний limit = Infinity
assert.throws(() => {
  paginate<Product>([], 1, Infinity);
}, Error);

// Нецілий limit
assert.throws(() => {
  paginate<Product>([], 1, 1.5);
}, Error);

// #endregion

// #region 13. pluck<T, K extends keyof T>
/*
 * Напиши function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][].
 * Функція повертає масив значень вказаної властивості.
 *
 * Що перевірити:
 * Для User[] отримай id[], name[], age[]. Перевір, що результат має правильний тип.
 * Невідомий ключ повинен викликати помилку TypeScript.
 */

function pluck<T, K extends keyof T>(items: readonly T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const users: User[] = [
  {
    id: "1",
    name: "Name_1",
    age: 20,
  },
  {
    id: "2",
    name: "Name_2",
    age: 23,
  },
];

// 1. Перевірка значень та типів для id[], name[], age[]
const ids: string[] = pluck(users, "id");
assert.deepEqual(ids, ["1", "2"]);

const names: string[] = pluck(users, "name");
assert.deepEqual(names, ["Name_1", "Name_2"]);

const ages: number[] = pluck(users, "age");
assert.deepEqual(ages, [20, 23]);

// 2. Невідомий ключ викликає помилку TypeScript (бо "email" не входить у keyof User):
// pluck(users, "email");
// Error: Argument of type '"email"' is not assignable to parameter of type 'keyof User'.

// #endregion

// #region 14. Default Generic Parameters
/*
 * Створи type ServiceResult<TData, TError = string> із двома варіантами: success із data: TData та failure із error: TError.
 * Створи type ApiError з code: number і message: string.
 * Продемонструй використання ServiceResult<User> і ServiceResult<User, ApiError>.
 *
 * Що перевірити:
 * Перевір успіх із User, помилку-рядок і помилку-об'єкт. Продемонструй неправильний тип error через @ts-expect-error.
 */

type SuccessResult<TData> = {
  success: true;
  data: TData;
};

type FailureResult<TError> = {
  success: false;
  error: TError;
};

type ServiceResult<TData, TError = string> =
  | SuccessResult<TData>
  | FailureResult<TError>;

type ApiError = {
  code: number;
  message: string;
};

const sampleUser: User = {
  id: "1",
  name: "Name_1",
  age: 20,
};

// 1. Успіх із User (ServiceResult<User>)
const successUserServiceRes: ServiceResult<User> = {
  success: true,
  data: sampleUser,
};
assert.deepEqual(successUserServiceRes, {
  success: true,
  data: { id: "1", name: "Name_1", age: 20 },
});

// 2. Помилка-рядок із дефолтним TError = string у ServiceResult<User>
const failureDefaultErrorRes: ServiceResult<User> = {
  success: false,
  error: "Some error",
};
assert.deepEqual(failureDefaultErrorRes, {
  success: false,
  error: "Some error",
});

// 3. Помилка-об'єкт ApiError у ServiceResult<User, ApiError>
const apiError: ApiError = {
  code: 404,
  message: "User was not found",
};
const failureApiErrorRes: ServiceResult<User, ApiError> = {
  success: false,
  error: apiError,
};
assert.deepEqual(failureApiErrorRes, {
  success: false,
  error: { code: 404, message: "User was not found" },
});

// 4. Неправильний тип error через @ts-expect-error
const invalidDefaultErrorRes: ServiceResult<User> = {
  success: false,
  // @ts-expect-error - за замовчуванням TError є string, а не ApiError
  error: apiError,
};

const invalidApiErrorRes: ServiceResult<User, ApiError> = {
  success: false,
  // @ts-expect-error - для ServiceResult<User, ApiError> очікується ApiError, а не string
  error: "Wrong error type",
};

assert.equal(invalidDefaultErrorRes.success, false);
assert.equal(invalidApiErrorRes.success, false);

// #endregion

// #region 15. Generic isArrayOf<T>
/*
 * Створи isArrayOf<T>(value: unknown, guard: (value: unknown) => value is T): value is T[].
 * Реалізуй прості guards isString() та isPositiveNumber() і використай обидва з isArrayOf().
 *
 * Що перевірити:
 * Масив рядків, масив додатних чисел, змішаний масив, порожній масив та null.
 * Порожній масив повинен повертати true.
 */

function isArrayOf<T>(
  value: unknown,
  guard: (value: unknown) => value is T,
): value is T[] {
  if (!Array.isArray(value)) return false;

  if (!value.length) return true;

  return value.every(guard);
}

function isString(item: unknown): item is string {
  return typeof item === "string";
}

function isPositiveNumber(item: unknown): item is number {
  return typeof item === "number" && item > 0;
}

assert.equal(isArrayOf(["1", "2"], isString), true);
assert.equal(isArrayOf([1, 2], isPositiveNumber), true);
assert.equal(isArrayOf(["hello", 2], isPositiveNumber), false);
assert.equal(isArrayOf([], isPositiveNumber), true);
assert.equal(isArrayOf(null, isPositiveNumber), false);

// #endregion
