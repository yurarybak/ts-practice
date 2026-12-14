import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 2 — Conditional Types

// #region 6. IsAssignable — умовна сумісність
/*
 * Conditional Types
 *
 * 1. Початкові типи / дані
 * type ApiUser06 = { id: string; email: string };
 * type ApiGuest06 = { nickname: string };
 *
 * 2. Що оголосити й реалізувати
 * type HasStringId06<T> = /* T extends {id:string} ? ... *\/;
 * type UserHasId06 = HasStringId06<ApiUser06>;
 * type GuestHasId06 = HasStringId06<ApiGuest06>;
 *
 * 3. Правила роботи
 * Створи HasStringId06<T>, який на рівні типів повертає літерал true,
 *   якщо T сумісний із {id:string}, інакше false.
 * Жодної runtime-функції не потрібно.
 * Присвоєння true/false до створених типів покажи в тестах.
 * Додатково перевір, що {id:number} дає false.
 *
 * 4. Приклад результату
 * UserHasId06 → true
 * GuestHasId06 → false
 * HasStringId06<{id:number}> → false
 *
 * 5. Обов’язкові перевірки
 * Правильні літерали true/false, зайві поля не заважають сумісності,
 *   негативні @ts-expect-error присвоєння протилежного boolean.
 */

type ApiUser06 = { id: string; email: string };
type ApiGuest06 = { nickname: string };

type HasStringId06<T> = T extends { id: string } ? true : false;
type UserHasId06 = HasStringId06<ApiUser06>;
type GuestHasId06 = HasStringId06<ApiGuest06>;

const userHasId06: UserHasId06 = true;
const guestHasId06: GuestHasId06 = false;
const numericIdHasStringId06: HasStringId06<{ id: number }> = false;
// Extra fields don't break compatibility.
const extraFieldsHaveId06: HasStringId06<{ id: string; role: string; active: boolean }> = true;

// The literals also exist at runtime, so they can be checked with assert.
assert.equal(userHasId06, true);
assert.equal(guestHasId06, false);
assert.equal(numericIdHasStringId06, false);
assert.equal(extraFieldsHaveId06, true);

// @ts-expect-error - ApiUser06 has id: string, so the result is true, not false
const userHasNoId06: UserHasId06 = false;

// @ts-expect-error - ApiGuest06 has no id, so the result is false, not true
const guestHasIdTrue06: GuestHasId06 = true;

// @ts-expect-error - id: number is not compatible with { id: string }
const numericIdTrue06: HasStringId06<{ id: number }> = true;

// #endregion

// #region 7. MyExclude — прибрати Union-варіанти
/*
 * Conditional Types, never
 *
 * 1. Початкові типи / дані
 * type JobStatus07 =
 *   | 'queued' | 'running' | 'done' | 'failed' | 'cancelled';
 *
 * 2. Що оголосити й реалізувати
 * type MyExclude07<T, U> = /* conditional type *\/;
 * type OpenJobStatus07 = MyExclude07<
 *   JobStatus07,
 *   'done' | 'failed' | 'cancelled'
 * >;
 * function isOpenJob07(
 *   status: JobStatus07
 * ): status is OpenJobStatus07;
 *
 * 3. Правила роботи
 * Реалізуй власний Exclude без використання вбудованого Exclude.
 * Результат OpenJobStatus07: тільки 'queued' | 'running'.
 * Функція isOpenJob07 повертає true тільки для цих двох статусів.
 * Для runtime-перевірки достатньо порівняння статусів.
 *
 * 4. Приклад результату
 * isOpenJob07('running') → true
 * isOpenJob07('failed') → false
 *
 * 5. Обов’язкові перевірки
 * Усі п'ять статусів, звуження в if, compile-time заборона 'done' у OpenJobStatus07.
 */

type JobStatus07 = "queued" | "running" | "done" | "failed" | "cancelled";
type MyExclude<T, U> = T extends U ? never : T;

type OpenJobStatus07 = MyExclude<JobStatus07, "done" | "failed" | "cancelled">;

function isOpenJob07(status: JobStatus07): status is OpenJobStatus07 {
  return status === "running" || status === "queued";
}

// All five statuses
{
  const expected07: Record<JobStatus07, boolean> = {
    queued: true,
    running: true,
    done: false,
    failed: false,
    cancelled: false,
  };

  for (const [status, isOpen] of Object.entries(expected07)) {
    assert.equal(isOpenJob07(status as JobStatus07), isOpen, status);
  }
}

// Narrowing in if: the type guard splits the union in both branches
{
  const statuses: JobStatus07[] = [
    "queued",
    "running",
    "done",
    "failed",
    "cancelled",
  ];
  const open: OpenJobStatus07[] = [];
  const closed: ("done" | "failed" | "cancelled")[] = [];

  for (const status of statuses) {
    if (isOpenJob07(status)) {
      open.push(status); // status: 'queued' | 'running'
    } else {
      closed.push(status); // status: 'done' | 'failed' | 'cancelled'
    }
  }

  assert.deepEqual(open, ["queued", "running"]);
  assert.deepEqual(closed, ["done", "failed", "cancelled"]);
}

