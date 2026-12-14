import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 3 — Discriminated Union

// #region 11. API Success / Error
/*
 * Створи type Success<T> із success: true, data: T та type Failure із success: false, message: string.
 * Створи Result<T> = Success<T> | Failure.
 * Реалізуй unwrap<T>(result: Result<T>): T.
 *
 * Що перевірити:
 * Перевір успішну відповідь із Product і помилкову відповідь через try/catch. Не використовуй as.
 */

type Success<T> = {
  success: true;
  data: T;
};

type Failure = {
  success: false;
  message: string;
};

type Result<T> = Success<T> | Failure;

function unwrap<T>(result: Result<T>): T {
  if (result.success === false) {
    throw new Error(result.message);
  }

  return result.data;
}

type Product = {
  id: string;
  name: string;
  price: number;
};

const res1: Result<Product> = {
  success: true,
  data: {
    id: "1",
    name: "Product 1",
    price: 12,
  },
};

const res2: Result<Product> = {
  success: false,
  message: "Some error",
};

unwrap(res1);

try {
  unwrap(res2);
} catch (err) {
  console.log(err);
}

// #endregion

// #region 12. Order Status Result
/*
 * Створи type PendingOrder із status: 'pending', id, total та type PaidOrder із status: 'paid', id, total, transactionId.
 * Створи type Order = PendingOrder | PaidOrder. Напиши getTransactionInfo(order: Order): string.
 *
 * Що перевірити:
 * Для pending поверни 'Not paid', для paid — transactionId.
 * Перевір доступ до transactionId без звуження.
 */

type PendingOrder = {
  id: string;
  status: "pending";
  total: number;
};

type PaidOrder = {
  id: string;
  status: "paid";
  total: number;
  transactionId: string;
};

type Order = PendingOrder | PaidOrder;

function getTransactionInfo(order: Order): string {
  // @ts-expect-error - Property 'transactionId' does not exist on type 'PendingOrder'.ts(2339)
  const transactionId = order.transactionId;

  if (order.status === "pending") {
    return "Not paid";
  }
  return order.transactionId;
}

const order1: Order = {
  id: "1",
  status: "paid",
  total: 100,
  transactionId: "paid_order_1",
};

const order2: Order = {
  id: "1",
  status: "pending",
  total: 100,
};

console.log("Paid order", getTransactionInfo(order1));
console.log("Pending order", getTransactionInfo(order2));

// #endregion

// #region 13. User Role Discriminator
/*
 * Створи type Admin з role: 'admin', permissions: string[];
 * type Manager з role: 'manager', department: string;
 * type Client з role: 'client', bonusPoints: number.
 * Усі мають id: string.
 * Створи Account = Admin | Manager | Client.
 * Напиши describeAccount(account: Account): string.
 *
 * Що перевірити:
 * Використай switch(account.role) і перевір три різні ролі.
 */

type Admin = {
  id: string;
  role: "admin";
  permissions: string[];
};

type Manager = {
  id: string;
  role: "manager";
  department: string;
};

type Client = {
  id: string;
  role: "client";
  bonusPoints: number;
};

type Account = Admin | Manager | Client;

function describeAccount(account: Account): string {
  switch (account.role) {
    case "admin": {
      return `Admin account - permissions: ${account.permissions}`;
    }
    case "manager": {
      return `Manager account - department: ${account.department}`;
    }
    default: {
      return `Client account - bonusPoints: ${account.bonusPoints}`;
    }
  }
}

const account1: Account = {
  id: "1",
  role: "admin",
  permissions: ["read", "write"],
};

const account2: Account = {
  id: "2",
  role: "manager",
  department: "Department 1",
};

const account3: Account = {
  id: "3",
  role: "client",
  bonusPoints: 12,
};

console.log("Admin", describeAccount(account1));
console.log("Manager", describeAccount(account2));
console.log("Client", describeAccount(account3));

// #endregion

// #region 14. Конфлікти Intersection
/*
 * Створи type A = { id: string } і type B = { id: number }.
 * Створи type Combined = A & B.
 * Спробуй оголосити const value: Combined з рядковим та числовим id.
 *
 * Що перевірити:
 * Поясни, чому виникає never. Додай два коментарі з поясненням і перевір помилки TypeScript.
 */

type A = {
  id: string;
};

type B = {
  id: number;
};

type Combined = A & B;

const value1: Combined = {
  // @ts-expect-error Error: Type 'number' is not assignable to type 'never'.
  // The expected type comes from property 'id' which is declared here on type 'Combined'
  id: 1,
};

const value2: Combined = {
  // @ts-expect-error Error: Type 'string' is not assignable to type 'never'.
  // The expected type comes from property 'id' which is declared here on type 'Combined'
  id: "2",
};

// #endregion

// #region 15. Generic ApiResult<T>
/*
 * Створи універсальний type ApiResult<T> з двома варіантами: успіх із data: T та помилка з errorCode: number, message: string.
 * Реалізуй handleApiResult<T>(result: ApiResult<T>): T.
 *
 * Що перевірити:
 * Використай Product, Product[] та помилковий результат. Перевір усі сценарії через assert.
 */

type SuccessResult<T> = {
  success: true;
  data: T;
};

type FailureResult = {
  success: false;
  errorCode: number;
  message: string;
};

type ApiResult<T> = SuccessResult<T> | FailureResult;

function handleApiResult<T>(result: ApiResult<T>): T {
  if (result.success === false) {
    throw new Error(result.message);
  }

  return result.data;
}

const apiRes1: ApiResult<Product> = {
  success: true,
  data: {
    id: "1",
    name: "Product 1",
    price: 12,
  },
};

const apiRes2: ApiResult<Product[]> = {
  success: true,
  data: [
    {
      id: "1",
      name: "Product 1",
      price: 12,
    },
    {
      id: "2",
      name: "Product 2",
      price: 120,
    },
  ],
};

const apiRes3: ApiResult<Product> = {
  success: false,
  errorCode: 404,
  message: "Not Found",
};

// 1. Перевірка успішного результату з одним об'єктом Product
const productResult = handleApiResult(apiRes1);
assert.deepEqual(productResult, {
  id: "1",
  name: "Product 1",
  price: 12,
});
assert.equal(productResult.name, "Product 1");

// 2. Перевірка успішного результату з масивом Product[]
const productsListResult = handleApiResult(apiRes2);
assert.equal(productsListResult.length, 2);
assert.deepEqual(productsListResult[1], {
  id: "2",
  name: "Product 2",
  price: 120,
});

// 3. Перевірка помилкового результату (має викинути виняток Error)
assert.throws(
  () => {
    handleApiResult(apiRes3);
  },
  {
    name: "Error",
    message: "Not Found",
  },
);

// #endregion
