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

// #endregion
