import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 11 — Generic Types та Interfaces

// #region 51. Outcome — узагальнена обробка результату
/*
 * foldOutcome51<TData, TError, TResult>(outcome: Outcome51<TData, TError>, onSuccess: (data:TData)=>TResult, onFailure:(error:TError)=>TResult): TResult
 *
 * Створи Outcome51<TData,TError=string> як Union із ok:true/value та ok:false/error.
 * Створи ShipmentReceipt51 (trackingId, deliveredAt) і ShipmentError51 (code, reason).
 * Викликай тільки callback відповідної гілки.
 *
 * Що перевірити:
 * Успіх, помилка-рядок, помилка-об'єкт, різні TResult.
 * Лічильниками доведи, що невикористаний callback не запускається.
 */

type OutcomeSuccess<TData> = {
  ok: true;
  value: TData;
};

type OutcomeFailure<TError> = {
  ok: false;
  error: TError;
};

type Outcome51<TData, TError = string> =
  | OutcomeSuccess<TData>
  | OutcomeFailure<TError>;

type ShipmentReceipt51 = {
  trackingId: string;
  deliveredAt: Date;
};

type ShipmentError51 = {
  code: number;
  reason: string;
};

function foldOutcome51<TData, TError, TResult>(
  outcome: Outcome51<TData, TError>,
  onSuccess: (data: TData) => TResult,
  onFailure: (error: TError) => TResult,
): TResult {
  if (!outcome.ok) {
    return onFailure(outcome.error);
  }

  return onSuccess(outcome.value);
}

const deliveredAt = new Date("2026-11-26T10:00:00.000Z");

const shipmentReceipt: ShipmentReceipt51 = {
  trackingId: "123",
  deliveredAt,
};

// 1. Успіх
const outcomeSuccess: Outcome51<ShipmentReceipt51> = {
  ok: true,
  value: shipmentReceipt,
};
assert.deepEqual(
  foldOutcome51(
    outcomeSuccess,
    (data) => data,
    (error) => error,
  ),
  shipmentReceipt,
);

// 2. помилка-рядок
assert.equal(
  foldOutcome51<ShipmentReceipt51, string, string>(
    {
      ok: false,
      error: "error str",
    },
    (data) => data.trackingId,
    (error) => error,
  ),
  "error str",
);

// 3. помилка-об'єкт
const shipmentError: ShipmentError51 = {
  code: 404,
  reason: "Not found",
};

const outcomeFailure: Outcome51<ShipmentReceipt51, ShipmentError51> = {
  ok: false,
  error: shipmentError,
};

assert.deepEqual(
  foldOutcome51(
    outcomeFailure,
    (data) => data,
    (error) => error,
  ),
  shipmentError,
);

// 4. Перевірка різних TResult
const summary = foldOutcome51<ShipmentReceipt51, ShipmentError51, string>(
  outcomeSuccess,
  (data) => `Delivered: ${data.trackingId}`,
  (error) => `Failed (${error.code}): ${error.reason}`,
);
assert.strictEqual(summary, "Delivered: 123");

// #endregion

// #region 52. KeyedCollection — Generic Interface
/*
 * interface KeyedCollection52<TKey, TItem> { put(...); read(...); remove(...); values(...); }
 *
 * Реалізуй MemoryCollection52<TKey,TItem> через Map.
 * Методи put(key,item):void, read(key):TItem|undefined, remove(key):boolean, values():TItem[].
 * Створи WarehousePackage52 (barcode, weightKg, destination).
 *
 * Що перевірити:
 * Колекції string→WarehousePackage52 і number→string;
 * запис, читання, видалення, перезапис, відсутній ключ, незалежність двох колекцій.
 */

interface KeyedCollection52<TKey, TItem> {
  put(key: TKey, item: TItem): void;
  read(key: TKey): TItem | undefined;
  remove(key: TKey): boolean;
  values(): TItem[];
}

class MemoryCollection52<TKey, TItem> implements KeyedCollection52<
  TKey,
  TItem
> {
  private storage: Map<TKey, TItem> = new Map();

  read(key: TKey): TItem | undefined {
    return this.storage.get(key) ?? undefined;
  }

  values(): TItem[] {
    return Array.from(this.storage.values());
  }

  remove(key: TKey): boolean {
    if (!this.storage.has(key)) {
      return false;
    }

    this.storage.delete(key);

    return true;
  }

  put(key: TKey, item: TItem): void {
    this.storage.set(key, item);
  }
}

type WarehousePackage52 = {
  barcode: string;
  weightKg: number;
  destination: string;
};

const pkg1: WarehousePackage52 = {
  barcode: "PKG-1001",
  weightKg: 12.5,
  destination: "Kyiv",
};

const pkg2: WarehousePackage52 = {
  barcode: "PKG-1002",
  weightKg: 4.2,
  destination: "Lviv",
};

