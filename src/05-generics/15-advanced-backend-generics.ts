import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 15 — Advanced Backend Generics

// #region 71. aggregateBy — типізована агрегація
/*
 * aggregateBy71<T,K extends PropertyKey>(items:readonly T[], keySelector:(item:T)=>K,
 *   valueSelector:(item:T)=>number): Map<K,{count:number;total:number}>
 *
 * Групуй і підраховуй кількість записів та суму значень.
 * Для NaN/Infinity кидай Error.
 * SalesRecord71: stationCode, fuelType ('diesel'|'petrol'|'gas'), liters.
 *
 * Що перевірити:
 * Групування за станцією і типом пального, один/кілька записів, [], 0, NaN, Infinity.
 * Перевір count і total.
 */

type SalesRecord71 = {
  stationCode: string;
  fuelType: "diesel" | "petrol" | "gas";
  liters: number;
};

function aggregateBy71<T, K extends PropertyKey>(
  items: readonly T[],
  keySelector: (item: T) => K,
  valueSelector: (item: T) => number,
): Map<K, { count: number; total: number }> {
  const result = new Map<K, { count: number; total: number }>();

  items.forEach((item) => {
    const key = keySelector(item);
    const value = valueSelector(item);

    if (!Number.isFinite(value)) {
      throw new Error("Incorrect value");
    }

    const itemRes = result.get(key);

    if (itemRes) {
      itemRes.count++;
      itemRes.total += value;
    } else {
      result.set(key, { count: 1, total: value });
    }
  });

  return result;
}

const sales71: SalesRecord71[] = [
  { stationCode: "KYIV-01", fuelType: "diesel", liters: 40 },
  { stationCode: "KYIV-01", fuelType: "petrol", liters: 25 },
  { stationCode: "KYIV-01", fuelType: "diesel", liters: 10 },
  { stationCode: "LVIV-02", fuelType: "gas", liters: 30 },
  { stationCode: "ODESA-03", fuelType: "petrol", liters: 0 },
];

// Group by station
const byStation71 = aggregateBy71(
  sales71,
  (r) => r.stationCode,
  (r) => r.liters,
);
assert.equal(byStation71.size, 3);
assert.deepEqual(byStation71.get("KYIV-01"), { count: 3, total: 75 }); // several records
assert.deepEqual(byStation71.get("LVIV-02"), { count: 1, total: 30 }); // single record
assert.deepEqual(byStation71.get("ODESA-03"), { count: 1, total: 0 }); // 0 is a valid value
assert.equal(byStation71.get("UNKNOWN"), undefined);

// Group by station + fuel type (composite key must be a primitive)
const byStationFuel71 = aggregateBy71(
  sales71,
  (r) => `${r.stationCode}:${r.fuelType}` as const,
  (r) => r.liters,
);
assert.equal(byStationFuel71.size, 4);
assert.deepEqual(byStationFuel71.get("KYIV-01:diesel"), {
  count: 2,
  total: 50,
});
assert.deepEqual(byStationFuel71.get("KYIV-01:petrol"), {
  count: 1,
  total: 25,
});
assert.deepEqual(byStationFuel71.get("LVIV-02:gas"), { count: 1, total: 30 });

// Group by fuel type only — K is inferred as the literal union
const byFuel71 = aggregateBy71(
  sales71,
  (r) => r.fuelType,
  (r) => r.liters,
);
assert.deepEqual([...byFuel71.keys()].sort(), ["diesel", "gas", "petrol"]);
assert.deepEqual(byFuel71.get("petrol"), { count: 2, total: 25 });
// @ts-expect-error - "electric" is not a fuelType, so it is not a valid key
byFuel71.get("electric");

// Number keys work too (K extends PropertyKey)
const byLiters71 = aggregateBy71(
  sales71,
  (r) => (r.liters >= 30 ? 1 : 0),
  () => 1,
);
assert.deepEqual(byLiters71.get(1), { count: 2, total: 2 });
assert.deepEqual(byLiters71.get(0), { count: 3, total: 3 });

// Empty input
assert.equal(
  aggregateBy71(
    [] as SalesRecord71[],
    (r) => r.stationCode,
    (r) => r.liters,
  ).size,
  0,
);

