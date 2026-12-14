import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 36. Generic Type Guard — isArrayOf<T>()
/*
 * Створи універсальну функцію isArrayOf<T>(value: unknown, guard: (item: unknown) => item is T): value is T[].
 * Вона перевіряє, чи value є масивом і чи кожен його елемент задовольняє переданий guard.
 * Використай isProduct() з №29 та isNonEmptyString() з №26.
 *
 * Що перевірити:
 * Масив Product[], масив рядків, масив із некоректним елементом, [], null. Не використовуй as чи any.
 */

type Product = {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
};

function isNonEmptyString(value: unknown): value is string {
  if (typeof value === "string" && value.trim() !== "") {
    return true;
  }

  return false;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function isProduct(value: unknown): value is Product {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price > 0 &&
    typeof value.isAvailable === "boolean"
  );
}

function isArrayOf<T>(
  value: unknown,
  guard: (item: unknown) => item is T,
): value is T[] {
  return Array.isArray(value) && value.every((item) => guard(item));
}

assert.equal(
  isArrayOf<Product>(
    [
      {
        id: "1",
        name: "name",
        price: 12,
        isAvailable: true,
      },
    ],
    isProduct,
  ),
  true,
);

assert.equal(isArrayOf<string>(["Hello", "world"], isNonEmptyString), true);

assert.equal(
  isArrayOf<Product>(
    [
      {
        id: 1,
        name: "name",
        price: "12",
        isAvailable: true,
      },
    ],
    isProduct,
  ),
  false,
);
assert.equal(isArrayOf<Product>([], isProduct), true);
assert.equal(isArrayOf<Product>(null, isProduct), false);

// #endregion

// #region 37. Generic API Response Validator
/*
 * Створи type ApiSuccess<T> = {success:true; data:T}, type ApiFailure = {success:false; error:string} і type ApiResponse<T> як Union.
 * Реалізуй isApiResponse<T>(value: unknown, dataGuard: (value: unknown) => value is T): value is ApiResponse<T>.
 * Для успішної відповіді перевіряй data через dataGuard, для помилки — string error.
 *
 * Що перевірити:
 * ApiResponse<Product>; ApiResponse<Product[]> з isArrayOf; валідна помилка; success=true із неправильним data; success=false без error; null.
 */

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiFailure = {
  success: false;
  error: string;
};

type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

function isApiResponse<T>(
  value: unknown,
  dataGuard: (value: unknown) => value is T,
): value is ApiResponse<T> {
  if (!isObject(value) || typeof value.success !== "boolean") {
    return false;
  }

  const isApiSuccess =
    typeof value.success === "boolean" &&
    value.success === true &&
    "data" in value &&
    dataGuard(value.data);

  if (value.success === true) {
    return "data" in value && dataGuard(value.data);
  }

  return typeof value.error === "string";
}

const sampleProduct: Product = {
  id: "1",
  name: "Name_1",
  price: 12,
  isAvailable: true,
};

// 1. ApiResponse<Product>
assert.equal(
  isApiResponse({ success: true, data: sampleProduct }, isProduct),
  true,
);

// 2. ApiResponse<Product[]> з isArrayOf
assert.equal(
  isApiResponse(
    { success: true, data: [sampleProduct] },
    (value): value is Product[] => isArrayOf(value, isProduct),
  ),
  true,
);

// 3. Валідна помилка
assert.equal(
  isApiResponse({ success: false, error: "Not found" }, isProduct),
  true,
);

// 4. success=true із неправильним data
assert.equal(
  isApiResponse(
    {
      success: true,
      data: { id: "1", name: "", price: -1, isAvailable: true },
    },
    isProduct,
  ),
  false,
);

// 5. success=false без error
assert.equal(isApiResponse({ success: false }, isProduct), false);

// 6. null
assert.equal(isApiResponse(null, isProduct), false);

// #endregion

// #region 38. Async Error Handling з Dependency Injection
/*
 * Створи type DataFetcher = () => Promise<string>.
 * Напиши async safeFetch(fetcher: DataFetcher): Promise<string>.
 * Викликай fetcher() у try/catch, де error має тип unknown.
 * Якщо помилка є Error — поверни її message; інакше — 'Unknown error'.
 * Це дозволить протестувати різні сценарії без дублювання функцій.
 *
 * Що перевірити:
 * Fetcher, що повертає 'OK'; кидає new Error('Network error');
 * кидає 'custom error'; кидає null. Усі тести через await та assert.equal().
 */

type DataFetcher = () => Promise<string>;

async function safeFetch(fetcher: DataFetcher): Promise<string> {
  try {
    return await fetcher();
  } catch (error: unknown) {
    if (error instanceof Error) {
      return error.message;
    }
    return "Unknown error";
  }
}

