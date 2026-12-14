import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 1 — Mapped Types

// #region 1. MyOptional — власний Partial
/*
 * Mapped Types, ?
 *
 * 1. Початкові типи / дані
 * type CustomerProfile01 = {
 *   id: string;
 *   displayName: string;
 *   age: number;
 *   verified: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type MyOptional01<T> = /* власний Mapped Type *\/;
 * type CustomerPatch01 = MyOptional01<CustomerProfile01>;
 * function patchCustomer01(
 *   source: CustomerProfile01,
 *   patch: CustomerPatch01
 * ): CustomerProfile01;
 *
 * 3. Правила роботи
 * Реалізуй MyOptional01<T> без готового Partial.
 * У CustomerPatch01 кожне поле повинно бути необов'язковим.
 * patchCustomer01 повертає НОВИЙ об'єкт із поверхневим об'єднанням полів:
 *   значення patch мають пріоритет, навіть якщо verified=false або age=0.
 * Початковий source не змінюй.
 * У цьому завданні id можна передавати у patch навмисно: тренуємо саме MyOptional.
 *
 * 4. Приклад результату
 * patchCustomer01({id:'1',displayName:'Ann',age:25,verified:true}, {age:0,verified:false})
 * → {id:'1',displayName:'Ann',age:0,verified:false}
 *
 * 5. Обов’язкові перевірки
 * Оновлення одного/двох полів, порожній patch, 0 і false, нове посилання, незмінність source;
 * @ts-expect-error для age:'25'.
 */

type CustomerProfile01 = {
  id: string;
  displayName: string;
  age: number;
  verified: boolean;
};

type MyOptional01<T> = {
  [K in keyof T]?: T[K];
};

type CustomerPatch01 = MyOptional01<CustomerProfile01>;

function patchCustomer01(
  source: CustomerProfile01,
  patch: CustomerPatch01,
): CustomerProfile01 {
  return {
    ...source,
    ...patch,
  };
}

assert.deepEqual(
  patchCustomer01(
    { id: "1", displayName: "Ann", age: 25, verified: true },
    { age: 0, verified: false },
  ),
  { id: "1", displayName: "Ann", age: 0, verified: false },
);

const customer01: CustomerProfile01 = {
  id: "1",
  displayName: "Ann",
  age: 25,
  verified: true,
};
const customerSnapshot01 = { ...customer01 };

// One field.
assert.deepEqual(patchCustomer01(customer01, { displayName: "Anna" }), {
  ...customer01,
  displayName: "Anna",
});

// Two fields, including id (allowed on purpose in this exercise).
assert.deepEqual(patchCustomer01(customer01, { id: "2", age: 26 }), {
  id: "2",
  displayName: "Ann",
  age: 26,
  verified: true,
});

// An empty patch returns an equal copy, not the same object.
const emptyPatched01 = patchCustomer01(customer01, {});
assert.deepEqual(emptyPatched01, customer01);
assert.notStrictEqual(emptyPatched01, customer01);

// source is never mutated.
assert.deepEqual(customer01, customerSnapshot01);

// Every field of CustomerPatch01 is optional.
const emptyPatch01: CustomerPatch01 = {};
assert.deepEqual(emptyPatch01, {});

// @ts-expect-error - age must be a number, not a string
const wrongAgePatch01: CustomerPatch01 = { age: "25" };

// #endregion

// #region 2. MyRequired — прибрати необов’язковість
/*
 * Mapped Types, -?
 *
 * 1. Початкові типи / дані
 * type RawWorkerConfig02 = {
 *   host?: string;
 *   port?: number;
 *   enabled?: boolean;
 *   concurrency?: number;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type MyRequired02<T> = /* власний Mapped Type *\/;
 * type WorkerConfig02 = MyRequired02<RawWorkerConfig02>;
 * function resolveWorkerConfig02(
 *   raw: RawWorkerConfig02
 * ): WorkerConfig02;
 *
 * 3. Правила роботи
 * Створи аналог Required<T> через модифікатор -?, не використовуючи Required.
 * Значення за замовчуванням: host='localhost', port=3000, enabled=true, concurrency=4.
 * Якщо поле в raw визначене, використовуй його без заміни:
 *   port=0, concurrency=0 та enabled=false зберігаються.
 * Валідацію значень поки не роби.
 * Поверни новий об'єкт.
 *
 * 4. Приклад результату
 * resolveWorkerConfig02({port:0,enabled:false})
 * → {host:'localhost',port:0,enabled:false,concurrency:4}
 *
 * 5. Обов’язкові перевірки
 * {}, часткові й повні дані, 0/false, незмінність raw,
 *   compile-time помилка при відсутньому полі WorkerConfig02.
 */