// 1. Колекція string -> WarehousePackage52:
// запис, читання, видалення, перезапис, відсутній ключ, незалежність двох колекцій.
const packageStore = new MemoryCollection52<string, WarehousePackage52>();

packageStore.put("PKG-1001", pkg1);
assert.deepEqual(packageStore.read("PKG-1001"), pkg1);
assert.equal(packageStore.read("PKG-1002"), undefined);
assert.deepEqual(packageStore.values(), [pkg1]);

packageStore.put("PKG-1001", pkg2);
assert.deepEqual(packageStore.read("PKG-1001"), pkg2);

packageStore.remove("PKG-1001");
assert.deepEqual(packageStore.values(), []);

// 2. number→string:
// запис, читання, видалення, перезапис, відсутній ключ, незалежність двох колекцій.
const labelsByCode = new MemoryCollection52<number, string>();

labelsByCode.put(10, "Fragile");
labelsByCode.put(20, "Perishable");
labelsByCode.put(10, "Priority"); // перезапис

assert.equal(labelsByCode.read(10), "Priority");
labelsByCode.remove(10);

assert.deepEqual(labelsByCode.values(), ["Perishable"]);

// #endregion

// #region 53. Transformer — композиція інтерфейсів
/*
 * chainTransformers53<TInput, TMiddle, TOutput>(first: Transformer53<TInput, TMiddle>, second: Transformer53<TMiddle, TOutput>): Transformer53<TInput, TOutput>
 *
 * Створи interface Transformer53<TInput,TOutput> з transform(input):TOutput.
 * SensorRaw53 має sensorCode/valueCelsius, SensorDto53 — id/fahrenheit.
 * Поєднай Raw→Dto та Dto→string.
 *
 * Що перевірити:
 * Обидва трансформери, результат композиції, перетворення температури,
 *   неправильна комбінація типів через @ts-expect-error.
 */

interface Transformer53<TInput, TOutput> {
  transform(input: TInput): TOutput;
}

function chainTransformers53<TInput, TMiddle, TOutput>(
  first: Transformer53<TInput, TMiddle>,
  second: Transformer53<TMiddle, TOutput>,
): Transformer53<TInput, TOutput> {
  return {
    transform: (data: TInput) => {
      return second.transform(first.transform(data));
    },
  };
}

type SensorRaw53 = {
  sensorCode: number;
  valueCelsius: number;
};

type SensorDto53 = {
  id: string;
  fahrenheit: number;
};

const rawToDtoTransformer: Transformer53<SensorRaw53, SensorDto53> = {
  transform: (raw: SensorRaw53) => {
    const fahrenheit = (raw.valueCelsius * 9) / 5 + 32;
    return {
      id: `sensor-${raw.sensorCode}`,
      fahrenheit,
    };
  },
};

const dtoToStringTransformer: Transformer53<SensorDto53, string> = {
  transform: (dto) => {
    return `[${dto.id}] Temp: ${dto.fahrenheit}`;
  },
};

const rawToStringTransformer = chainTransformers53(
  rawToDtoTransformer,
  dtoToStringTransformer,
);

const sampleRaw: SensorRaw53 = {
  sensorCode: 101,
  valueCelsius: 20,
};

const sampleDto: SensorDto53 = {
  id: "sensor-202",
  fahrenheit: 77,
};

// 1. Перший трансформер окремо (перевірка перетворення температури)
assert.deepEqual(rawToDtoTransformer.transform(sampleRaw), {
  id: "sensor-101",
  fahrenheit: 68,
});

// 2. Другий трансформер окремо
assert.strictEqual(
  dtoToStringTransformer.transform(sampleDto),
  "[sensor-202] Temp: 77",
);

// 3. Результат композиції
assert.strictEqual(
  rawToStringTransformer.transform(sampleRaw),
  "[sensor-101] Temp: 68",
);

// #endregion

// #region 54. ValidatedValue — Generics + Type Guards
/*
 * createValidatedValue54<T>(payload: unknown, guard: (value:unknown)=>value is T): ValidatedValue54<T>
 *
 * Створи ValidatedValue54<T> із data:T і validatedAt:Date.
 * При невалідних даних кидай Error.
 * DiscountOffer54: code:string, discountPercent:number (0–100), enabled:boolean.
 *
 * Що перевірити:
 * Валідне значення, 0, 100, 101, NaN, неправильний enabled, null, validatedAt instanceof Date.
 */

type ValidatedValue54<T> = {
  data: T;
  validatedAt: Date;
};

function createValidatedValue54<T>(
  payload: unknown,
  guard: (value: unknown) => value is T,
): ValidatedValue54<T> {
  if (!guard(payload)) {
    throw new Error("Incorrect payload");
  }

  return {
    data: payload,
    validatedAt: new Date(),
  };
}