// 1. Fetcher, що повертає 'OK'
assert.equal(await safeFetch(async () => "OK"), "OK");

// 2. Fetcher, що кидає new Error('Network error')
assert.equal(
  await safeFetch(async () => {
    throw new Error("Network error");
  }),
  "Network error",
);

// 3. Fetcher, що кидає 'custom error'
assert.equal(
  await safeFetch(async () => {
    throw "custom error";
  }),
  "Unknown error",
);

// 4. Fetcher, що кидає null
assert.equal(
  await safeFetch(async () => {
    throw null;
  }),
  "Unknown error",
);

// #endregion

// #region 39. Station Webhook Processor
/*
 * Створи StationCreatedEvent з event: 'station.created', stationId: string, name: string;
 * StationUpdatedEvent з event: 'station.updated', stationId: string, name: string;
 * StationDeletedEvent з event: 'station.deleted', stationId: string.
 * Об'єднай у StationEvent.
 * Напиши isStationEvent(value: unknown): value is StationEvent та async processStationEvent(payload: unknown): Promise<string>.
 * Невалідний payload повинен викликати Error.
 * Валідний повинен повернути рядок із типом події та stationId.
 *
 * Що перевірити:
 * Усі три валідні події; невідомий event; порожній stationId; неправильний name; null.
 * Використовуй assert.equal та assert.rejects.
 */

type StationCreatedEvent = {
  event: "station.created";
  stationId: string;
  name: string;
};

type StationUpdatedEvent = {
  event: "station.updated";
  stationId: string;
  name: string;
};

type StationDeletedEvent = {
  event: "station.deleted";
  stationId: string;
};

type StationEvent =
  | StationCreatedEvent
  | StationUpdatedEvent
  | StationDeletedEvent;

function isStationEvent(value: unknown): value is StationEvent {
  if (!isObject(value)) return false;

  const isStationCreatedEvent =
    typeof value.event === "string" &&
    value.event === "station.created" &&
    typeof value.stationId === "string" &&
    value.stationId.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0;

  const isStationUpdatedEvent =
    typeof value.event === "string" &&
    value.event === "station.updated" &&
    typeof value.stationId === "string" &&
    value.stationId.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0;

  const isStationDeletedEvent =
    typeof value.event === "string" &&
    value.event === "station.deleted" &&
    typeof value.stationId === "string" &&
    value.stationId.trim().length > 0;

  return (
    isStationCreatedEvent || isStationUpdatedEvent || isStationDeletedEvent
  );
}

async function processStationEvent(payload: unknown): Promise<string> {
  if (!isStationEvent(payload)) {
    throw new Error("Incorrect payload");
  }

  return `${payload.event}:${payload.stationId}`;
}

// 1. Усі три валідні події
assert.equal(
  await processStationEvent({
    event: "station.created",
    stationId: "st-1",
    name: "Central Station",
  }),
  "station.created:st-1",
);

assert.equal(
  await processStationEvent({
    event: "station.updated",
    stationId: "st-2",
    name: "North Station",
  }),
  "station.updated:st-2",
);

assert.equal(
  await processStationEvent({
    event: "station.deleted",
    stationId: "st-3",
  }),
  "station.deleted:st-3",
);

// 2. Невідомий event
await assert.rejects(
  () =>
    processStationEvent({
      event: "station.unknown",
      stationId: "st-1",
      name: "Central Station",
    }),
  Error,
);

// 3. Порожній stationId
await assert.rejects(
  () =>
    processStationEvent({
      event: "station.created",
      stationId: "   ",
      name: "Central Station",
    }),
  Error,
);

// 4. Неправильний name (порожній або не рядок)
await assert.rejects(
  () =>
    processStationEvent({
      event: "station.updated",
      stationId: "st-2",
      name: "",
    }),
  Error,
);

await assert.rejects(
  () =>
    processStationEvent({
      event: "station.updated",
      stationId: "st-2",
      name: 123,
    }),
  Error,
);

// 5. null
await assert.rejects(() => processStationEvent(null), Error);

// #endregion

// #region 40. Мініпроєкт — Typed Message Consumer
/*
 * Створи три типи повідомлень: EmailMessage із type: 'email.send', messageId, recipient, subject;
 * OrderMessage із type: 'order.created', messageId, orderId, total;
 * FileMessage із type: 'file.uploaded', messageId, fileName, size.
 * Об'єднай у AppMessage.
 * Реалізуй isAppMessage(value: unknown): value is AppMessage.
 * Створи type ProcessingResult як Discriminated Union: status: 'processed' із messageId, messageType або status: 'rejected' із reason.
 * Реалізуй class MessageConsumer з async consume(payload: unknown): Promise<ProcessingResult>.
 * Використовуй switch та assertNever.
 *
 * Що перевірити:
 * Три валідні повідомлення; null; невідомий type; відсутній messageId; порожній recipient; total=0, NaN, Infinity; size=-1.
 * Для size=0 дозволяй порожній файл. Усі тести через assert.deepEqual та await.
 */