type RawWorkerConfig02 = {
  host?: string;
  port?: number;
  enabled?: boolean;
  concurrency?: number;
};

type MyRequired02<T> = {
  [K in keyof T]-?: T[K];
};
type WorkerConfig02 = MyRequired02<RawWorkerConfig02>;

function resolveWorkerConfig02(raw: RawWorkerConfig02): WorkerConfig02 {
  return {
    host: raw.host ?? "localhost",
    port: raw.port ?? 3000,
    enabled: raw.enabled ?? true,
    concurrency: raw.concurrency ?? 4,
  };
}

assert.deepEqual(resolveWorkerConfig02({ port: 0, enabled: false }), {
  host: "localhost",
  port: 0,
  enabled: false,
  concurrency: 4,
});

assert.deepEqual(resolveWorkerConfig02({}), {
  host: "localhost",
  port: 3000,
  enabled: true,
  concurrency: 4,
});

// Partial data: only the missing fields get defaults.
assert.deepEqual(resolveWorkerConfig02({ host: "worker.local", concurrency: 0 }), {
  host: "worker.local",
  port: 3000,
  enabled: true,
  concurrency: 0,
});

// Full data is kept as is, in a new object; raw is not mutated.
const rawConfig02: RawWorkerConfig02 = {
  host: "queue.local",
  port: 8080,
  enabled: false,
  concurrency: 16,
};
const rawSnapshot02 = { ...rawConfig02 };
const resolvedConfig02 = resolveWorkerConfig02(rawConfig02);
assert.deepEqual(resolvedConfig02, rawConfig02);
assert.notStrictEqual(resolvedConfig02, rawConfig02);
assert.deepEqual(rawConfig02, rawSnapshot02);

// @ts-expect-error - every field of WorkerConfig02 is required, and concurrency is missing
const incompleteConfig02: WorkerConfig02 = { host: "localhost", port: 3000, enabled: true };

// #endregion

// #region 3. MyMutable — прибрати readonly
/*
 * Mapped Types, -readonly
 *
 * 1. Початкові типи / дані
 * type FrozenMetric03 = {
 *   readonly code: string;
 *   readonly value: number;
 *   readonly isValid: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type MyMutable03<T> = /* власний Mapped Type *\/;
 * type MutableMetric03 = MyMutable03<FrozenMetric03>;
 * function updateMetric03(
 *   source: FrozenMetric03,
 *   nextValue: number
 * ): MutableMetric03;
 *
 * 3. Правила роботи
 * Створи MyMutable03<T>, який прибирає readonly у ВСІХ полів на першому рівні.
 * updateMetric03 створює нову копію source і встановлює value=nextValue.
 * Функція не змінює вихідний об'єкт.
 * Змінну типу MutableMetric03 можна змінювати після створення;
 * змінну FrozenMetric03 — ні (це compile-time властивість).
 *
 * 4. Приклад результату
 * updateMetric03({code:'temp',value:20,isValid:true}, 22)
 * → {code:'temp',value:22,isValid:true}
 *
 * 5. Обов’язкові перевірки
 * Тест копії, зміни value, незмінності source, compile-time @ts-expect-error для readonly value
 *   та успішного присвоєння MutableMetric03.value.
 */

type FrozenMetric03 = {
  readonly code: string;
  readonly value: number;
  readonly isValid: boolean;
};

type MyMutable03<T> = {
  -readonly [K in keyof T]: T[K];
};

type MutableMetric03 = MyMutable03<FrozenMetric03>;

function updateMetric03(
  source: FrozenMetric03,
  nextValue: number,
): MutableMetric03 {
  return {
    ...source,
    value: nextValue,
  };
}

assert.deepEqual(
  updateMetric03(
    {
      code: "1",
      value: 1,
      isValid: true,
    },
    2,
  ),
  {
    code: "1",
    value: 2,
    isValid: true,
  },
);

const frozenMetric03: FrozenMetric03 = { code: "temp", value: 20, isValid: true };