// NaN / Infinity throw — in the first record of a group
assert.throws(
  () =>
    aggregateBy71(
      [
        { stationCode: "A", fuelType: "diesel", liters: NaN },
      ] as SalesRecord71[],
      (r) => r.stationCode,
      (r) => r.liters,
    ),
  Error,
);
assert.throws(
  () =>
    aggregateBy71(
      [
        { stationCode: "A", fuelType: "diesel", liters: -Infinity },
      ] as SalesRecord71[],
      (r) => r.stationCode,
      (r) => r.liters,
    ),
  Error,
);

// ...and in a later record of an existing group
assert.throws(
  () =>
    aggregateBy71(
      [
        { stationCode: "A", fuelType: "diesel", liters: 10 },
        { stationCode: "A", fuelType: "diesel", liters: Infinity },
      ] as SalesRecord71[],
      (r) => r.stationCode,
      (r) => r.liters,
    ),
  Error,
);

// #endregion

// #region 72. diffSelected — змінені властивості
/*
 * diffSelected72<T extends object,K extends keyof T>(before:T, after:T, keys:readonly K[]):
 *   Partial<Pick<T,K>>
 *
 * Поверни об'єкт із новими значеннями лише тих ключів, що змінилися за Object.is().
 * CustomerSettings72: language, notificationsEnabled, dailyLimit, theme ('light'|'dark').
 *
 * Що перевірити:
 * Одне поле, кілька полів, жодних змін, [], незмінність before/after.
 * Допустиме локальне обґрунтоване as.
 */

function diffSelected72<T extends object, K extends keyof T>(
  before: T,
  after: T,
  keys: readonly K[],
): Partial<Pick<T, K>> {
  const diffData: Partial<Pick<T, K>> = {};

  keys.forEach((key) => {
    const beforeItem = before[key];
    const afterItem = after[key];

    if (!Object.is(beforeItem, afterItem)) {
      diffData[key] = afterItem;
    }
  });

  return diffData;
}

type CustomerSettings72 = {
  language: string;
  notificationsEnabled: boolean;
  dailyLimit: number;
  theme: "light" | "dark";
};

const before72: CustomerSettings72 = Object.freeze({
  language: "uk",
  notificationsEnabled: true,
  dailyLimit: 1000,
  theme: "light",
});
const beforeSnapshot72 = { ...before72 };

const allKeys72 = [
  "language",
  "notificationsEnabled",
  "dailyLimit",
  "theme",
] as const;

// One field changed
assert.deepEqual(
  diffSelected72(before72, { ...before72, theme: "dark" }, allKeys72),
  { theme: "dark" },
);

// Several fields changed
const after72: CustomerSettings72 = Object.freeze({
  language: "en",
  notificationsEnabled: false,
  dailyLimit: 1000,
  theme: "light",
});
const afterSnapshot72 = { ...after72 };
assert.deepEqual(diffSelected72(before72, after72, allKeys72), {
  language: "en",
  notificationsEnabled: false,
});

// No changes
assert.deepEqual(diffSelected72(before72, { ...before72 }, allKeys72), {});

// Empty keys
assert.deepEqual(diffSelected72(before72, after72, []), {});

// A changed field outside `keys` is ignored
assert.deepEqual(
  diffSelected72(before72, after72, ["dailyLimit", "theme"]),
  {},
);
assert.deepEqual(diffSelected72(before72, after72, ["language"]), {
  language: "en",
});

// The result is a new object, and before/after are not mutated
assert.notEqual(diffSelected72(before72, after72, allKeys72), after72);
assert.deepEqual(before72, beforeSnapshot72);
assert.deepEqual(after72, afterSnapshot72);

// Object.is semantics: NaN -> NaN is not a change, 0 -> -0 is
assert.deepEqual(
  diffSelected72(
    { ...before72, dailyLimit: NaN },
    { ...before72, dailyLimit: NaN },
    ["dailyLimit"],
  ),
  {},
);
const signedZero72 = diffSelected72(
  { ...before72, dailyLimit: 0 },
  { ...before72, dailyLimit: -0 },
  ["dailyLimit"],
);
assert.ok(Object.is(signedZero72.dailyLimit, -0));

// The result type only has the selected keys
const typed72 = diffSelected72(before72, after72, ["language", "theme"]);
const lang72: string | undefined = typed72.language;
assert.equal(lang72, "en");
// @ts-expect-error - dailyLimit was not in `keys`, so it is not in the result type
typed72.dailyLimit;

// @ts-expect-error - "password" is not a key of CustomerSettings72
diffSelected72(before72, after72, ["password"]);

// #endregion