type EmailMessage = {
  type: "email.send";
  messageId: string;
  recipient: string;
  subject: string;
};

type OrderMessage = {
  type: "order.created";
  messageId: string;
  orderId: string;
  total: number;
};

type FileMessage = {
  type: "file.uploaded";
  messageId: string;
  fileName: string;
  size: number;
};

type AppMessage = EmailMessage | OrderMessage | FileMessage;

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isAppMessage(value: unknown): value is AppMessage {
  if (!isObject(value)) return false;

  const isEmailMessage =
    value.type === "email.send" &&
    isNonEmptyString(value.messageId) &&
    isNonEmptyString(value.recipient) &&
    typeof value.subject === "string";

  const isOrderMessage =
    value.type === "order.created" &&
    isNonEmptyString(value.messageId) &&
    isNonEmptyString(value.orderId) &&
    isPositiveFiniteNumber(value.total);

  const isFileMessage =
    value.type === "file.uploaded" &&
    isNonEmptyString(value.messageId) &&
    isNonEmptyString(value.fileName) &&
    isNonNegativeFiniteNumber(value.size);

  return isEmailMessage || isOrderMessage || isFileMessage;
}

type ProcessedResult = {
  status: "processed";
  messageId: string;
  messageType: string;
};

type RejectedResult = {
  status: "rejected";
  reason: string;
};

type ProcessingResult = ProcessedResult | RejectedResult;

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${value}`);
}

class MessageConsumer {
  async consume(payload: unknown): Promise<ProcessingResult> {
    if (!isAppMessage(payload)) {
      return {
        status: "rejected",
        reason: "App message is not valid",
      };
    }

    switch (payload.type) {
      case "email.send": {
        return {
          status: "processed",
          messageId: payload.messageId,
          messageType: payload.type,
        };
      }
      case "order.created": {
        return {
          status: "processed",
          messageId: payload.messageId,
          messageType: payload.type,
        };
      }
      case "file.uploaded": {
        return {
          status: "processed",
          messageId: payload.messageId,
          messageType: payload.type,
        };
      }
      default: {
        return assertNever(payload);
      }
    }
  }
}

const messageConsumer = new MessageConsumer();

// 1. Три валідні повідомлення (включно з порожнім файлом size = 0)
assert.deepEqual(
  await messageConsumer.consume({
    type: "email.send",
    messageId: "msg-1",
    recipient: "test@test.com",
    subject: "Welcome",
  }),
  {
    status: "processed",
    messageId: "msg-1",
    messageType: "email.send",
  },
);

assert.deepEqual(
  await messageConsumer.consume({
    type: "order.created",
    messageId: "msg-2",
    orderId: "ord-10",
    total: 250,
  }),
  {
    status: "processed",
    messageId: "msg-2",
    messageType: "order.created",
  },
);

assert.deepEqual(
  await messageConsumer.consume({
    type: "file.uploaded",
    messageId: "msg-3",
    fileName: "empty.txt",
    size: 0,
  }),
  {
    status: "processed",
    messageId: "msg-3",
    messageType: "file.uploaded",
  },
);

// 2. null
assert.deepEqual(await messageConsumer.consume(null), {
  status: "rejected",
  reason: "App message is not valid",
});

// 3. Невідомий type
assert.deepEqual(
  await messageConsumer.consume({
    type: "unknown.event",
    messageId: "msg-4",
  }),
  {
    status: "rejected",
    reason: "App message is not valid",
  },
);

// 4. Відсутній messageId
assert.deepEqual(
  await messageConsumer.consume({
    type: "email.send",
    recipient: "test@test.com",
    subject: "Welcome",
  }),
  {
    status: "rejected",
    reason: "App message is not valid",
  },
);

// 5. Порожній recipient
assert.deepEqual(
  await messageConsumer.consume({
    type: "email.send",
    messageId: "msg-5",
    recipient: "",
    subject: "Welcome",
  }),
  {
    status: "rejected",
    reason: "App message is not valid",
  },
);

// 6. total = 0, NaN, Infinity
for (const invalidTotal of [0, NaN, Infinity]) {
  assert.deepEqual(
    await messageConsumer.consume({
      type: "order.created",
      messageId: "msg-6",
      orderId: "ord-11",
      total: invalidTotal,
    }),
    {
      status: "rejected",
      reason: "App message is not valid",
    },
  );
}

// 7. size = -1
assert.deepEqual(
  await messageConsumer.consume({
    type: "file.uploaded",
    messageId: "msg-7",
    fileName: "report.pdf",
    size: -1,
  }),
  {
    status: "rejected",
    reason: "App message is not valid",
  },
);

// #endregion
