import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 2 — Backend і складні контракти

// #region 6. Асинхронний пошук користувачів
/*
 * Середня · async, Promise, readonly arrays
 *
 * Мета
 * Створити асинхронну функцію, що повертає одного користувача або масив результатів залежно від
 *   форми аргументу.
 *
 * Стартовий код
 * type Account06 = {
 *   id: string;
 *   email: string;
 * };
 *
 * const ACCOUNTS_06: readonly Account06[] = [
 *   { id: "u1", email: "a@example.com" },
 *   { id: "u2", email: "b@example.com" },
 *   { id: "u3", email: "c@example.com" },
 * ];
 *
 * function loadAccounts06(id: string): Promise<Account06 | null>;
 * function loadAccounts06(
 *   ids: readonly string[],
 * ): Promise<(Account06 | null)[]>;
 *
 * async function loadAccounts06(
 *   input: string | readonly string[],
 * ): Promise<Account06 | null | (Account06 | null)[]> {
 *   // TODO
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Пошук за одним ID: якщо знайдено, поверни **новий об’єкт-копію**;
 * інакше null.
 * Пошук за масивом ID: поверни масив тієї самої довжини і **в тому самому порядку**;
 * для відсутнього ID постав null на відповідній позиції.
 * Повторювані ID повинні давати повторювані записи (окремі копії).
 * Не видаляй дублікати.
 * Порожній масив ID → [].
 * Вхідний масив і початкові ACCOUNTS_06 не змінюй.
 * Код має містити 2 overload signatures і 1 async implementation.
 *
 * Приклади очікуваної поведінки
 * await loadAccounts06("u2");
 * // { id: "u2", email: "b@example.com" }
 * await loadAccounts06("missing"); // null
 * await loadAccounts06(["u3", "missing", "u1", "u3"]);
 * // [u3, null, u1, u3] у тому самому порядку
 *
 * Runtime-тести
 * Існуючий/відсутній ID, масив із пропусками і дублікатами, порожній readonly-масив.
 * Перевірки нових посилань на об’єкти та відсутність мутацій.
 * Кожен результат у масиві має власний індекс і правильне значення.
 *
 * Compile-time тести (tsc --noEmit)
 * await loadAccounts06("u1") має тип Account06 | null.
 * await loadAccounts06(["u1"]) має тип (Account06 | null)[].
 * @ts-expect-error для loadAccounts06(42).
 * @ts-expect-error для const invalid06: Promise<Account06[]> = loadAccounts06(["u1"]).
 */

type Account06 = {
  id: string;
  email: string;
};

const ACCOUNTS_06: readonly Account06[] = [
  { id: "u1", email: "a@example.com" },
  { id: "u2", email: "b@example.com" },
  { id: "u3", email: "c@example.com" },
];

function loadAccounts06(id: string): Promise<Account06 | null>;
function loadAccounts06(ids: readonly string[]): Promise<(Account06 | null)[]>;

function loadAccounts06(
  input: string | readonly string[],
): Promise<Account06 | null | (Account06 | null)[]> {
  if (typeof input === "string") {
    const account = ACCOUNTS_06.find((acc) => acc.id === input);
    return Promise.resolve(account ? { ...account } : null);
  } else {
    const results = input.map((id) => {
      const account = ACCOUNTS_06.find((acc) => acc.id === id);
      return account ? { ...account } : null;
    });
    return Promise.resolve(results);
  }
}

const accountsSnapshot06 = structuredClone(ACCOUNTS_06);

const u2 = await loadAccounts06("u2");
assert.deepEqual(u2, { id: "u2", email: "b@example.com" });
assert.notEqual(u2, ACCOUNTS_06[1]); // a new copy, not the source object
assert.equal(await loadAccounts06("missing"), null);

