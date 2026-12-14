import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 1 — Основи перевантажень

// #region 1. Нормалізація рядків і чисел
/*
 * Базова · overloads, typeof, union
 *
 * Мета
 * Навчитися пов’язувати тип аргументу з типом результату через дві overload signatures.
 *
 * Стартовий код
 * function normalizeValue01(value: string): string;
 * function normalizeValue01(value: number): number;
 *
 * function normalizeValue01(
 *   value: string | number,
 * ): string | number {
 *   // TODO: реалізуй дві гілки
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Рядок: поверни value.trim().toLowerCase().
 * Число: поверни Math.round(value);
 * для NaN, Infinity або -Infinity кидай RangeError("Invalid number").
 * Не використовуй any, перевантаження повинні зберігати різні типи результату.
 * Не додавай union overload: у задачі №7 окремо розберемо, чому це важливо.
 *
 * Приклади очікуваної поведінки
 * normalizeValue01("  HELLO  "); // "hello"
 * normalizeValue01("  ");       // ""
 * normalizeValue01(12.6);        // 13
 * normalizeValue01(-2.6);        // -3
 *
 * Runtime-тести
 * Рядки з пробілами, великими літерами, порожній та лише з пробілів.
 * Додатне, від’ємне, ціле число;
 * перевірка відсутності зміни типу результату.
 * Number.NaN, Infinity, -Infinity мають призводити до RangeError.
 *
 * Compile-time тести (tsc --noEmit)
 * const output01a: string = normalizeValue01(" A ") компілюється.
 * const output01b: number = normalizeValue01(1.5) компілюється.
 * @ts-expect-error для присвоєння результату числового overload у string, а рядкового — у number.
 * @ts-expect-error для normalizeValue01(true).
 */

function normalizeValue01(value: string): string;
function normalizeValue01(value: number): number;

function normalizeValue01(value: string | number): string | number {
  if (typeof value === "string") {
    return value.trim().toLowerCase();
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new RangeError("Invalid number");
    }
    return Math.round(value);
  }

  throw new TypeError("Invalid type");
}

normalizeValue01("  HELLO  "); // "hello"
normalizeValue01("  "); // ""
normalizeValue01(12.6); // 13
normalizeValue01(-2.6); // -3

assert.equal(normalizeValue01("  HeLLo World  "), "hello world");
assert.equal(normalizeValue01(""), "");
assert.equal(normalizeValue01("  "), "");
assert.equal(normalizeValue01(12.6), 13);
assert.equal(normalizeValue01(-2.6), -3);
assert.equal(normalizeValue01(7), 7);
assert.equal(typeof normalizeValue01(" A "), "string");
assert.equal(typeof normalizeValue01(1.5), "number");
for (const bad of [Number.NaN, Infinity, -Infinity]) {
  assert.throws(() => normalizeValue01(bad), RangeError);
}

const output01a: string = normalizeValue01(" A ");
const output01b: number = normalizeValue01(1.5);
// @ts-expect-error - the number overload returns number, not string
const wrong01a: string = normalizeValue01(1.5);
// @ts-expect-error - the string overload returns string, not number
const wrong01b: number = normalizeValue01(" A ");
assert.throws(() => {
  // @ts-expect-error - boolean matches no overload
  normalizeValue01(true);
}, TypeError);

// #endregion