// #region 73. TypedRouter — маршрутизатор подій
/*
 * class TypedRouter73<TEvents extends object>
 *
 * Реалізуй on<K extends keyof TEvents>(event:K, handler:(payload:TEvents[K])=>Promise<void>)
 *   та dispatch<K extends keyof TEvents>(event:K,payload:TEvents[K]):Promise<void>.
 * Кілька обробників на подію;
 * послідовний запуск;
 * при помилці зупиняй обробку.
 * InventoryEvents73: stock.updated, stock.deleted, price.changed.
 *
 * Що перевірити:
 * Три події, два handlers для однієї, порядок, неправильний ключ/payload, відсутні handlers,
 *   rejected handler.
 */

class TypedRouter73<TEvents extends object> {
  private storage = new Map();

  on<K extends keyof TEvents>(
    event: K,
    handler: (payload: TEvents[K]) => Promise<void>,
  ) {
    if (!this.storage.has(event)) {
      this.storage.set(event, [handler]);
    } else {
      this.storage.get(event).push(handler);
    }
  }

  async dispatch<K extends keyof TEvents>(
    event: K,
    payload: TEvents[K],
  ): Promise<void> {
    const handlers = this.storage.get(event);

    if (!handlers) return;

    for (const handler of handlers) {
      await handler(payload);
    }
  }
}

type InventoryEvents73 = {
  "stock.updated": {
    sku: string;
    quantity: number;
  };
  "stock.deleted": {
    sku: string;
    reason?: string;
  };
  "price.changed": {
    sku: string;
    oldPrice: number;
    newPrice: number;
  };
};

const delay73 = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// Three events, each handler gets its own payload
const router73 = new TypedRouter73<InventoryEvents73>();
const received73: unknown[] = [];

router73.on("stock.updated", async (p) => {
  received73.push(["updated", p.sku, p.quantity]);
});
router73.on("stock.deleted", async (p) => {
  received73.push(["deleted", p.sku, p.reason]);
});
router73.on("price.changed", async (p) => {
  received73.push(["price", p.sku, p.oldPrice, p.newPrice]);
});

await router73.dispatch("stock.updated", { sku: "A-1", quantity: 5 });
await router73.dispatch("stock.deleted", { sku: "B-2" });
await router73.dispatch("price.changed", {
  sku: "C-3",
  oldPrice: 10,
  newPrice: 12,
});
assert.deepEqual(received73, [
  ["updated", "A-1", 5],
  ["deleted", "B-2", undefined],
  ["price", "C-3", 10, 12],
]);

// Dispatch only reaches handlers of that event
received73.length = 0;
await router73.dispatch("stock.deleted", { sku: "D-4", reason: "expired" });
assert.deepEqual(received73, [["deleted", "D-4", "expired"]]);

// Two handlers for one event: registration order, run sequentially
const orderRouter73 = new TypedRouter73<InventoryEvents73>();
const order73: string[] = [];

orderRouter73.on("stock.updated", async () => {
  order73.push("first:start");
  await delay73(20); // the second handler must not start before this ends
  order73.push("first:end");
});
orderRouter73.on("stock.updated", async () => {
  order73.push("second");
});

await orderRouter73.dispatch("stock.updated", { sku: "A-1", quantity: 1 });
assert.deepEqual(order73, ["first:start", "first:end", "second"]);

// Dispatching twice runs the handlers twice
await orderRouter73.dispatch("stock.updated", { sku: "A-1", quantity: 2 });
assert.equal(order73.length, 6);

// No handlers: resolves without error
const emptyRouter73 = new TypedRouter73<InventoryEvents73>();
await emptyRouter73.dispatch("price.changed", {
  sku: "X",
  oldPrice: 1,
  newPrice: 2,
});
// ...including an event that has handlers on another router only
await assert.doesNotReject(
  emptyRouter73.dispatch("stock.updated", { sku: "X", quantity: 0 }),
);

// Rejected handler: dispatch rejects with the same error, later handlers don't run
const failRouter73 = new TypedRouter73<InventoryEvents73>();
const failCalls73: string[] = [];
const failError73 = new Error("db is down");

failRouter73.on("stock.deleted", async () => {
  failCalls73.push("before");
});
failRouter73.on("stock.deleted", async () => {
  failCalls73.push("failing");
  throw failError73;
});
failRouter73.on("stock.deleted", async () => {
  failCalls73.push("after");
});