const ids06 = ["u3", "missing", "u1", "u3"];
const many06 = await loadAccounts06(ids06);
assert.deepEqual(many06, [
  { id: "u3", email: "c@example.com" },
  null,
  { id: "u1", email: "a@example.com" },
  { id: "u3", email: "c@example.com" },
]);
assert.notEqual(many06[0], many06[3]); // duplicates are separate copies
assert.notEqual(many06[0], ACCOUNTS_06[2]);
assert.deepEqual(ids06, ["u3", "missing", "u1", "u3"]);

const emptyIds06: readonly string[] = [];
assert.deepEqual(await loadAccounts06(emptyIds06), []);

if (u2) u2.email = "changed@example.com";
assert.deepEqual(ACCOUNTS_06, accountsSnapshot06);

const one06: Account06 | null = await loadAccounts06("u1");
const list06: (Account06 | null)[] = await loadAccounts06(["u1"]);
// @ts-expect-error - a single lookup may return null
const strict06: Account06 = await loadAccounts06("u1");
await assert.rejects(async () => {
  // @ts-expect-error - number matches no overload
  await loadAccounts06(42);
});
// @ts-expect-error - array items may be null, so it's not Account06[]
const invalid06: Promise<Account06[]> = loadAccounts06(["u1"]);

// #endregion

// #region 7. Пастка Union-аргументу в Overloads
/*
 * Середня · union fallback, overload resolution, narrowing
 *
 * Мета
 * Навчитися вирішувати помилку «No overload matches this call» для Union-аргументу.
 *
 * Стартовий код
 * type Input07 = string | number;
 *
 * // Почни з цих двох overloads:
 * function cleanInput07(value: string): string;
 * function cleanInput07(value: number): number;
 *
 * // TODO: додай третій, загальніший overload, щоб
 * // можна було передати value: string | number.
 *
 * function cleanInput07(value: Input07): Input07 {
 *   // TODO: реалізація
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Для string: видалити крайні пробіли методом trim().
 * Для number: застосувати Math.floor().
 * Якщо число не скінченне, кинути RangeError("Invalid number").
 * До реалізації додай третій публічний overload (value: Input07): Input07, **після** двох
 *   конкретних overloads.
 * Поясни, чому реалізація приймає Input07, але без третього overload виклик із Union-змінною може
 *   не компілюватися.
 * Не застосовуй as string, as number або any для обходу компілятора.
 *
 * Приклади очікуваної поведінки
 * const mixed07: Input07 =
 *   Math.random() > 0.5 ? "  Hello  " : 12.9;
 *
 * const answer07 = cleanInput07(mixed07);
 * // тип: string | number
 * cleanInput07("  A "); // "A"
 * cleanInput07(12.9);    // 12
 *
 * Runtime-тести
 * Текст із пробілами, порожній текст, дробове і від’ємне число, NaN.
 * Змінна Union-типу в обох runtime-гілках.
 * Кожна гілка зберігає свій тип результату.
 *
 * Compile-time тести (tsc --noEmit)
 * const text07: string = cleanInput07(" x ") компілюється.
 * const num07: number = cleanInput07(1.8) компілюється.
 * const mixedResult07: Input07 = cleanInput07(mixed07) компілюється.
 * @ts-expect-error для cleanInput07(false) і присвоєння mixed-результату до number.
 *
 * Додатково: Додаткове питання: чи допомогло б тут перевантаження, що приймає unknown?
 * Чому воно робить контракт слабшим?
 */

type Input07 = string | number;

function cleanInput07(value: string): string;
function cleanInput07(value: number): number;

// Доданий overload для Union-типу
function cleanInput07(value: Input07): Input07;

function cleanInput07(value: Input07): Input07 {
  if (typeof value === "string") {
    return value.trim();
  } else if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new RangeError("Invalid number");
    }
    return Math.floor(value);
  }
  throw new Error("Invalid input type");
}

assert.equal(cleanInput07("  A "), "A");
assert.equal(cleanInput07(""), "");
assert.equal(cleanInput07(12.9), 12);
assert.equal(cleanInput07(-2.1), -3);
assert.throws(() => cleanInput07(Number.NaN), RangeError);
assert.throws(() => cleanInput07(-Infinity), RangeError);