// #region 2. Типізоване читання налаштувань
/*
 * Базова · literal overloads, return types, configuration
 *
 * Мета
 * Створити кілька overload signatures для ключів конфігурації, що повертають різні типи.
 *
 * Стартовий код
 * const APP_SETTINGS_02 = {
 *   host: "localhost",
 *   appName: "warehouse-api",
 *   port: 3000,
 *   enabled: true,
 * };
 *
 * type TextKey02 = "host" | "appName";
 * type NumericKey02 = "port";
 * type BooleanKey02 = "enabled";
 *
 * function getSetting02(key: TextKey02): string;
 * function getSetting02(key: NumericKey02): number;
 * function getSetting02(key: BooleanKey02): boolean;
 *
 * function getSetting02(
 *   key: TextKey02 | NumericKey02 | BooleanKey02,
 * ): string | number | boolean {
 *   // TODO
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Функція повертає значення відповідного ключа з APP_SETTINGS_02;
 * жодних if за конкретними ключами не потрібно, якщо можна використати індексний доступ.
 * Залиш три публічні overloads: текстові, числові та boolean-ключі.
 * Не змінюй APP_SETTINGS_02 та не дублюй його значення у функції.
 * У власному поясненні зазнач, чому реалізація приймає Union усіх ключів, але ззовні виклики
 *   перевіряються через overloads.
 *
 * Приклади очікуваної поведінки
 * getSetting02("host");    // "localhost" (тип string)
 * getSetting02("port");    // 3000 (тип number)
 * getSetting02("enabled"); // true (тип boolean)
 *
 * Runtime-тести
 * Правильні значення кожного із чотирьох ключів.
 * Відсутність побічних ефектів, виклик кілька разів повертає стабільний результат.
 *
 * Compile-time тести (tsc --noEmit)
 * const name02: string = getSetting02("appName") компілюється.
 * const port02: number = getSetting02("port") компілюється.
 * @ts-expect-error для getSetting02("timeout").
 * @ts-expect-error для const wrong02: string = getSetting02("enabled").
 * Поясни, чому змінна з типом "host" | "port" не підходить до цих трьох overloads без звуження
 *   або додаткової сигнатури.
 */

const APP_SETTINGS_02 = {
  host: "localhost",
  appName: "warehouse-api",
  port: 3000,
  enabled: true,
};

type TextKey02 = "host" | "appName";
type NumericKey02 = "port";
type BooleanKey02 = "enabled";

function getSetting02(key: TextKey02): string;
function getSetting02(key: NumericKey02): number;
function getSetting02(key: BooleanKey02): boolean;

function getSetting02(
  key: TextKey02 | NumericKey02 | BooleanKey02,
): string | number | boolean {
  return APP_SETTINGS_02[key];
}

assert.equal(getSetting02("host"), "localhost");
assert.equal(getSetting02("port"), 3000);
assert.equal(getSetting02("enabled"), true);
assert.equal(getSetting02("appName"), "warehouse-api");
assert.equal(getSetting02("port"), getSetting02("port"));
assert.deepEqual(APP_SETTINGS_02, {
  host: "localhost",
  appName: "warehouse-api",
  port: 3000,
  enabled: true,
});

const name02: string = getSetting02("appName");
const port02: number = getSetting02("port");
// @ts-expect-error - "timeout" is not a known setting key
getSetting02("timeout");
// @ts-expect-error - "enabled" returns boolean, not string
const wrong02: string = getSetting02("enabled");

// #endregion

// #region 3. Конструктор дати з двома режимами
/*
 * Середня · arity overloads, Date, validation
 *
 * Мета
 * Навчитися перевантажувати функцію за кількістю аргументів, а не тільки за їхнім типом.
 *
 * Стартовий код
 * function createSafeDate03(timestampMs: number): Date;
 * function createSafeDate03(
 *   year: number,
 *   monthIndex: number,
 *   day: number,
 * ): Date;
 *
 * function createSafeDate03(
 *   a: number,
 *   b?: number,
 *   c?: number,
 * ): Date {
 *   // TODO
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Режим одного аргументу: створюй new Date(timestampMs);
 * відхиляй NaN, нескінченності та дати, для яких getTime() повертає NaN.
 * Режим трьох аргументів: year — ціле у діапазоні 1900–9999;
 * monthIndex — ціле від 0 до 11;
 * day — ціле від 1 до фактичної кількості днів місяця.
 * Створюй дату у локальному часовому поясі через new Date(year, monthIndex, day), а потім перевір,
 *   що всі три компоненти збігаються (не допускай автоматичного перенесення 30 лютого на березень).
 * Для невалідного вводу кидай RangeError("Invalid date").
 * За правилами TypeScript дозволені лише 1 або 3 аргументи;
 * режим із 2 аргументами — помилка компіляції.
 *
 * Приклади очікуваної поведінки
 * createSafeDate03(0).getTime();           // 0
 * createSafeDate03(2024, 1, 29).getDate();  // 29
 * createSafeDate03(2026, 11, 9).getMonth(); // 11
 * createSafeDate03(2025, 1, 29);           // RangeError
 *
 * Runtime-тести
 * Unix timestamp 0, додатний і від’ємний timestamp, NaN, Infinity, надто велике значення.
 * Високосний 2024-02-29 та невалідний 2025-02-29.
 * Місяці -1 та 12, день 0 та 32, нецілий рік, день або місяць.
 * Для локального режиму перевіряй getFullYear(), getMonth(), getDate();
 * не порівнюй ISO-рядок, який залежить від timezone.
 *
 * Compile-time тести (tsc --noEmit)
 * createSafeDate03(0) і createSafeDate03(2026, 11, 9) мають тип Date.
 * @ts-expect-error для createSafeDate03(2026, 11).
 * @ts-expect-error для createSafeDate03("2026") та createSafeDate03().
 */

