import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 3 — Union Types і типи функцій

// #region 11. Exclude — допустимі статуси
/*
 * type ActiveSubscriptionStatus11 = Exclude<SubscriptionStatus11, 'cancelled' | 'expired'>
 *
 * SubscriptionStatus11 = 'trial' | 'active' | 'paused' | 'cancelled' | 'expired'.
 * Реалізуй isActiveSubscription11(status): status is ActiveSubscriptionStatus11.
 *
 * Що перевірити:
 * Перевір усі п'ять статусів, звуження типу через guard і помилку присвоєння 'expired' змінній
 *   ActiveSubscriptionStatus11.
 */

type SubscriptionStatus11 =
  | "trial"
  | "active"
  | "paused"
  | "cancelled"
  | "expired";

type ActiveSubscriptionStatus11 = Exclude<
  SubscriptionStatus11,
  "cancelled" | "expired"
>;

function isActiveSubscription11(
  status: SubscriptionStatus11,
): status is ActiveSubscriptionStatus11 {
  return status !== "cancelled" && status !== "expired";
}

assert.equal(isActiveSubscription11("trial"), true);
assert.equal(isActiveSubscription11("active"), true);
assert.equal(isActiveSubscription11("paused"), true);
assert.equal(isActiveSubscription11("cancelled"), false);
assert.equal(isActiveSubscription11("expired"), false);

// @ts-expect-error - Error: Type '"expired"' is not assignable to type 'ActiveSubscriptionStatus11'.
const invalidStatus: ActiveSubscriptionStatus11 = "expired";

// The guard narrows the type: inside the if, status is ActiveSubscriptionStatus11.
const allStatuses11: SubscriptionStatus11[] = ["trial", "active", "paused", "cancelled", "expired"];
const activeStatuses11: ActiveSubscriptionStatus11[] = [];

for (const status of allStatuses11) {
  if (isActiveSubscription11(status)) {
    activeStatuses11.push(status);
  } else {
    const inactive11: "cancelled" | "expired" = status;
    assert.ok(inactive11 === "cancelled" || inactive11 === "expired");
  }
}

assert.deepEqual(activeStatuses11, ["trial", "active", "paused"]);

// @ts-expect-error - without the guard, a SubscriptionStatus11 may be "expired"
const unguardedStatus11: ActiveSubscriptionStatus11 = allStatuses11[0];

// #endregion

// #region 12. Extract — події з Union
/*
 * type PaymentSuccessEvent12 = Extract<PaymentEvent12, {type: 'payment.success'}>
 *
 * Створи PaymentCreated12, PaymentSuccess12, PaymentFailed12 із дискримінатором type.
 * Об'єднай їх у PaymentEvent12.
 * Через Extract отримай PaymentSuccessEvent12 і реалізуй processSuccessPayment12().
 *
 * Що перевірити:
 * Правильна success-подія, заборона failed/created на рівні TS.
 * Додатково витягни Union із success та failed.
 */

type PaymentCreated12 = {
  type: "payment.created";
  paymentId: string;
  amount: number;
};

type PaymentSuccess12 = {
  type: "payment.success";
  paymentId: string;
  amount: number;
};

type PaymentFailed12 = {
  type: "payment.failed";
  paymentId: string;
  amount: number;
};

type PaymentEvent12 = PaymentCreated12 | PaymentSuccess12 | PaymentFailed12;

type PaymentSuccessEvent12 = Extract<
  PaymentEvent12,
  { type: "payment.success" }
>;

function processSuccessPayment12(event: PaymentSuccessEvent12): string {
  return `Payment ${event.paymentId} succeeded: ${event.amount}`;
}

const successEvent12: PaymentSuccessEvent12 = {
  type: "payment.success",
  paymentId: "pay-1",
  amount: 250,
};

assert.equal(processSuccessPayment12(successEvent12), "Payment pay-1 succeeded: 250");