// A function hides the literal value, so the argument really is Input07.
const pickInput07 = (useText: boolean): Input07 =>
  useText ? "  Hello  " : 12.9;
const cleanedText07 = cleanInput07(pickInput07(true));
const cleanedNumber07 = cleanInput07(pickInput07(false));
assert.equal(cleanedText07, "Hello");
assert.equal(typeof cleanedText07, "string");
assert.equal(cleanedNumber07, 12);
assert.equal(typeof cleanedNumber07, "number");

const mixed07: Input07 = Math.random() > 0.5 ? "  Hello  " : 12.9;
const text07: string = cleanInput07(" x ");
const num07: number = cleanInput07(1.8);
const mixedResult07: Input07 = cleanInput07(mixed07);
// @ts-expect-error - the union overload returns string | number
const wrong07: number = cleanInput07(mixed07);
assert.throws(() => {
  // @ts-expect-error - boolean matches no overload
  cleanInput07(false);
});

// #endregion

// #region 8. Overloads у методі сервісного класу
/*
 * Складна · class methods, literal modes, service
 *
 * Мета
 * Реалізувати перевантажені методи класу з двома різними DTO результату.
 *
 * Стартовий код
 * type DaySummary08 = {
 *   period: "day";
 *   total: number;
 *   peakHour: number;
 * };
 *
 * type MonthSummary08 = {
 *   period: "month";
 *   total: number;
 *   averagePerDay: number;
 * };
 *
 * type Period08 = "day" | "month";
 *
 * class AnalyticsService08 {
 *   getSummary(period: "day"): DaySummary08;
 *   getSummary(period: "month"): MonthSummary08;
 *   getSummary(period: Period08): DaySummary08 | MonthSummary08;
 *
 *   getSummary(
 *     period: Period08,
 *   ): DaySummary08 | MonthSummary08 {
 *     // TODO
 *     throw new Error("TODO");
 *   }
 * }
 *
 * Вимоги до реалізації
 * Для day повертай **новий об’єкт** { period: "day", total: 120, peakHour: 18 }.
 * Для month повертай **новий об’єкт** { period: "month", total: 3100, averagePerDay: 100 }.
 * Використовуй три public overloads, останній — для Union-змінної періоду.
 * Ніякого кешу та роботи з БД не потрібно;
 * мета — типізація методу класу.
 * Для перевірок результату з Union-аргументом використовуй result.period як discriminant, а не
 *   type assertion.
 *
 * Приклади очікуваної поведінки
 * const service08 = new AnalyticsService08();
 * service08.getSummary("day");
 * // { period: "day", total: 120, peakHour: 18 }
 * service08.getSummary("month");
 * // { period: "month", total: 3100, averagePerDay: 100 }
 *
 * Runtime-тести
 * Обидва режими повертають точні DTO, відсутня мутація між викликами.
 * Параметр Union-типу, звуження через result.period.
 * Перевір, що кожен виклик створює новий об’єкт.
 *
 * Compile-time тести (tsc --noEmit)
 * Тип результату getSummary("day") — DaySummary08.
 * Тип результату getSummary("month") — MonthSummary08.
 * Тип результату getSummary(period08) — DaySummary08 | MonthSummary08.
 * @ts-expect-error для невідомого періоду "year" та доступу до peakHour без звуження
 *   Union-результату.
 */

type DaySummary08 = {
  period: "day";
  total: number;
  peakHour: number;
};

type MonthSummary08 = {
  period: "month";
  total: number;
  averagePerDay: number;
};

type Period08 = "day" | "month";

class AnalyticsService08 {
  getSummary(period: "day"): DaySummary08;
  getSummary(period: "month"): MonthSummary08;
  getSummary(period: Period08): DaySummary08 | MonthSummary08;

  getSummary(period: Period08): DaySummary08 | MonthSummary08 {
    if (period === "day") {
      return { period: "day", total: 120, peakHour: 18 };
    } else if (period === "month") {
      return { period: "month", total: 3100, averagePerDay: 100 };
    }
    throw new Error("Invalid period");
  }
}