await assert.rejects(
  failRouter73.dispatch("stock.deleted", { sku: "Z-9" }),
  (err) => err === failError73,
);
assert.deepEqual(failCalls73, ["before", "failing"]);

// Wrong keys and payloads are compile-time errors
// (on a router without handlers, so nothing runs with a bad payload)
const typeRouter73 = new TypedRouter73<InventoryEvents73>();

// @ts-expect-error - "stock.created" is not an InventoryEvents73 key
typeRouter73.on("stock.created", async () => {});
// @ts-expect-error - "stock.created" is not an InventoryEvents73 key
await typeRouter73.dispatch("stock.created", { sku: "A-1" });

// @ts-expect-error - stock.updated payload requires quantity
await typeRouter73.dispatch("stock.updated", { sku: "A-1" });
await typeRouter73.dispatch("stock.updated", {
  sku: "A-1",
  // @ts-expect-error - quantity must be a number
  quantity: "5",
});
await typeRouter73.dispatch("price.changed", {
  sku: "A-1",
  oldPrice: 1,
  newPrice: 2,
  // @ts-expect-error - extra property that price.changed does not have
  quantity: 3,
});

typeRouter73.on("price.changed", async (p) => {
  const next: number = p.newPrice;
  void next;
  // @ts-expect-error - price.changed payload has no quantity
  void p.quantity;
});
typeRouter73.on(
  "stock.deleted",
  // @ts-expect-error - handler expects a payload that stock.deleted does not give
  async (p: { price: number }) => {
    void p;
  },
);

// #endregion

// #region 74. createValidator — Generic Schema Validator
/*
 * createValidator74<T extends object>(schema: {[K in keyof T]:(value:unknown)=>value is T[K]}):
 *   (value:unknown)=>value is T
 *
 * Перевіряй, що payload є об'єктом, потім усі поля зі схеми.
 * FeatureFlag74: key:string, enabled:boolean, rolloutPercent:number від 0 до 100.
 *
 * Що перевірити:
 * Валідне значення, відсутнє поле, неправильний тип, 0, 100, 101, NaN, масив, null.
 * Зберігай зв'язок між K і T[K].
 */

function createValidator74<T extends object>(schema: {
  [K in keyof T]: (value: unknown) => value is T[K];
}): (value: unknown) => value is T {
  const keys = Object.keys(schema) as (keyof T)[];

  return (value: unknown): value is T => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return false;
    }

    const record = value as Record<keyof T, unknown>;

    return keys.every((key) => schema[key](record[key]));
  };
}

type FeatureFlag74 = {
  key: string;
  enabled: boolean;
  rolloutPercent: number;
};

const isString74 = (value: unknown): value is string =>
  typeof value === "string";

const isBoolean74 = (value: unknown): value is boolean =>
  typeof value === "boolean";

const isPercent74 = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0 &&
  value <= 100;

const isFeatureFlag74 = createValidator74<FeatureFlag74>({
  key: isString74,
  enabled: isBoolean74,
  rolloutPercent: isPercent74,
});

// Valid value
assert.equal(
  isFeatureFlag74({ key: "new-checkout", enabled: true, rolloutPercent: 50 }),
  true,
);

// Missing field
assert.equal(isFeatureFlag74({ key: "new-checkout", enabled: true }), false);

// Wrong type
assert.equal(
  isFeatureFlag74({ key: "new-checkout", enabled: "yes", rolloutPercent: 50 }),
  false,
);
assert.equal(
  isFeatureFlag74({ key: 42, enabled: true, rolloutPercent: 50 }),
  false,
);

// rolloutPercent bounds: 0 and 100 are valid, 101 and NaN are not
assert.equal(
  isFeatureFlag74({ key: "a", enabled: false, rolloutPercent: 0 }),
  true,
);
assert.equal(
  isFeatureFlag74({ key: "a", enabled: false, rolloutPercent: 100 }),
  true,
);
assert.equal(
  isFeatureFlag74({ key: "a", enabled: false, rolloutPercent: 101 }),
  false,
);
assert.equal(
  isFeatureFlag74({ key: "a", enabled: false, rolloutPercent: NaN }),
  false,
);

// Not a plain object
assert.equal(isFeatureFlag74([]), false);
assert.equal(isFeatureFlag74(["a", true, 50]), false);
assert.equal(isFeatureFlag74(null), false);
assert.equal(isFeatureFlag74(undefined), false);
assert.equal(isFeatureFlag74("new-checkout"), false);