// This check must come before assert.deepEqual(frozenMetric03, ...): that call is an
// `asserts actual is T` signature, so it narrows frozenMetric03 to a writable type.
const changeFrozenValue03 = () => {
  // @ts-expect-error - value is readonly in FrozenMetric03
  frozenMetric03.value = 25;
};

const metricSnapshot03 = { ...frozenMetric03 };

const mutableMetric03 = updateMetric03(frozenMetric03, 22);
assert.deepEqual(mutableMetric03, { code: "temp", value: 22, isValid: true });
assert.notStrictEqual(mutableMetric03, frozenMetric03);
assert.deepEqual(frozenMetric03, metricSnapshot03);

// MutableMetric03 can be changed after creation.
mutableMetric03.value = 25;
mutableMetric03.isValid = false;
assert.equal(mutableMetric03.value, 25);
assert.equal(frozenMetric03.value, 20);

// #endregion

// #region 4. FieldHistory — перетворення всіх значень
/*
 * Mapped Types, T[K]
 *
 * 1. Початкові типи / дані
 * type FleetStats04 = {
 *   distanceKm: number;
 *   driverName: string;
 *   active: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type FieldHistory04<T> = {
 *   /* для кожного K створити об’єкт *\/
 * };
 * type FleetHistory04 = FieldHistory04<FleetStats04>;
 * function makeHistory04(
 *   before: FleetStats04,
 *   after: FleetStats04
 * ): FleetHistory04;
 *
 * 3. Правила роботи
 * Для кожного поля K з T результат повинен містити {before:T[K], after:T[K], changed:boolean}.
 * changed обчислюй через !Object.is(before[K], after[K]).
 * Збережи назви ключів.
 * Для generic-типу не прописуй FleetStats04 вручну.
 * Функція може бути спеціалізована під FleetStats04; змінювати вхідні об'єкти не можна.
 *
 * 4. Приклад результату
 * before={distanceKm:10,driverName:'Alex',active:true}
 * after ={distanceKm:10,driverName:'Olha',active:false}
 * → distanceKm.changed=false, driverName.changed=true, active.changed=true
 *
 * 5. Обов’язкові перевірки
 * Усі три поля, коректні типи before/after, зміни й відсутність змін, жодних мутацій,
 *   @ts-expect-error для рядка у distanceKm.after.
 */

type FleetStats04 = {
  distanceKm: number;
  driverName: string;
  active: boolean;
};

type FieldHistory04<T> = {
  [K in keyof T]: {
    before: T[K];
    after: T[K];
    changed: boolean;
  };
};

type FleetHistory04 = FieldHistory04<FleetStats04>;

function makeHistory04(
  before: FleetStats04,
  after: FleetStats04,
): FleetHistory04 {
  return {
    distanceKm: {
      before: before.distanceKm,
      after: after.distanceKm,
      changed: !Object.is(before.distanceKm, after.distanceKm),
    },
    driverName: {
      before: before.driverName,
      after: after.driverName,
      changed: !Object.is(before.driverName, after.driverName),
    },
    active: {
      before: before.active,
      after: after.active,
      changed: !Object.is(before.active, after.active),
    },
  };
}

// Example from the task: one unchanged field, two changed fields
{
  const before: FleetStats04 = {
    distanceKm: 10,
    driverName: "Alex",
    active: true,
  };
  const after: FleetStats04 = {
    distanceKm: 10,
    driverName: "Olha",
    active: false,
  };
  const beforeCopy = { ...before };
  const afterCopy = { ...after };

  const history = makeHistory04(before, after);

  assert.deepEqual(history, {
    distanceKm: { before: 10, after: 10, changed: false },
    driverName: { before: "Alex", after: "Olha", changed: true },
    active: { before: true, after: false, changed: true },
  });

  // All three keys are present, and only those
  assert.deepEqual(Object.keys(history).sort(), [
    "active",
    "distanceKm",
    "driverName",
  ]);

  // Inputs are not mutated
  assert.deepEqual(before, beforeCopy);
  assert.deepEqual(after, afterCopy);

  // before/after keep the field's type (T[K])
  const distance: number = history.distanceKm.after;
  const driver: string = history.driverName.before;
  const isActive: boolean = history.active.after;
  assert.equal(distance, 10);
  assert.equal(driver, "Alex");
  assert.equal(isActive, false);
}

// No changes at all: every field has changed=false
{
  const same: FleetStats04 = { distanceKm: 5, driverName: "Ann", active: true };
  const history = makeHistory04(same, { ...same });

  assert.equal(history.distanceKm.changed, false);
  assert.equal(history.driverName.changed, false);
  assert.equal(history.active.changed, false);
}