const service08 = new AnalyticsService08();
const day08 = service08.getSummary("day");
const month08 = service08.getSummary("month");
assert.deepEqual(day08, { period: "day", total: 120, peakHour: 18 });
assert.deepEqual(month08, { period: "month", total: 3100, averagePerDay: 100 });
assert.notEqual(service08.getSummary("day"), day08); // a new object per call
assert.notEqual(service08.getSummary("month"), month08);

day08.total = 0; // mutating one result must not leak into the next call
assert.equal(service08.getSummary("day").total, 120);

const periods08: Period08[] = ["day", "month"];
for (const period of periods08) {
  const result = service08.getSummary(period);
  assert.equal(result.period, period);
  if (result.period === "day") {
    assert.equal(result.peakHour, 18);
  } else {
    assert.equal(result.averagePerDay, 100);
  }
}

const period08: Period08 = Math.random() > 0.5 ? "day" : "month";
const daySummary08: DaySummary08 = service08.getSummary("day");
const monthSummary08: MonthSummary08 = service08.getSummary("month");
const anySummary08: DaySummary08 | MonthSummary08 =
  service08.getSummary(period08);
// @ts-expect-error - the union overload doesn't promise DaySummary08
const wrongDay08: DaySummary08 = service08.getSummary(period08);
assert.throws(() => {
  // @ts-expect-error - "year" is not a Period08
  service08.getSummary("year");
});
// @ts-expect-error - peakHour exists only after narrowing to DaySummary08
anySummary08.peakHour;

// #endregion

// #region 9. Пошук товарів за різними критеріями
/*
 * Складна · discriminated unions, object overloads, repository
 *
 * Мета
 * Створити overloaded API репозиторію за критерієм пошуку — один об’єкт або масив об’єктів.
 *
 * Стартовий код
 * type CatalogProduct09 = {
 *   id: string;
 *   brand: string;
 *   price: number;
 * };
 *
 * const CATALOG_09: readonly CatalogProduct09[] = [
 *   { id: "p1", brand: "A", price: 100 },
 *   { id: "p2", brand: "B", price: 200 },
 *   { id: "p3", brand: "A", price: 300 },
 * ];
 *
 * type ProductQuery09 =
 *   | { kind: "id"; id: string }
 *   | { kind: "brand"; brand: string };
 *
 * function findProducts09(
 *   query: { kind: "id"; id: string },
 * ): CatalogProduct09 | null;
 * function findProducts09(
 *   query: { kind: "brand"; brand: string },
 * ): CatalogProduct09[];
 * function findProducts09(
 *   query: ProductQuery09,
 * ): CatalogProduct09 | null | CatalogProduct09[];
 *
 * function findProducts09(
 *   query: ProductQuery09,
 * ): CatalogProduct09 | null | CatalogProduct09[] {
 *   // TODO
 *   throw new Error("TODO");
 * }
 *
 * Вимоги до реалізації
 * Критерій {kind:"id", id} повертає новий об’єкт одного товару або null.
 * Критерій {kind:"brand", brand} повертає масив **копій усіх товарів**, що збігаються за brand,
 *   зберігаючи порядок CATALOG_09.
 * Пошук здійснюй за точним збігом (чутливість до регістру зберігається).
 * Для невідомого brand повертай [], а для невідомого ID — null.
 * Третій overload потрібен для змінної з типом ProductQuery09.
 * Не змінюй елементи CATALOG_09;
 * кожен результат повинен бути копією.
 *
 * Приклади очікуваної поведінки
 * findProducts09({ kind: "id", id: "p2" });
 * // { id: "p2", brand: "B", price: 200 }
 * findProducts09({ kind: "brand", brand: "A" });
 * // [p1, p3] (масив копій)
 * findProducts09({ kind: "brand", brand: "C" }); // []
 *
 * Runtime-тести
 * Існуючий/невідомий ID, brand з одним/двома/жодним товаром, case-sensitive brand.
 * Порядок, посилання на нові об’єкти, відсутність мутацій.
 * Union-аргумент обох видів і звуження Array.isArray(result)/result === null.
 *
 * Compile-time тести (tsc --noEmit)
 * findProducts09({kind:"id",id:"p1"}) має тип CatalogProduct09 | null.
 * findProducts09({kind:"brand",brand:"A"}) має тип CatalogProduct09[].
 * @ts-expect-error для kind:"sku" та відсутнього id для kind:"id".
 * @ts-expect-error для спроби присвоїти результат пошуку за ID до CatalogProduct09[].
 */

