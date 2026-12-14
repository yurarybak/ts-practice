import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 1 — Базове звуження

// #region 21. Identifier із null та undefined
/*
 * Створи type Identifier = string | number | null | undefined.
 * Реалізуй formatIdentifier(id: Identifier): string.
 * Для рядка повертай 'STR-значення', для числа — 'NUM-значення', а для null та undefined — 'UNKNOWN'.
 * Використай typeof і точну перевірку nullish-значень.
 *
 * Що перевірити:
 * 'abc', 123, 0, '', null, undefined. Обов'язково перевір результати через assert.equal().
 */

type Identifier = string | number | null | undefined;

function formatIdentifier(id: Identifier): string {
  if (typeof id === "string") {
    return `STR-${id}`;
  }
  if (typeof id === "number") {
    return `NUM-${id}`;
  }

  if (id === null || id === undefined) {
    return "UNKNOWN";
  }

  return "UNKNOWN";
}

assert.equal(formatIdentifier("1"), "STR-1");
assert.equal(formatIdentifier(1), "NUM-1");
assert.equal(formatIdentifier(""), "STR-");
assert.equal(formatIdentifier(null), "UNKNOWN");
assert.equal(formatIdentifier(undefined), "UNKNOWN");

// #endregion

// #region 22. Array.isArray — Message Formatter
/*
 * Створи type Message = string | string[] | null.
 * Напиши formatMessage(message: Message): string.
 * Рядок повертай без змін, масив рядків з'єднуй через ', ', для null повертай 'No message'.
 * Використай Array.isArray().
 *
 * Що перевірити:
 * 'Hello', ['Hello','World'], [], '', null. Порожній масив повинен повертати ''.
 */

type Message = string | string[] | null;

function formatMessage(message: Message): string {
  if (Array.isArray(message)) {
    return message.length ? message.join(", ") : "";
  }

  if (typeof message === "string") {
    return message;
  }

  return "No message";
}

assert.equal(formatMessage("Hello"), "Hello");
assert.equal(formatMessage(["Hello", "World"]), "Hello, World");
assert.equal(formatMessage([]), "");
assert.equal(formatMessage(""), "");
assert.equal(formatMessage(null), "No message");

// #endregion

// #region 23. instanceof — Error Formatter
/*
 * Створи type ErrorInput = Error | string | null.
 * Реалізуй getErrorMessage(error: ErrorInput): string.
 * Для Error повертай error.message, для string — сам рядок, для null — 'Unknown error'.
 * Використай instanceof.
 *
 * Що перевірити:
 * new Error('Database failed'), 'Connection lost', '', null. Усі значення через assert.
 */

type ErrorInput = Error | string | null;

function getErrorMessage(error: ErrorInput): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "Unknown error";
}

assert.equal(getErrorMessage(new Error("Database failed")), "Database failed");
assert.equal(getErrorMessage("Connection lost"), "Connection lost");
assert.equal(getErrorMessage(""), "");
assert.equal(getErrorMessage(null), "Unknown error");

// #endregion

// #region 24. Optional Fields — User Profile
/*
 * Створи type UserProfile з id: string, name: string, age?: number, phone?: string.
 * Напиши getAgeLabel(user: UserProfile): string, яка повертає 'Age: N' або 'Age not provided'.
 * Напиши getPhone(user): string — телефон або 'Phone not provided'.
 * Не використовуй truthiness для визначення відсутності значення.
 *
 * Що перевірити:
 * age=25, age=0, відсутній age; phone='', phone='+380...', відсутній phone.
 * Значення 0 та '' не повинні трактуватися як відсутні.
 */

type UserProfile = {
  id: string;
  name: string;
  age?: number;
  phone?: string;
};

function getAgeLabel(user: UserProfile): string {
  if (user.age === undefined) {
    return "Age not provided";
  }

  return `Age: ${user.age}`;
}

function getPhone(user: UserProfile): string {
  if (user.phone === undefined) {
    return "Phone not provided";
  }

  return user.phone;
}

assert.equal(getAgeLabel({ id: "1", name: "Anna", age: 25 }), "Age: 25");
assert.equal(getAgeLabel({ id: "2", name: "Baby", age: 0 }), "Age: 0");
assert.equal(getAgeLabel({ id: "3", name: "Max" }), "Age not provided");

assert.equal(getPhone({ id: "1", name: "Anna", phone: "" }), "");
assert.equal(
  getPhone({ id: "2", name: "Anna", phone: "+380501234567" }),
  "+380501234567",
);
assert.equal(getPhone({ id: "3", name: "Anna" }), "Phone not provided");

// #endregion

// #region 25. Date Narrowing із перевіркою валідності
/*
 * Створи type DateValue = Date | string | null.
 * Реалізуй getTimestamp(value: DateValue): number | null.
 * Для null повертай null, для Date або рядка — Unix timestamp у мілісекундах.
 * Некоректні дати повинні спричиняти Error.
 * Використай instanceof і Number.isNaN().
 *
 * Що перевірити:
 * Валідна Date, ISO-рядок, null, 'invalid-date', new Date(NaN). Для помилок assert.throws().
 */

type DateValue = Date | string | null;

function getTimestamp(value: DateValue): number | null {
  if (value === null) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${String(value)}`);
  }

  return date.getTime();
}

// 1. Валідна Date
const knownDate = new Date("2026-01-01T00:00:00.000Z");
assert.equal(getTimestamp(knownDate), knownDate.getTime());

// 2. ISO-рядок
assert.equal(
  getTimestamp("2026-01-01T00:00:00.000Z"),
  Date.parse("2026-01-01T00:00:00.000Z"),
);

// 3. null
assert.equal(getTimestamp(null), null);

// 4. Некоректні дати -> Error
assert.throws(() => getTimestamp("invalid-date"), Error);
assert.throws(() => getTimestamp(new Date(NaN)), Error);

// #endregion
