import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 1 — Закріплення основ

// #region 21. Identifier Formatter
/*
 * Створи type Identifier = string | number | null.
 * Напиши formatIdentifier(id: Identifier): string.
 * Для string повертай 'STR-значення', для number — 'NUM-значення', а для null — 'UNKNOWN'.
 *
 * Що перевірити:
 * Перевір 'abc', 123, 0, null та спробу передати boolean.
 */

type Identifier = string | number | null;

function formatIdentifier(id: Identifier): string {
  if (typeof id === "string") {
    return `STR-${id}`;
  }
  if (typeof id === "number") {
    return `NUM-${id}`;
  }

  return "UNKNOWN";
}

console.log("STR-abc", formatIdentifier("abc"));
console.log("NUM-123", formatIdentifier(123));
console.log("0", formatIdentifier(0));
console.log("NULL", formatIdentifier(null));

// @ts-expect-error - Error: Argument of type 'true' is not assignable to parameter of type 'Identifier'.
console.log("BOOLEAN", formatIdentifier(true));

// #endregion

// #region 22. User Access Status
/*
 * Створи type AccountStatus = 'active' | 'blocked' | 'pending' | 'deleted'.
 * Створи type Account з readonly id: string, email: string, status: AccountStatus.
 * Напиши canLogin(account: Account): boolean, яка повертає true тільки для active.
 *
 * Що перевірити:
 * Створи чотири об'єкти з різними статусами. Перевір усі результати через assert.
 */

type AccountStatus = "active" | "blocked" | "pending" | "deleted";
type Account = {
  readonly id: string;
  email: string;
  status: AccountStatus;
};

function canLogin(account: Account): boolean {
  return account.status === "active";
}

const account1: Account = {
  id: "1",
  email: "test1@test.com",
  status: "active",
};
const account2: Account = {
  id: "2",
  email: "test2@test.com",
  status: "blocked",
};
const account3: Account = {
  id: "3",
  email: "test3@test.com",
  status: "deleted",
};
const account4: Account = {
  id: "4",
  email: "test4@test.com",
  status: "pending",
};

assert.equal(canLogin(account1), true);
assert.equal(canLogin(account2), false);
assert.equal(canLogin(account3), false);
assert.equal(canLogin(account4), false);

// #endregion

// #region 23. Nullable Date
/*
 * Створи type DateInput = Date | string | null.
 * Напиши formatDate(value: DateInput): string.
 * Для null повертай 'No date', для Date — ISO-рядок, а для string — перетворюй значення на Date та повертай ISO-рядок.
 * Некоректна дата повинна спричиняти Error.
 *
 * Що перевірити:
 * Date, ISO-рядок, null та рядок 'invalid-date'. Використай instanceof.
 */

type DateInput = Date | string | null;

function formatDate(value: DateInput): string {
  if (value === null) {
    return "No date";
  }
  if (typeof value === "string") {
    return new Date(value).toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }

  return "Invalid date";
}

const dateISO = new Date().toISOString();

console.log("formatDate Null", formatDate(null));
console.log("formatDate dateISO", formatDate(dateISO));
console.log("formatDate Date", formatDate(new Date()));
assert.throws(() => formatDate("invalid-date"), RangeError);

// #endregion

// #region 24. Intersection Employee
/*
 * Створи type Identifiable з readonly id: string,
 * type Timestamps з createdAt: Date і updatedAt: Date
 * та type EmployeeData з name, email, salary.
 * Створи type EmployeeEntity як перетин усіх трьох типів.
 * Реалізуй updateSalary(employee: EmployeeEntity, salary: number): EmployeeEntity, яка повертає нову сутність і оновлює updatedAt.
 *
 * Що перевірити:
 * Перевір нову зарплату, незмінність початкового об'єкта та помилку для некоректної зарплати.
 */

type Identifiable = {
  readonly id: string;
};

type Timestamps = {
  createdAt: Date;
  updatedAt: Date;
};

type EmployeeData = {
  name: string;
  email: string;
  salary: number;
};

type EmployeeEntity = Identifiable & Timestamps & EmployeeData;

function updateSalary(
  employee: EmployeeEntity,
  salary: number,
): EmployeeEntity {
  if (salary <= 0 || !Number.isFinite(salary)) {
    throw new Error("Salary is not correct");
  }

  return {
    ...employee,
    salary,
    updatedAt: new Date(),
  };
}

const employee1: EmployeeEntity = {
  id: "1",
  name: "Name",
  email: "test@test.com",
  salary: 15,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const updatedEmployee1: EmployeeEntity = updateSalary(employee1, 20);

assert.equal(updatedEmployee1.salary, 20);
assert.notStrictEqual(updatedEmployee1.updatedAt, employee1.updatedAt);

assert.throws(() => updateSalary(employee1, -20), /Salary is not correct/);

// #endregion

// #region 25. Union масивів
/*
 * Створи type Customer з id: string, name: string та type Product з id: string, price: number.
 * Оголоси HomogeneousList = Customer[] | Product[] і MixedList = (Customer | Product)[].
 * Напиши getAllIds(list: MixedList): string[] і getTotalProductPrice(list: MixedList): number.
 * Для визначення товару використовуй in.
 *
 * Що перевірити:
 * Масив із двома товарами і двома клієнтами. Перевір усі ID та суму цін лише товарів.
 */

type Customer = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  price: number;
};

type HomogeneousList = Customer[] | Product[];
type MixedList = (Customer | Product)[];

function getAllIds(list: MixedList): string[] {
  return list.map((item) => item.id);
}

function getTotalProductPrice(list: MixedList): number {
  return list.reduce((accum, item) => {
    if ("price" in item) {
      return accum + item.price;
    }
    return accum;
  }, 0);
}

const list: MixedList = [
  { id: "1", name: "Customer_1" },
  { id: "2", name: "Customer_2" },
  { id: "3", price: 5 },
  { id: "4", price: 10 },
];

const allIds = getAllIds(list);
const totalPrice = getTotalProductPrice(list);

assert.deepEqual(allIds, ["1", "2", "3", "4"]);
assert.equal(totalPrice, 15);

// #endregion