type CatalogProduct09 = {
  id: string;
  brand: string;
  price: number;
};

const CATALOG_09: readonly CatalogProduct09[] = [
  { id: "p1", brand: "A", price: 100 },
  { id: "p2", brand: "B", price: 200 },
  { id: "p3", brand: "A", price: 300 },
];

type ProductQuery09 =
  | { kind: "id"; id: string }
  | { kind: "brand"; brand: string };

function findProducts09(query: {
  kind: "id";
  id: string;
}): CatalogProduct09 | null;
function findProducts09(query: {
  kind: "brand";
  brand: string;
}): CatalogProduct09[];
function findProducts09(
  query: ProductQuery09,
): CatalogProduct09 | null | CatalogProduct09[];

function findProducts09(
  query: ProductQuery09,
): CatalogProduct09 | null | CatalogProduct09[] {
  if (query.kind === "id") {
    const product = CATALOG_09.find((p) => p.id === query.id);
    return product ? { ...product } : null;
  } else if (query.kind === "brand") {
    const products = CATALOG_09.filter((p) => p.brand === query.brand);
    return products.map((p) => ({ ...p }));
  }
  throw new Error("Invalid query kind");
}

const catalogSnapshot09 = structuredClone(CATALOG_09);

const p2 = findProducts09({ kind: "id", id: "p2" });
assert.deepEqual(p2, { id: "p2", brand: "B", price: 200 });
assert.notEqual(p2, CATALOG_09[1]);
assert.equal(findProducts09({ kind: "id", id: "p9" }), null);

const brandA09 = findProducts09({ kind: "brand", brand: "A" });
assert.deepEqual(
  brandA09.map((p) => p.id),
  ["p1", "p3"],
);
assert.notEqual(brandA09[0], CATALOG_09[0]);
assert.deepEqual(
  findProducts09({ kind: "brand", brand: "B" }).map((p) => p.id),
  ["p2"],
);
assert.deepEqual(findProducts09({ kind: "brand", brand: "C" }), []);
assert.deepEqual(findProducts09({ kind: "brand", brand: "a" }), []); // case-sensitive

for (const product of brandA09) product.price = 0;
assert.deepEqual(CATALOG_09, catalogSnapshot09);

const pickQuery09 = (byId: boolean): ProductQuery09 =>
  byId ? { kind: "id", id: "p1" } : { kind: "brand", brand: "A" };
const unionById09 = findProducts09(pickQuery09(true));
if (unionById09 === null || Array.isArray(unionById09)) {
  assert.fail("expected a single product");
}
assert.equal(unionById09.id, "p1");
const unionByBrand09 = findProducts09(pickQuery09(false));
if (!Array.isArray(unionByBrand09)) {
  assert.fail("expected an array of products");
}
assert.equal(unionByBrand09.length, 2);

const one09: CatalogProduct09 | null = findProducts09({ kind: "id", id: "p1" });
const many09: CatalogProduct09[] = findProducts09({ kind: "brand", brand: "A" });
assert.throws(() => {
  // @ts-expect-error - "sku" is not a query kind
  findProducts09({ kind: "sku", sku: "x" });
});
// @ts-expect-error - kind "id" requires an id
findProducts09({ kind: "id" });
// @ts-expect-error - an id lookup returns one product or null, not an array
const wrong09: CatalogProduct09[] = findProducts09({ kind: "id", id: "p1" });