function createSafeDate03(timestampMs: number): Date;
function createSafeDate03(year: number, monthIndex: number, day: number): Date;

function createSafeDate03(a: number, b?: number, c?: number): Date {
  if (b === undefined && c === undefined) {
    if (!Number.isFinite(a)) {
      throw new RangeError("Invalid date");
    }
    const date = new Date(a);
    if (Number.isNaN(date.getTime())) {
      throw new RangeError("Invalid date");
    }
    return date;
  }

  if (b !== undefined && c !== undefined) {
    const year = a;
    const monthIndex = b;
    const day = c;

    if (!Number.isInteger(year) || year < 1900 || year > 9999) {
      throw new RangeError("Invalid date");
    }
    if (!Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
      throw new RangeError("Invalid date");
    }
    if (!Number.isInteger(day) || day < 1 || day > 31) {
      throw new RangeError("Invalid date");
    }

    const date = new Date(year, monthIndex, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== monthIndex ||
      date.getDate() !== day
    ) {
      throw new RangeError("Invalid date");
    }
    return date;
  }

  throw new TypeError("Invalid number of arguments");
}

assert.equal(createSafeDate03(0).getTime(), 0);
assert.equal(createSafeDate03(2024, 1, 29).getDate(), 29);
assert.equal(createSafeDate03(2026, 11, 9).getMonth(), 11);
assert.equal(createSafeDate03(1_700_000_000_000).getTime(), 1_700_000_000_000);
assert.equal(createSafeDate03(-1000).getTime(), -1000);
for (const bad of [Number.NaN, Infinity, 8.64e15 + 1]) {
  assert.throws(() => createSafeDate03(bad), RangeError);
}

const leap03 = createSafeDate03(2024, 1, 29);
assert.deepEqual(
  [leap03.getFullYear(), leap03.getMonth(), leap03.getDate()],
  [2024, 1, 29],
);
const invalidDates03: [number, number, number][] = [
  [2025, 1, 29], // not a leap year
  [2026, -1, 1],
  [2026, 12, 1],
  [2026, 0, 0],
  [2026, 0, 32],
  [2026.5, 0, 1],
  [2026, 0.5, 1],
  [2026, 0, 1.5],
];
for (const [year, month, day] of invalidDates03) {
  assert.throws(() => createSafeDate03(year, month, day), RangeError);
}

const date03a: Date = createSafeDate03(0);
const date03b: Date = createSafeDate03(2026, 11, 9);
assert.throws(() => {
  // @ts-expect-error - no overload takes two arguments
  createSafeDate03(2026, 11);
});
assert.throws(() => {
  // @ts-expect-error - a string is not a timestamp
  createSafeDate03("2026");
});
assert.throws(() => {
  // @ts-expect-error - at least one argument is required
  createSafeDate03();
});

// #endregion