type DiscountOffer54 = {
  code: string;
  discountPercent: number;
  enabled: boolean;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function isDiscount(value: unknown): value is DiscountOffer54 {
  return (
    isObject(value) &&
    typeof value.code === "string" &&
    typeof value.discountPercent === "number" &&
    typeof value.enabled === "boolean" &&
    value.discountPercent >= 0 &&
    value.discountPercent <= 100 &&
    Number.isFinite(value.discountPercent)
  );
}

const discount54: DiscountOffer54 = {
  code: "BLACK_FRIDAY",
  discountPercent: 54,
  enabled: true,
};

// 1. Валідне значення та перевірка validatedAt instanceof Date
const validResult = createValidatedValue54(discount54, isDiscount);
assert.deepStrictEqual(validResult.data, discount54);
assert.strictEqual(validResult.validatedAt instanceof Date, true);
assert.strictEqual(Number.isNaN(validResult.validatedAt.getTime()), false);

// 2. Значення 0
const zeroDiscount: DiscountOffer54 = {
  code: "ZERO",
  discountPercent: 0,
  enabled: true,
};
const zeroResult = createValidatedValue54(zeroDiscount, isDiscount);
assert.deepStrictEqual(zeroResult.data, zeroDiscount);
assert.strictEqual(zeroResult.validatedAt instanceof Date, true);

// 3. Значення 100
const fullDiscount: DiscountOffer54 = {
  code: "FREE100",
  discountPercent: 100,
  enabled: false,
};
const fullResult = createValidatedValue54(fullDiscount, isDiscount);
assert.deepStrictEqual(fullResult.data, fullDiscount);
assert.strictEqual(fullResult.validatedAt instanceof Date, true);

// 4. Значення 101
assert.throws(
  () =>
    createValidatedValue54(
      {
        code: "TOO_HIGH",
        discountPercent: 101,
        enabled: true,
      },
      isDiscount,
    ),
  Error,
);

// 5. NaN
assert.throws(
  () =>
    createValidatedValue54(
      {
        code: "NAN_DISCOUNT",
        discountPercent: NaN,
        enabled: true,
      },
      isDiscount,
    ),
  Error,
);

// 6. Неправильний enabled
assert.throws(
  () =>
    createValidatedValue54(
      {
        code: "BAD_ENABLED",
        discountPercent: 20,
        enabled: "true",
      },
      isDiscount,
    ),
  Error,
);

// 7. null
assert.throws(() => createValidatedValue54(null, isDiscount), Error);

// #endregion

// #region 55. CursorPage — Default Generic
/*
 * createCursorPage55<TItem, TCursor = string>(items: readonly TItem[], nextCursor: TCursor | null): CursorPage55<TItem, TCursor>
 *
 * CursorPage55 містить items:TItem[], nextCursor:TCursor|null, hasMore:boolean.
 * hasMore=true лише за ненульового cursor.
 * Повертай копію масиву.
 * AuditRecord55 має id, action, timestamp.
 *
 * Що перевірити:
 * Cursor string, cursor number, null, порожня сторінка, нове посилання масиву
 *   і незмінність оригіналу.
 */

type CursorPage55<TItem, TCursor = string> = {
  items: TItem[];
  nextCursor: TCursor | null;
  hasMore: boolean;
};

function createCursorPage55<TItem, TCursor = string>(
  items: readonly TItem[],
  nextCursor: TCursor | null,
): CursorPage55<TItem, TCursor> {
  return {
    items: [...items],
    nextCursor,
    hasMore: nextCursor !== null ? true : false,
  };
}

type AuditRecord55 = {
  id: string;
  action: string;
  timestamp: string;
};

const timestamp = new Date().toISOString();

const auditRecords: AuditRecord55[] = [
  { id: "1", action: "Action_1", timestamp },
  { id: "2", action: "Action_2", timestamp },
  { id: "3", action: "Action_3", timestamp },
];

// 1. Cursor string
const cursorPageString = createCursorPage55<AuditRecord55>(
  auditRecords,
  "32544667687",
);

assert.deepStrictEqual(cursorPageString, {
  items: auditRecords,
  nextCursor: "32544667687",
  hasMore: true,
});

// 2. Cursor number
const cursorPageNumber = createCursorPage55<AuditRecord55, number>(
  auditRecords,
  32544667,
);

assert.deepStrictEqual(cursorPageNumber, {
  items: auditRecords,
  nextCursor: 32544667,
  hasMore: true,
});

// 3. null
const cursorPageNull = createCursorPage55<AuditRecord55, null>(
  auditRecords,
  null,
);

assert.deepStrictEqual(cursorPageNull, {
  items: auditRecords,
  nextCursor: null,
  hasMore: false,
});

// 4. порожня сторінка
const emptyPage = createCursorPage55<AuditRecord55, null>([], null);

assert.deepStrictEqual(emptyPage, {
  items: [],
  nextCursor: null,
  hasMore: false,
});

// #endregion