// #endregion

// #region 10. Мініпроєкт — експорт звітів JSON/CSV
/*
 * Складна · method overloads, API response, serialization
 *
 * Мета
 * Побудувати сервіс експорту, де формат визначає точний тип результату, з коректною серіалізацією.
 *
 * Стартовий код
 * type ReportRow10 = {
 *   id: string;
 *   amount: number;
 *   paid: boolean;
 * };
 *
 * type JsonExport10 = {
 *   format: "json";
 *   mimeType: "application/json";
 *   body: string;
 * };
 *
 * type CsvExport10 = {
 *   format: "csv";
 *   mimeType: "text/csv";
 *   body: string;
 * };
 *
 * type ExportFormat10 = "json" | "csv";
 *
 * class ReportExportService10 {
 *   export(rows: readonly ReportRow10[], format: "json"): JsonExport10;
 *   export(rows: readonly ReportRow10[], format: "csv"): CsvExport10;
 *   export(
 *     rows: readonly ReportRow10[],
 *     format: ExportFormat10,
 *   ): JsonExport10 | CsvExport10;
 *
 *   export(
 *     rows: readonly ReportRow10[],
 *     format: ExportFormat10,
 *   ): JsonExport10 | CsvExport10 {
 *     // TODO
 *     throw new Error("TODO");
 *   }
 * }
 *
 * Вимоги до реалізації
 * json: повертай {format:"json", mimeType:"application/json", body: JSON.stringify(rows)}.
 * csv: перший рядок **точно** id,amount,paid, потім по одному рядку для кожного елемента в
 *   початковому порядку;
 * рядки розділяються \n, без фінального переносу.
 * Поле id в CSV: якщо містить кому, подвійні лапки або переведення рядка, візьми його у подвійні
 *   лапки, а внутрішні " подвоюй (" → "").
 * Якщо спецсимволів немає — залиш без лапок.
 * amount записуй через String(row.amount), paid через String(row.paid).
 * Для задачі числа у вхідному масиві скінченні.
 * Порожній масив: JSON [], CSV тільки рядок заголовка.
 * Не змінюй масив або його елементи.
 * Публічні overloads: JSON → JsonExport10, CSV → CsvExport10, Union → відповідний Union;
 * без any і без as для обходу перевірки.
 *
 * Приклади очікуваної поведінки
 * const reportService10 = new ReportExportService10();
 * const rows10: ReportRow10[] = [
 *   { id: "A", amount: 100, paid: true },
 *   { id: "B,2", amount: 50, paid: false },
 * ];
 * reportService10.export(rows10, "json");
 * // { format: "json", mimeType: "application/json",
 * //   body: '[{"id":"A","amount":100,"paid":true},{"id":"B,2","amount":50,"paid":false}]' }
 * reportService10.export(rows10, "csv").body;
 * // 'id,amount,paid\nA,100,true\n"B,2",50,false'
 *
 * Runtime-тести
 * Порожній масив для обох форматів.
 * Звичайний ID, ID з комою, ", переведенням рядка (\n) та їхньою комбінацією.
 * Збереження порядку, точний mimeType, відсутність мутацій.
 * Коректна робота з Union-змінною format.
 *
 * Compile-time тести (tsc --noEmit)
 * export(rows10,"json") має тип JsonExport10.
 * export(rows10,"csv") має тип CsvExport10.
 * export(rows10, dynamicFormat10) має тип JsonExport10 | CsvExport10.
 * @ts-expect-error для format:"xml" і доступу до неіснуючого поля результату.
 *
 * Додатково: Це вправа на контракти та базову серіалізацію.
 * Для production CSV потрібні додаткові міркування щодо табличного імпорту, формул і безпеки даних.
 */

type ReportRow10 = {
  id: string;
  amount: number;
  paid: boolean;
};

type JsonExport10 = {
  format: "json";
  mimeType: "application/json";
  body: string;
};