// #region 4. Експорт тексту в різних форматах
/*
 * Середня · literal overloads, Uint8Array, union fallback
 *
 * Мета
 * Побудувати API, в якому літеральний параметр формату точно визначає тип результату.
 *
 * Стартовий код
 * type EncodingFormat04 = "text" | "bytes";
 *
 * function encodePayload04(text: string, format: "text"): string;
 * function encodePayload04(text: string, format: "bytes"): Uint8Array;
 * function encodePayload04(
 *   text: string,
 *   format: EncodingFormat04,
 * ): string | Uint8Array;
 *
 * function encodePayload04(
 *   text: string,
 *   format: EncodingFormat04,
 * ): string | Uint8Array {
 *   // TODO
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Режим text повертає рядок **без змін**.
 * Режим bytes повертає новий Uint8Array, сформований UTF-8 кодуванням через TextEncoder.
 * Третій публічний overload потрібен для змінної формату типу "text" | "bytes" і повертає Union.
 * Для порожнього рядка режим bytes повертає порожній Uint8Array.
 * Не використовуй Node.js Buffer: задача має працювати з вбудованим TextEncoder.
 *
 * Приклади очікуваної поведінки
 * encodePayload04("OK", "text");  // "OK"
 * Array.from(encodePayload04("OK", "bytes")); // [79, 75]
 * const mode04: EncodingFormat04 = Math.random() > 0.5 ? "text" : "bytes";
 * const result04 = encodePayload04("Hi", mode04);
 * // result04: string | Uint8Array
 *
 * Runtime-тести
 * ASCII OK, порожній рядок, Unicode Привіт (порівняй із new TextEncoder().encode(...)).
 * Масив байтів має правильний вміст і форму;
 * текст повертається без додаткового trim.
 * Виклики з union-змінною формату коректні;
 * не роби небезпечних приведень типів.
 *
 * Compile-time тести (tsc --noEmit)
 * const encodedText04: string = encodePayload04("x", "text") компілюється.
 * const encodedBytes04: Uint8Array = encodePayload04("x", "bytes") компілюється.
 * Для union-змінної форматів результат має тип string | Uint8Array.
 * @ts-expect-error для format: "base64" і спроби присвоїти bytes-результат змінній string.
 */

type EncodingFormat04 = "text" | "bytes";

function encodePayload04(text: string, format: "text"): string;
function encodePayload04(text: string, format: "bytes"): Uint8Array;
function encodePayload04(
  text: string,
  format: EncodingFormat04,
): string | Uint8Array;

function encodePayload04(
  test: string,
  format: EncodingFormat04,
): string | Uint8Array {
  if (format === "text") {
    return test;
  } else if (format === "bytes") {
    return new TextEncoder().encode(test);
  }
  throw new TypeError("Invalid format");
}

assert.equal(encodePayload04("OK", "text"), "OK");
assert.deepEqual(Array.from(encodePayload04("OK", "bytes")), [79, 75]);
assert.equal(encodePayload04("  OK  ", "text"), "  OK  ");
assert.equal(encodePayload04("", "bytes").length, 0);
assert.ok(encodePayload04("Привіт", "bytes") instanceof Uint8Array);
assert.deepEqual(
  encodePayload04("Привіт", "bytes"),
  new TextEncoder().encode("Привіт"),
);

const mode04: EncodingFormat04 = Math.random() > 0.5 ? "text" : "bytes";
const result04: string | Uint8Array = encodePayload04("Hi", mode04);
assert.ok(typeof result04 === "string" || result04 instanceof Uint8Array);

const encodedText04: string = encodePayload04("x", "text");
const encodedBytes04: Uint8Array = encodePayload04("x", "bytes");
// @ts-expect-error - the union overload returns string | Uint8Array
const wrong04a: string = encodePayload04("Hi", mode04);
// @ts-expect-error - the bytes overload returns Uint8Array, not string
const wrong04b: string = encodePayload04("x", "bytes");
assert.throws(() => {
  // @ts-expect-error - "base64" is not a supported format
  encodePayload04("x", "base64");
}, TypeError);

// #endregion

