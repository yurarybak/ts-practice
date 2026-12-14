import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 14 — Conditional, infer та Mapped Types

// #region 66. ArrayElement — Conditional Type + infer
/*
 * type ArrayElement66<T> = ...
 *
 * Через Conditional Type та infer отримай тип елемента масиву або readonly tuple.
 * Для не-масиву повертай never.
 * Створи TelemetryFrame66 із stationId і voltage.
 *
 * Що перевірити:
 * string[]→string;
 * readonly number[]→number;
 * [string,boolean]→string|boolean;
 * TelemetryFrame66[]→TelemetryFrame66;
 * string→never.
 * Перевір типи компілятором.
 */

// Compile-time equality check, reused by the next exercises of this lesson.
type IsEqual14<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

type ArrayElement66<T> = T extends readonly (infer TItem)[] ? TItem : never;

type TelemetryFrame66 = {
  stationId: string;
  voltage: number;
};

const stringArrayElement66: IsEqual14<ArrayElement66<string[]>, string> = true;
const readonlyArrayElement66: IsEqual14<ArrayElement66<readonly number[]>, number> = true;
const tupleElement66: IsEqual14<ArrayElement66<[string, boolean]>, string | boolean> = true;
const readonlyTupleElement66: IsEqual14<
  ArrayElement66<readonly [string, boolean]>,
  string | boolean
> = true;
const frameElement66: IsEqual14<ArrayElement66<TelemetryFrame66[]>, TelemetryFrame66> = true;
const notArray66: IsEqual14<ArrayElement66<string>, never> = true;

// @ts-expect-error - the element of string[] is string, not number
const wrongElement66: IsEqual14<ArrayElement66<string[]>, number> = true;

// @ts-expect-error - ArrayElement66<string> is never, so no value fits
const notArrayValue66: ArrayElement66<string> = "text";

const frame66: ArrayElement66<TelemetryFrame66[]> = { stationId: "st-1", voltage: 230 };
assert.deepEqual(frame66, { stationId: "st-1", voltage: 230 });

// #endregion

// #region 67. ResolvedPromise — рекурсивний тип
/*
 * type ResolvedPromise67<T> = ...
 *
 * Використай infer і рекурсію для розгортання вкладених Promise.
 * Якщо T не Promise, залишай T.
 * Готовий Awaited<T> у реалізації не використовуй.
 *
 * Що перевірити:
 * Promise<string>, Promise<Promise<number>>, boolean, Promise<{id:string}>,
 *   Union із Promise та звичайного типу.
 */

type ResolvedPromise67<T> = T extends Promise<infer TInner> ? ResolvedPromise67<TInner> : T;

const resolvedString67: IsEqual14<ResolvedPromise67<Promise<string>>, string> = true;
const resolvedNested67: IsEqual14<ResolvedPromise67<Promise<Promise<number>>>, number> = true;
const resolvedPlain67: IsEqual14<ResolvedPromise67<boolean>, boolean> = true;
const resolvedObject67: IsEqual14<
  ResolvedPromise67<Promise<{ id: string }>>,
  { id: string }
> = true;
// The conditional type is distributive, so each union member is unwrapped separately.
const resolvedUnion67: IsEqual14<
  ResolvedPromise67<Promise<string> | number>,
  string | number
> = true;

// @ts-expect-error - the type unwraps every level, not just the outer Promise
const resolvedOneLevel67: IsEqual14<
  ResolvedPromise67<Promise<Promise<number>>>,
  Promise<number>
> = true;

// At runtime, nested promises flatten on await: the result is the inner number.
const resolvedValue67: ResolvedPromise67<Promise<Promise<number>>> = await Promise.resolve(42);
assert.equal(resolvedValue67, 42);

// #endregion

// #region 68. KeysMatching — ключі за типом значення
/*
 * type KeysMatching68<T, TValue> = ...
 *
 * Створи Mapped + Conditional Type, який повертає Union ключів, чиї значення сумісні з TValue.
 * MonitoringConfig68: host:string, port:number, enabled:boolean, retries:number,
 *   environment:string.
 *
 * Що перевірити:
 * Для string→'host'|'environment';
 * number→'port'|'retries';
 * boolean→'enabled';
 * Date→never.
 * Перевір допустимі та помилкові присвоєння.
 */

type KeysMatching68<T, TValue> = {
  [K in keyof T]-?: T[K] extends TValue ? K : never;
}[keyof T];

type MonitoringConfig68 = {
  host: string;
  port: number;
  enabled: boolean;
  retries: number;
  environment: string;
};

const stringKeys68: IsEqual14<
  KeysMatching68<MonitoringConfig68, string>,
  "host" | "environment"
> = true;
const numberKeys68: IsEqual14<KeysMatching68<MonitoringConfig68, number>, "port" | "retries"> =
  true;
const booleanKeys68: IsEqual14<KeysMatching68<MonitoringConfig68, boolean>, "enabled"> = true;
const dateKeys68: IsEqual14<KeysMatching68<MonitoringConfig68, Date>, never> = true;

const validStringKey68: KeysMatching68<MonitoringConfig68, string> = "host";
const validNumberKey68: KeysMatching68<MonitoringConfig68, number> = "retries";