type CsvExport10 = {
  format: "csv";
  mimeType: "text/csv";
  body: string;
};

type ExportFormat10 = "json" | "csv";

class ReportExportService10 {
  export(rows: readonly ReportRow10[], format: "json"): JsonExport10;
  export(rows: readonly ReportRow10[], format: "csv"): CsvExport10;
  export(
    rows: readonly ReportRow10[],
    format: ExportFormat10,
  ): JsonExport10 | CsvExport10;

  export(
    rows: readonly ReportRow10[],
    format: ExportFormat10,
  ): JsonExport10 | CsvExport10 {
    if (format === "json") {
      return {
        format: "json",
        mimeType: "application/json",
        body: JSON.stringify(rows),
      };
    } else if (format === "csv") {
      const header = "id,amount,paid";
      const body = rows
        .map((row) => {
          let id = row.id;
          if (/[,"\n]/.test(id)) {
            id = `"${id.replace(/"/g, '""')}"`;
          }
          return `${id},${String(row.amount)},${String(row.paid)}`;
        })
        .join("\n");
      return {
        format: "csv",
        mimeType: "text/csv",
        body: [header, body].filter(Boolean).join("\n"),
      };
    }
    throw new Error("Invalid format");
  }
}

const reportService10 = new ReportExportService10();
const rows10: ReportRow10[] = [
  { id: "A", amount: 100, paid: true },
  { id: "B,2", amount: 50, paid: false },
];
const rowsSnapshot10 = structuredClone(rows10);

assert.deepEqual(reportService10.export(rows10, "json"), {
  format: "json",
  mimeType: "application/json",
  body: '[{"id":"A","amount":100,"paid":true},{"id":"B,2","amount":50,"paid":false}]',
});
assert.deepEqual(reportService10.export(rows10, "csv"), {
  format: "csv",
  mimeType: "text/csv",
  body: 'id,amount,paid\nA,100,true\n"B,2",50,false',
});
assert.equal(reportService10.export([], "json").body, "[]");
assert.equal(reportService10.export([], "csv").body, "id,amount,paid");

const trickyRows10: ReportRow10[] = [
  { id: 'say "hi"', amount: 1, paid: true },
  { id: "line\nbreak", amount: 2.5, paid: false },
  { id: 'a,"b"\nc', amount: -3, paid: true },
  { id: "plain", amount: 0, paid: false },
];
assert.equal(
  reportService10.export(trickyRows10, "csv").body,
  [
    "id,amount,paid",
    '"say ""hi""",1,true',
    '"line\nbreak",2.5,false',
    '"a,""b""\nc",-3,true',
    "plain,0,false",
  ].join("\n"),
);
assert.deepEqual(rows10, rowsSnapshot10);

const pickFormat10 = (asJson: boolean): ExportFormat10 =>
  asJson ? "json" : "csv";
const dynamicJson10 = reportService10.export(rows10, pickFormat10(true));
const dynamicCsv10 = reportService10.export(rows10, pickFormat10(false));
assert.equal(dynamicJson10.format, "json");
assert.equal(dynamicJson10.mimeType, "application/json");
assert.equal(dynamicCsv10.format, "csv");
assert.equal(dynamicCsv10.mimeType, "text/csv");

const dynamicFormat10: ExportFormat10 = Math.random() > 0.5 ? "json" : "csv";
const jsonExport10: JsonExport10 = reportService10.export(rows10, "json");
const csvExport10: CsvExport10 = reportService10.export(rows10, "csv");
const dynamicExport10: JsonExport10 | CsvExport10 = reportService10.export(
  rows10,
  dynamicFormat10,
);
// @ts-expect-error - the union overload doesn't promise JsonExport10
const wrong10: JsonExport10 = reportService10.export(rows10, dynamicFormat10);
assert.throws(() => {
  // @ts-expect-error - "xml" is not an ExportFormat10
  reportService10.export(rows10, "xml");
});
// @ts-expect-error - JsonExport10 has no "size" field
jsonExport10.size;

// #endregion