// #region 5. Пагінація з Generics і Overloads
/*
 * Середня · generics, arity overloads, pagination
 *
 * Мета
 * Поєднати Generic-типізацію елементів із перевантаженням за кількістю аргументів.
 *
 * Стартовий код
 * type Page05<T> = {
 *   items: T[];
 *   page: number;
 *   pageSize: number;
 *   total: number;
 * };
 *
 * function paginate05<T>(items: readonly T[]): T[];
 * function paginate05<T>(
 *   items: readonly T[],
 *   page: number,
 *   pageSize: number,
 * ): Page05<T>;
 *
 * function paginate05<T>(
 *   items: readonly T[],
 *   page?: number,
 *   pageSize?: number,
 * ): T[] | Page05<T> {
 *   // TODO
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Без page і pageSize поверни **нову копію** всього масиву через [...] або еквівалент;
 * тип — T[].
 * Із трьома аргументами поверни Page05<T> з полями items, page, pageSize, total;
 * total — довжина початкового масиву.
 * page — цілочисельне значення від 1;
 * pageSize — ціле від 1 до 100.
 * Інакше кидай RangeError("Invalid pagination").
 * Індексація сторінок починається з 1;
 * для сторінки поза діапазоном items: [], але total незмінний.
 * Мутація вхідного масиву заборонена.
 * В обох режимах результат items — новий масив.
 * Не підтримуй виклик лише з двома аргументами.
 *
 * Приклади очікуваної поведінки
 * const products05 = ["A", "B", "C", "D", "E"] as const;
 * paginate05(products05); // ["A", "B", "C", "D", "E"]
 * paginate05(products05, 2, 2);
 * // { items: ["C", "D"], page: 2, pageSize: 2, total: 5 }
 * paginate05(products05, 4, 2);
 * // { items: [], page: 4, pageSize: 2, total: 5 }
 *
 * Runtime-тести
 * Без пагінації, перша/друга/остання сторінки, сторінка поза межами.
 * Порожній масив, довжина не кратна pageSize.
 * page=0, pageSize=0, pageSize=101, NaN, дробові значення.
 * Оригінальний масив не змінюється;
 * без пагінації результат не має того самого посилання.
 *
 * Compile-time тести (tsc --noEmit)
 * paginate05([1, 2]) має тип number[].
 * paginate05(["a"], 1, 1) має тип Page05<string>.
 * @ts-expect-error для paginate05([1, 2], 1).
 * @ts-expect-error для присвоєння трьохаргументного результату до number[].
 */

type Page05<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

function paginate05<T>(items: readonly T[]): T[];
function paginate05<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): Page05<T>;

function paginate05<T>(
  items: readonly T[],
  page?: number,
  pageSize?: number
): T[] | Page05<T> {
  if (page === undefined && pageSize === undefined) {
    return [...items];
  }

  if (page !== undefined && pageSize !== undefined) {
    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      throw new RangeError("Invalid pagination");
    }

    const total = items.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedItems = items.slice(startIndex, endIndex);

    return {
      items: paginatedItems,
      page,
      pageSize,
      total,
    };
  }

  throw new TypeError("Invalid number of arguments");
}

const products05 = ["A", "B", "C", "D", "E"] as const;
const snapshot05 = [...products05];

const all05 = paginate05(products05);
assert.deepEqual(all05, ["A", "B", "C", "D", "E"]);
assert.notEqual(all05, products05);

assert.deepEqual(paginate05(products05, 1, 2), {
  items: ["A", "B"],
  page: 1,
  pageSize: 2,
  total: 5,
});
assert.deepEqual(paginate05(products05, 2, 2).items, ["C", "D"]);
assert.deepEqual(paginate05(products05, 3, 2).items, ["E"]); // last, incomplete page
assert.deepEqual(paginate05(products05, 4, 2), {
  items: [],
  page: 4,
  pageSize: 2,
  total: 5,
});
assert.deepEqual(paginate05([], 1, 10), {
  items: [],
  page: 1,
  pageSize: 10,
  total: 0,
});
assert.deepEqual([...products05], snapshot05);

const invalidPages05: [number, number][] = [
  [0, 2],
  [1, 0],
  [1, 101],
  [Number.NaN, 2],
  [1.5, 2],
  [1, 2.5],
];
for (const [page, pageSize] of invalidPages05) {
  assert.throws(() => paginate05(products05, page, pageSize), RangeError);
}

const numbers05: number[] = paginate05([1, 2]);
const page05: Page05<string> = paginate05(["a"], 1, 1);
assert.throws(() => {
  // @ts-expect-error - no overload takes two arguments
  paginate05([1, 2], 1);
}, TypeError);
// @ts-expect-error - the three-argument overload returns Page05<number>, not number[]
const wrong05: number[] = paginate05([1, 2], 1, 1);

// #endregion
