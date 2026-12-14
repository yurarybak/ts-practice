import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 2 — Звуження об'єктів

// #region 6. Оператор in
/*
 * Створи Admin з id та permissions: string[], Customer з id та bonusPoints: number.
 * Створи Account = Admin | Customer.
 * Реалізуй getAccountInfo(account: Account): string, використовуючи in.
 *
 * Що перевірити:
 * Адміністратор із двома permissions і клієнт зі 100 балами.
 */

type Admin = {
  id: string;
  permissions: string[];
};

type Customer = {
  id: string;
  bonusPoints: number;
};

type Account = Admin | Customer;

function getAccountInfo(account: Account): string {
  if ("permissions" in account) {
    return `permissions: ${account.permissions.join(" ")}`;
  }

  return `bonusPoints: ${account.bonusPoints}`;
}

const admin: Account = {
  id: "1",
  permissions: ["read", "write"],
};

const customer: Account = {
  id: "2",
  bonusPoints: 100,
};

assert.equal(getAccountInfo(admin), "permissions: read write");
assert.equal(getAccountInfo(customer), "bonusPoints: 100");

// #endregion

// #region 7. Optional Property Narrowing
/*
 * Створи type Employee з name: string, phone?: string.
 * Напиши getPhone(employee: Employee): string, яка повертає телефон або 'Not provided'.
 * Врахуй, що phone може бути порожнім рядком.
 *
 * Що перевірити:
 * Телефон існує, властивість відсутня, phone: ''.
 * Поясни, чому `phone !== undefined` точніше за truthiness у цій вправі.
 */

type Employee = {
  name: string;
  phone?: string;
};

function getPhone(employee: Employee): string {
  if (employee.phone === undefined) {
    return "Not provided";
  }

  return employee.phone;
}

assert.equal(getPhone({ name: "Name_1" }), "Not provided");
assert.equal(getPhone({ name: "Name_1", phone: "" }), "");
assert.equal(getPhone({ name: "Name_1", phone: "+378945612" }), "+378945612");

// #endregion

// #region 8. Equality Narrowing
/*
 * Створи function compareValues(a: string | number, b: string): string.
 * Якщо a === b, поверни `MATCH-${a.toUpperCase()}`.
 * Інакше поверни 'NO MATCH'.
 *
 * Що перевірити:
 * Однакові рядки, різні рядки та числовий a.
 */

function compareValues(a: string | number, b: string): string {
  if (a === b) {
    return `MATCH-${a.toUpperCase()}`;
  }
  return "NO MATCH";
}

assert.equal(compareValues("a", "a"), "MATCH-A");
assert.equal(compareValues("a", "b"), "NO MATCH");
assert.equal(compareValues(1, "b"), "NO MATCH");

// #endregion

// #region 9. Payment Discriminated Union
/*
 * Створи CardPayment з method: 'card', cardLast4;
 * CashPayment з method: 'cash', receivedAmount;
 * BankPayment з method: 'bank', iban.
 * Створи Payment як Union і реалізуй describePayment(payment: Payment): string через switch.
 *
 * Що перевірити:
 * Перевір усі три варіанти та доступ до специфічних полів лише у відповідній гілці.
 */

type CardPayment = {
  method: "card";
  cardLast4: string;
};

type CashPayment = {
  method: "cash";
  receivedAmount: number;
};

type BankPayment = {
  method: "bank";
  iban: string;
};

type Payment = CardPayment | CashPayment | BankPayment;

function exhaustiveCheck(value: never, message = "Unexpected value"): never {
  throw new Error(`${message}: ${JSON.stringify(value)}`);
}

function describePayment(payment: Payment): string {
  switch (payment.method) {
    case "card": {
      return `cardLast4: ${payment.cardLast4}`;
    }
    case "cash": {
      return `receivedAmount: ${payment.receivedAmount}`;
    }
    case "bank": {
      return `iban: ${payment.iban}`;
    }
    default: {
      return exhaustiveCheck(payment);
    }
  }
}

assert.equal(
  describePayment({ method: "card", cardLast4: "1234" }),
  "cardLast4: 1234",
);
assert.equal(
  describePayment({ method: "cash", receivedAmount: 1 }),
  "receivedAmount: 1",
);
assert.equal(describePayment({ method: "bank", iban: "1234" }), "iban: 1234");

// #endregion

// #region 10. never та Exhaustive Switch
/*
 * Створи type OrderStatus = 'pending' | 'paid' | 'cancelled'.
 * Напиши getStatusLabel(status: OrderStatus): string, використовуй assertNever(value: never): never у default.
 * Тимчасово додай 'refunded' і перевір помилку компіляції, після чого додай обробку нового статусу.
 *
 * Що перевірити:
 * Усі чотири статуси після розширення Union; assertNever повинен кидати Error.
 */

type OrderStatus = "pending" | "paid" | "cancelled";

function getStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "pending": {
      return `LABEL: ${status}`;
    }
    case "paid": {
      return `LABEL: ${status}`;
    }
    case "cancelled": {
      return `LABEL: ${status}`;
    }
    default: {
      return exhaustiveCheck(status);
    }
  }
}

assert.equal(getStatusLabel("pending"), "LABEL: pending");
assert.equal(getStatusLabel("paid"), "LABEL: paid");
assert.equal(getStatusLabel("cancelled"), "LABEL: cancelled");

// #endregion