const failedEvent12: PaymentFailed12 = {
  type: "payment.failed",
  paymentId: "pay-2",
  amount: 100,
};

const createdEvent12: PaymentCreated12 = {
  type: "payment.created",
  paymentId: "pay-3",
  amount: 75,
};

// @ts-expect-error - a failed event is not a PaymentSuccessEvent12
const processFailed12 = () => processSuccessPayment12(failedEvent12);

// @ts-expect-error - a created event is not a PaymentSuccessEvent12
const processCreated12 = () => processSuccessPayment12(createdEvent12);

// Extra: the union of finished payments (success or failed).
type PaymentFinishedEvent12 = Extract<
  PaymentEvent12,
  { type: "payment.success" | "payment.failed" }
>;

function describeFinishedPayment12(event: PaymentFinishedEvent12): string {
  return event.type === "payment.success"
    ? `${event.paymentId}: success`
    : `${event.paymentId}: failed`;
}

assert.equal(describeFinishedPayment12(successEvent12), "pay-1: success");
assert.equal(describeFinishedPayment12(failedEvent12), "pay-2: failed");

// @ts-expect-error - a created event is not finished yet
const describeCreated12 = () => describeFinishedPayment12(createdEvent12);

// #endregion

// #region 13. NonNullable — гарантоване значення
/*
 * function requireValue13<T>(value: T): NonNullable<T>
 *
 * Функція повертає значення, якщо воно не null і не undefined, інакше кидає Error.
 * Створи DatabaseLookupResult13 = {id:string; name:string} | null | undefined.
 *
 * Що перевірити:
 * Коректний об'єкт, 0, false, '', null, undefined.
 * Переконайся, що тип результату не містить null/undefined.
 * Без any.
 */

function requireValue13<T>(value: T): NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error("Value is null or undefined");
  }

  return value;
}

type DatabaseLookupResult13 = { id: string; name: string } | null | undefined;

const data: DatabaseLookupResult13 = {
  id: "1",
  name: "test",
};

assert.deepEqual(requireValue13(data), data);
assert.equal(requireValue13(0), 0);
assert.equal(requireValue13(false), false);
assert.equal(requireValue13(""), "");
assert.throws(() => requireValue13(null), Error);
assert.throws(() => requireValue13(undefined), Error);

// The result type has no null/undefined: name is accessible without a check.
// A function return keeps the full union type (a local const would be narrowed by TS).
function findRecord13(id: string): DatabaseLookupResult13 {
  return id === "1" ? { id: "1", name: "test" } : null;
}

const requiredRecord13: { id: string; name: string } = requireValue13(findRecord13("1"));
assert.equal(requiredRecord13.name, "test");
assert.throws(() => requireValue13(findRecord13("missing")), Error);

// @ts-expect-error - without requireValue13, the lookup result may be null or undefined
const unsafeRecord13: { id: string; name: string } = findRecord13("1");

// #endregion

// #region 14. Parameters + ReturnType — аргументи функції
/*
 * type ShippingArguments14 = Parameters<typeof calculateShipping14>
 *
 * Реалізуй calculateShipping14(weightKg:number, expedited:boolean):number
 *   за формулою weightKg*20 + (expedited ? 100 : 0).
 * Через Parameters і ReturnType отримай типи аргументів та результату.
 * Напиши invokeShipping14(args).
 *
 * Що перевірити:
 * Звичайна та прискорена доставка, tuple із двох аргументів, неправильні типи аргументів,
 *   правильний тип результату.
 */

function calculateShipping14(weightKg: number, expedited: boolean): number {
  return weightKg * 20 + (expedited ? 100 : 0);
}

type ShippingArguments14 = Parameters<typeof calculateShipping14>;

type ShippingData = ReturnType<typeof calculateShipping14>;

function invokeShipping14(args: ShippingArguments14): ShippingData {
  return calculateShipping14(...args);
}