// The guard narrows unknown to FeatureFlag74
const incoming74: unknown = JSON.parse(
  '{"key":"dark-mode","enabled":true,"rolloutPercent":25}',
);
if (isFeatureFlag74(incoming74)) {
  const percent: number = incoming74.rolloutPercent;
  const key: string = incoming74.key;
  assert.equal(percent, 25);
  assert.equal(key, "dark-mode");
} else {
  assert.fail("incoming74 should be a valid FeatureFlag74");
}

// The schema keeps the link between K and T[K]
createValidator74<FeatureFlag74>({
  // @ts-expect-error - key needs a string guard, not a boolean guard
  key: isBoolean74,
  enabled: isBoolean74,
  rolloutPercent: isPercent74,
});

// @ts-expect-error - schema is missing the rolloutPercent guard
createValidator74<FeatureFlag74>({
  key: isString74,
  enabled: isBoolean74,
});

createValidator74<FeatureFlag74>({
  key: isString74,
  enabled: isBoolean74,
  rolloutPercent: isPercent74,
  // @ts-expect-error - FeatureFlag74 has no owner field
  owner: isString74,
});

// #endregion

// #region 75. upsertBatch — об'єднання сутностей
/*
 * upsertBatch75<TEntity extends {readonly id:string}>(existing:readonly TEntity[],
 *   incoming:readonly TEntity[]): TEntity[]
 *
 * Об'єднай за ID через Map.
 * Старі ID зберігають позиції, нові додаються наприкінці.
 * Якщо ID повторюється, останнє значення перемагає, позиція не змінюється.
 * PricingRule75: id, region, markupPercent, enabled.
 *
 * Що перевірити:
 * Оновлення, додавання, повторні ID в incoming, порожні масиви, порядок і незмінність оригіналів.
 */

function upsertBatch75<TEntity extends { readonly id: string }>(
  existing: readonly TEntity[],
  incoming: readonly TEntity[],
): TEntity[] {
  const resultMap = new Map<string, TEntity>();

  existing.forEach((item) => {
    resultMap.set(item.id, item);
  });

  incoming.forEach((item) => {
    resultMap.set(item.id, item);
  });

  return Array.from(resultMap.values());
}

type PricingRule75 = {
  id: string;
  region: string;
  markupPercent: number;
  enabled: boolean;
};

const existing75: PricingRule75[] = [
  { id: "r1", region: "EU", markupPercent: 10, enabled: true },
  { id: "r2", region: "US", markupPercent: 15, enabled: true },
  { id: "r3", region: "UA", markupPercent: 5, enabled: false },
];

const incoming75: PricingRule75[] = [
  { id: "r2", region: "US", markupPercent: 20, enabled: false }, // update
  { id: "r4", region: "PL", markupPercent: 8, enabled: true }, // new
  { id: "r2", region: "US", markupPercent: 25, enabled: true }, // repeated id, last wins
];

const existingSnapshot75 = structuredClone(existing75);
const incomingSnapshot75 = structuredClone(incoming75);

const merged75 = upsertBatch75(existing75, incoming75);

// Order: existing ids keep their positions, new ids go to the end
assert.deepEqual(
  merged75.map((rule) => rule.id),
  ["r1", "r2", "r3", "r4"],
);

// Update + repeated id: the last value wins, position stays the same
assert.deepEqual(merged75[1], {
  id: "r2",
  region: "US",
  markupPercent: 25,
  enabled: true,
});

// Untouched and added entities are the same objects
assert.equal(merged75[0], existing75[0]);
assert.equal(merged75[2], existing75[2]);
assert.equal(merged75[3], incoming75[1]);

// Originals are not mutated, and the result is a new array
assert.deepEqual(existing75, existingSnapshot75);
assert.deepEqual(incoming75, incomingSnapshot75);
assert.notEqual(merged75, existing75);

// Empty arrays
assert.deepEqual(upsertBatch75<PricingRule75>([], []), []);

const onlyExisting75 = upsertBatch75(existing75, []);
assert.deepEqual(onlyExisting75, existing75);
assert.notEqual(onlyExisting75, existing75);

const onlyIncoming75 = upsertBatch75([], incoming75);
assert.deepEqual(
  onlyIncoming75.map((rule) => rule.id),
  ["r2", "r4"],
);
assert.equal(onlyIncoming75[0]?.markupPercent, 25);

// @ts-expect-error - entities must have a string id
upsertBatch75([{ region: "EU" }], []);

// #endregion