// Object.is semantics: NaN equals NaN, but 0 and -0 differ
{
  const base: FleetStats04 = { distanceKm: NaN, driverName: "A", active: true };
  assert.equal(makeHistory04(base, { ...base }).distanceKm.changed, false);
  assert.equal(
    makeHistory04({ ...base, distanceKm: 0 }, { ...base, distanceKm: -0 })
      .distanceKm.changed,
    true,
  );
}

// Compile-time: distanceKm.after must be a number
const badHistory04: FleetHistory04["distanceKm"] = {
  before: 1,
  // @ts-expect-error - distanceKm.after is number, a string is not allowed
  after: "2",
  changed: true,
};
void badHistory04;

// #endregion

// #region 5. KeyState — додати metadata для кожного поля
/*
 * Mapped Types, readonly, ?
 *
 * 1. Початкові типи / дані
 * type SensorConfig05 = {
 *   refreshMs: number;
 *   sensorName: string;
 *   online: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type DraftField05<T> = {
 *   readonly [K in keyof T]?: {
 *     value: T[K];
 *     dirty: boolean;
 *   };
 * };
 * type SensorDraft05 = DraftField05<SensorConfig05>;
 * function draftRefresh05(
 *   value: number
 * ): SensorDraft05;
 *
 * 3. Правила роботи
 * Напиши/використай наведений Mapped Type; НЕ змінюй його структуру.
 * draftRefresh05 повертає лише властивість refreshMs із {value,dirty:true}.
 * Інші поля можна не передавати.
 * Readonly забороняє переприсвоювати top-level refreshMs,
 *   але не забороняє змінювати вкладене dirty.
 * Це навмисно shallow readonly.
 *
 * 4. Приклад результату
 * draftRefresh05(500)
 * → {refreshMs:{value:500,dirty:true}}
 *
 * 5. Обов’язкові перевірки
 * Точна форма об'єкта; порожній DraftField05 допускається;
 * @ts-expect-error неправильний тип refreshMs.value;
 * @ts-expect-error переприсвоєння refreshMs;
 * зміна вкладеного dirty допустима.
 */

type SensorConfig05 = {
  refreshMs: number;
  sensorName: string;
  online: boolean;
};

type DraftField05<T> = {
  readonly [K in keyof T]?: {
    value: T[K];
    dirty: boolean;
  };
};

type SensorDraft05 = DraftField05<SensorConfig05>;

function draftRefresh05(value: number): SensorDraft05 {
  return {
    refreshMs: {
      value,
      dirty: true,
    },
  };
}

// Exact shape: only refreshMs with {value, dirty: true}
{
  const draft = draftRefresh05(500);

  // Checked before deepEqual: it narrows draft to the expected literal shape
  assert.equal(draft.sensorName, undefined);
  assert.equal(draft.online, undefined);

  assert.deepEqual(draft, { refreshMs: { value: 500, dirty: true } });
  assert.deepEqual(Object.keys(draft), ["refreshMs"]);

  // Each call returns a new object
  assert.notEqual(draftRefresh05(500), draftRefresh05(500));
}

// Empty DraftField05 is allowed: every field is optional
{
  const empty: SensorDraft05 = {};
  assert.deepEqual(empty, {});
}

// A full draft keeps each field's own value type
{
  const full: SensorDraft05 = {
    refreshMs: { value: 1000, dirty: false },
    sensorName: { value: "thermo-1", dirty: true },
    online: { value: true, dirty: false },
  };
  assert.equal(full.sensorName?.value, "thermo-1");
  assert.equal(full.online?.value, true);
}

// Shallow readonly: nested dirty can change, top-level refreshMs cannot
{
  const draft = draftRefresh05(250);
  assert.ok(draft.refreshMs); // narrows away undefined

  draft.refreshMs.dirty = false;
  assert.equal(draft.refreshMs.dirty, false);
  assert.equal(draft.refreshMs.value, 250);

  // @ts-expect-error - refreshMs is readonly at the top level
  draft.refreshMs = { value: 1, dirty: true };
}

// Compile-time: refreshMs.value must be a number
const badDraft05: SensorDraft05 = {
  refreshMs: {
    // @ts-expect-error - refreshMs.value is number, a string is not allowed
    value: "500",
    dirty: true,
  },
};
void badDraft05;

// #endregion