// Compile-time: OpenJobStatus07 is only 'queued' | 'running'
const openStatuses07: OpenJobStatus07[] = ["queued", "running"];
// @ts-expect-error - 'done' was excluded from OpenJobStatus07
const doneStatus07: OpenJobStatus07 = "done";
void openStatuses07;
void doneStatus07;

// #endregion

// #region 8. MyExtract — вибрати Union-варіанти
/*
 * Conditional Types, never
 *
 * 1. Початкові типи / дані
 * type BillingEvent08 =
 *   | { type:'invoice.created'; id:string }
 *   | { type:'invoice.paid'; id:string; amount:number }
 *   | { type:'invoice.failed'; id:string; reason:string };
 *
 * 2. Що оголосити й реалізувати
 * type MyExtract08<T, U> = /* conditional type *\/;
 * type FinalBillingEvent08 = MyExtract08<
 *   BillingEvent08,
 *   { type:'invoice.paid' | 'invoice.failed' }
 * >;
 * function describeBilling08(
 *   event: FinalBillingEvent08
 * ): string;
 *
 * 3. Правила роботи
 * Реалізуй аналог Extract без вбудованого Extract.
 * У FinalBillingEvent08 повинні залишитися тільки paid і failed.
 * describeBilling08 повертає 'paid:<id>:<amount>' або 'failed:<id>:<reason>' відповідно до type.
 * Приймати created заборонено на рівні TypeScript.
 *
 * 4. Приклад результату
 * {type:'invoice.paid',id:'i1',amount:150} → 'paid:i1:150'
 * {type:'invoice.failed',id:'i2',reason:'DECLINED'} → 'failed:i2:DECLINED'
 *
 * 5. Обов’язкові перевірки
 * Обидва успішні сценарії, compile-time відхилення created,
 *   перевірка доступності amount тільки в paid-гілці.
 */

type BillingEvent08 =
  | { type: "invoice.created"; id: string }
  | { type: "invoice.paid"; id: string; amount: number }
  | { type: "invoice.failed"; id: string; reason: string };

type MyExtract08<T, U> = T extends U ? T : never;

type FinalBillingEvent08 = MyExtract08<
  BillingEvent08,
  { type: "invoice.paid" | "invoice.failed" }
>;

function describeBilling08(event: FinalBillingEvent08): string {
  return event.type === "invoice.paid"
    ? `paid:${event.id}:${event.amount}`
    : `failed:${event.id}:${event.reason}`;
}

// Both successful scenarios
assert.equal(
  describeBilling08({ type: "invoice.paid", id: "i1", amount: 150 }),
  "paid:i1:150",
);
assert.equal(
  describeBilling08({ type: "invoice.failed", id: "i2", reason: "DECLINED" }),
  "failed:i2:DECLINED",
);

// Compile-time: created is not part of FinalBillingEvent08
// @ts-expect-error - 'invoice.created' was not extracted
const createdEvent08: FinalBillingEvent08 = { type: "invoice.created", id: "c1" };
void createdEvent08;

// Compile-time: amount is available only in the paid branch
function amountOf08(event: FinalBillingEvent08): number | undefined {
  // @ts-expect-error - amount does not exist on the whole union
  void event.amount;

  if (event.type === "invoice.paid") {
    return event.amount;
  }

  // @ts-expect-error - amount does not exist on invoice.failed
  void event.amount;
  return undefined;
}

assert.equal(amountOf08({ type: "invoice.paid", id: "i1", amount: 150 }), 150);
assert.equal(
  amountOf08({ type: "invoice.failed", id: "i2", reason: "DECLINED" }),
  undefined,
);

// #endregion

// #region 9. OnlyPrimitive — фільтр типів
/*
 * Conditional Types, distributivity
 *
 * 1. Початкові типи / дані
 * type MixedInput09 =
 *   string | number | boolean | { id:string } | null;
 *
 * 2. Що оголосити й реалізувати
 * type OnlyPrimitive09<T> = /* conditional type *\/;
 * type PrimitiveInput09 = OnlyPrimitive09<MixedInput09>;
 * function stringifyPrimitive09(
 *   value: PrimitiveInput09
 * ): string;
 *
 * 3. Правила роботи
 * Визнач PrimitiveInput09 як string | number | boolean, використовуючи conditional type:
 *   T extends string | number | boolean ? T : never.
 * stringifyPrimitive09 повертає String(value).
 * У цій задачі null і об'єкти мають відхилятися саме компілятором;
 * runtime-перевірку всередині функції не потрібно додавати.
 *
 * 4. Приклад результату
 * stringifyPrimitive09(12) → '12'
 * stringifyPrimitive09(false) → 'false'
 *
 * 5. Обов’язкові перевірки
 * Три дозволені primitive-типи;
 * @ts-expect-error для null й об'єкта;
 * перевірка, що String(false) === 'false'.
 */