// Regular and expedited shipping
assert.equal(invokeShipping14([2, false]), 40);
assert.equal(invokeShipping14([2, true]), 140);
assert.equal(invokeShipping14([0, true]), 100);

// The arguments tuple has exactly two elements
const shippingArgs14: ShippingArguments14 = [5, false];
assert.equal(shippingArgs14.length, 2);
assert.equal(invokeShipping14(shippingArgs14), calculateShipping14(5, false));

// @ts-expect-error - Source has 1 element(s) but target requires 2.
invokeShipping14([2]);

// @ts-expect-error - Source has 3 element(s) but target allows only 2.
invokeShipping14([2, true, 1]);

// Wrong argument types
// @ts-expect-error - Type 'string' is not assignable to type 'number'.
invokeShipping14(["2", false]);

// @ts-expect-error - Type 'string' is not assignable to type 'boolean'.
invokeShipping14([2, "yes"]);

// The result type is number
const shippingCost14: ShippingData = invokeShipping14([3, false]);
assert.equal(typeof shippingCost14, "number");

// @ts-expect-error - Type 'number' is not assignable to type 'string'.
const shippingCostText14: string = invokeShipping14([3, false]);

// #endregion

// #region 15. Awaited + ReturnType — async-результат
/*
 * type ResolvedInvoice15 = Awaited<ReturnType<typeof loadInvoice15>>
 *
 * Створи async loadInvoice15(id:string), яка повертає об'єкт
 *   {id:string,total:number,status:'paid'|'unpaid'} або null.
 * Через Awaited і ReturnType отримай тип даних, потім NonNullable<ResolvedInvoice15>.
 *
 * Що перевірити:
 * Наявний/відсутній invoice, await, типізація результату, заборона null для NonNullable, статуси.
 */

async function loadInvoice15(
  id: string,
): Promise<{ id: string; total: number; status: "paid" | "unpaid" } | null> {
  if (id === "1") {
    return {
      id: "1",
      total: 1,
      status: "paid",
    };
  }
  if (id === "2") {
    return {
      id: "2",
      total: 250,
      status: "unpaid",
    };
  }
  return null;
}

type ResolvedInvoice15 = Awaited<ReturnType<typeof loadInvoice15>>;
type InvoiceData15 = NonNullable<ResolvedInvoice15>;

// Without await the function returns a Promise
const pendingInvoice15 = loadInvoice15("1");
assert.ok(pendingInvoice15 instanceof Promise);

// Existing invoice
const paidInvoice15: ResolvedInvoice15 = await pendingInvoice15;
assert.deepEqual(paidInvoice15, { id: "1", total: 1, status: "paid" });

// Missing invoice
const missingInvoice15: ResolvedInvoice15 = await loadInvoice15("999");
assert.equal(missingInvoice15, null);

// Result typing: ResolvedInvoice15 is the awaited value, not the Promise
// @ts-expect-error - Type 'Promise<...>' is not assignable to type 'ResolvedInvoice15'.
const notAwaitedInvoice15: ResolvedInvoice15 = loadInvoice15("1");

// Statuses
const unpaidInvoice15 = await loadInvoice15("2");
assert.ok(unpaidInvoice15 !== null);
const unpaidData15: InvoiceData15 = unpaidInvoice15;
assert.equal(unpaidData15.status, "unpaid");
assert.equal(unpaidData15.total, 250);
assert.equal(paidInvoice15?.status, "paid");

const invalidStatusInvoice15: InvoiceData15 = {
  id: "3",
  total: 10,
  // @ts-expect-error - Type '"refunded"' is not assignable to type '"paid" | "unpaid"'.
  status: "refunded",
};

// NonNullable forbids null
// @ts-expect-error - Type 'null' is not assignable to type 'InvoiceData15'.
const nullInvoiceData15: InvoiceData15 = null;

// @ts-expect-error - ResolvedInvoice15 may be null, so it is not assignable to InvoiceData15.
const maybeInvoiceData15: InvoiceData15 = missingInvoice15;

// #endregion