// @ts-expect-error - port holds a number, not a string
const invalidStringKey68: KeysMatching68<MonitoringConfig68, string> = "port";

// @ts-expect-error - no key holds a Date
const invalidDateKey68: KeysMatching68<MonitoringConfig68, Date> = "host";

const monitoringConfig68: MonitoringConfig68 = {
  host: "localhost",
  port: 9090,
  enabled: true,
  retries: 3,
  environment: "staging",
};

function getNumberSetting68(
  config: MonitoringConfig68,
  key: KeysMatching68<MonitoringConfig68, number>,
): number {
  return config[key];
}

assert.equal(monitoringConfig68[validStringKey68], "localhost");
assert.equal(getNumberSetting68(monitoringConfig68, validNumberKey68), 3);
assert.equal(getNumberSetting68(monitoringConfig68, "port"), 9090);

// #endregion

// #region 69. MakeOptional — часткові поля
/*
 * type MakeOptional69<T, K extends keyof T> = ...
 *
 * Використай Omit, Pick, Partial та Intersection.
 * DatabaseSettings69: host, port, username, password, ssl.
 * Зроби port і ssl необов'язковими, інші поля залиш обов'язковими.
 *
 * Що перевірити:
 * Повний об'єкт, об'єкт без port/ssl, відсутній обов'язковий host, неправильний port,
 *   неіснуючий ключ K.
 */

type MakeOptional69<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

type DatabaseSettings69 = {
  host: string;
  port: number;
  username: string;
  password: string;
  ssl: boolean;
};

type DatabaseSettingsInput69 = MakeOptional69<DatabaseSettings69, "port" | "ssl">;

const fullSettings69: DatabaseSettingsInput69 = {
  host: "db.local",
  port: 6432,
  username: "app",
  password: "secret",
  ssl: true,
};

const minimalSettings69: DatabaseSettingsInput69 = {
  host: "db.local",
  username: "app",
  password: "secret",
};

// @ts-expect-error - host stays required
const missingHost69: DatabaseSettingsInput69 = { username: "app", password: "secret" };

const wrongPort69: DatabaseSettingsInput69 = {
  host: "db.local",
  // @ts-expect-error - port must be a number
  port: "5432",
  username: "app",
  password: "secret",
};

// @ts-expect-error - "timeout" is not a key of DatabaseSettings69
type UnknownOptionalKey69 = MakeOptional69<DatabaseSettings69, "timeout">;

function withDefaults69(settings: DatabaseSettingsInput69): DatabaseSettings69 {
  return { port: 5432, ssl: false, ...settings };
}

assert.deepEqual(withDefaults69(minimalSettings69), {
  host: "db.local",
  port: 5432,
  username: "app",
  password: "secret",
  ssl: false,
});
assert.deepEqual(withDefaults69(fullSettings69), fullSettings69);

// #endregion

// #region 70. PromisifyMethods — перетворення методів
/*
 * type PromisifyMethods70<T> = ...
 *
 * Через Mapped Types, Conditional Types та infer перетвори методи на функції з такими самими
 *   параметрами та Promise<Awaited<TResult>>.
 * Інші поля не змінюй.
 * LocalCalculator70: name, add, format, reset.
 *
 * Що перевірити:
 * add→Promise<number>, format→Promise<string>, reset→Promise<void>, name:string,
 *   неправильний аргумент методу.
 */

type PromisifyMethods70<T> = {
  [K in keyof T]: T[K] extends (...args: infer TArgs) => infer TResult
    ? (...args: TArgs) => Promise<Awaited<TResult>>
    : T[K];
};

type LocalCalculator70 = {
  name: string;
  add(a: number, b: number): number;
  format(value: number): string;
  reset(): void;
};

type AsyncCalculator70 = PromisifyMethods70<LocalCalculator70>;

const addType70: IsEqual14<
  AsyncCalculator70["add"],
  (a: number, b: number) => Promise<number>
> = true;
const formatType70: IsEqual14<ReturnType<AsyncCalculator70["format"]>, Promise<string>> = true;
const resetType70: IsEqual14<ReturnType<AsyncCalculator70["reset"]>, Promise<void>> = true;
const nameType70: IsEqual14<AsyncCalculator70["name"], string> = true;

let resetCalls70 = 0;

const asyncCalculator70: AsyncCalculator70 = {
  name: "remote-calculator",
  add: async (a, b) => a + b,
  format: async (value) => value.toFixed(2),
  reset: async () => {
    resetCalls70++;
  },
};

assert.equal(asyncCalculator70.name, "remote-calculator");
assert.equal(await asyncCalculator70.add(2, 3), 5);
assert.equal(await asyncCalculator70.format(1.5), "1.50");
assert.equal(await asyncCalculator70.reset(), undefined);
assert.equal(resetCalls70, 1);

// @ts-expect-error - add() keeps its (a: number, b: number) parameters
const addWithString70 = () => asyncCalculator70.add("2", 3);

const syncCalculator70: AsyncCalculator70 = {
  name: "sync",
  // @ts-expect-error - a promisified method must return a Promise
  add: (a, b) => a + b,
  format: async (value) => String(value),
  reset: async () => {},
};

// #endregion