type MixedInput09 = string | number | boolean | { id: string } | null;

type OnlyPrimitive09<T> = T extends string | number | boolean ? T : never;

type PrimitiveInput09 = OnlyPrimitive09<MixedInput09>;

function stringifyPrimitive09(value: PrimitiveInput09): string {
  return String(value);
}

assert.equal(stringifyPrimitive09(12), "12");
assert.equal(stringifyPrimitive09(false), "false");
assert.equal(stringifyPrimitive09("test"), "test");
assert.equal(String(false), "false");

// Compile-time: null and objects were filtered out of PrimitiveInput09
// @ts-expect-error - null is not a primitive allowed here
const nullInput09: PrimitiveInput09 = null;
// @ts-expect-error - objects are not allowed
const objectInput09: PrimitiveInput09 = { id: "x" };
void nullInput09;
void objectInput09;

// The function rejects them too
// @ts-expect-error - null is not accepted by stringifyPrimitive09
const rejectNull09 = () => stringifyPrimitive09(null);
// @ts-expect-error - objects are not accepted by stringifyPrimitive09
const rejectObject09 = () => stringifyPrimitive09({ id: "x" });
void rejectNull09;
void rejectObject09;

// #endregion

// #region 10. WrappedOutput — різні API-контракти
/*
 * Conditional Types, arrays
 *
 * 1. Початкові типи / дані
 * type OrderDto10 = { id: string; total: number };
 *
 * 2. Що оголосити й реалізувати
 * type WrappedOutput10<T> =
 *   T extends readonly unknown[]
 *     ? { items: T; count: number }
 *     : { item: T };
 *
 * type SingleOrderResult10 = WrappedOutput10<OrderDto10>;
 * type OrdersResult10 = WrappedOutput10<readonly OrderDto10[]>;
 * function wrapOrder10(order: OrderDto10): SingleOrderResult10;
 * function wrapOrders10(orders: readonly OrderDto10[]): OrdersResult10;
 *
 * 3. Правила роботи
 * Створи обидва типи з Conditional Type і дві runtime-функції.
 * Для одного запису повертай {item:order};
 * для масиву — {items:orders,count:orders.length}.
 * Не перетворюй readonly-масив у mutable;
 * можеш повернути те саме readonly-посилання.
 * Порожній список має count=0.
 *
 * 4. Приклад результату
 * wrapOrder10({id:'o1',total:50}) → {item:{id:'o1',total:50}}
 * wrapOrders10([{id:'o1',total:50}]) → {items:[...],count:1}
 *
 * 5. Обов’язкові перевірки
 * Один запис, кілька, порожній масив, точні ключі відповідей,
 *   @ts-expect-error для відсутнього count у OrdersResult10.
 */

type OrderDto10 = {
  id: string;
  total: number;
};

type WrappedOutput10<T> = T extends unknown[]
  ? { items: T; count: number }
  : { item: T };

type SingleOrderResult10 = WrappedOutput10<OrderDto10>;
type OrdersResult10 = WrappedOutput10<OrderDto10[]>;

function wrapOrder10(order: OrderDto10): SingleOrderResult10 {
  return {
    item: order,
  };
}

function wrapOrders10(orders: OrderDto10[]): OrdersResult10 {
  return {
    items: orders,
    count: orders.length,
  };
}

// One record: {item}, same reference, no extra keys
{
  const order: OrderDto10 = { id: "o1", total: 50 };
  const result = wrapOrder10(order);

  assert.deepEqual(result, { item: { id: "o1", total: 50 } });
  assert.deepEqual(Object.keys(result), ["item"]);
  assert.equal(result.item, order);
}

// Several records: {items, count}
{
  const orders: OrderDto10[] = [
    { id: "o1", total: 50 },
    { id: "o2", total: 75 },
  ];
  const result = wrapOrders10(orders);

  assert.deepEqual(result, { items: orders, count: 2 });
  assert.deepEqual(Object.keys(result).sort(), ["count", "items"]);
  assert.equal(result.items, orders); // the same array reference
}

// Empty list: count = 0
{
  const result = wrapOrders10([]);
  assert.deepEqual(result, { items: [], count: 0 });
}

// Compile-time: the two result shapes don't mix
// @ts-expect-error - OrdersResult10 requires count
const missingCount10: OrdersResult10 = { items: [] };
// @ts-expect-error - a single result has no items
const singleWithItems10: SingleOrderResult10 = { items: [] };
void missingCount10;
void singleWithItems10;

// #endregion
