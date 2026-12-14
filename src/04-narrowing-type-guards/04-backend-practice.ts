import assert from "node:assert/strict";
import { isPromise } from "node:util/types";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 16. Валідація JSON із unknown
/*
 * Створи type Product з id: string, name: string, price: number.
 * Реалізуй isProduct(value: unknown): value is Product.
 * Напиши parseProduct(json: string): Product: використовуй JSON.parse,
 * зберігай результат як unknown, перевіряй через isProduct та кидай Error для невідповідних даних.
 *
 * Що перевірити:
 * Валідний JSON, неправильний price, відсутній id та невалідний синтаксис JSON.
 */

type Product = {
  id: string;
  name: string;
  price: number;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function isProduct(value: unknown): value is Product {
  if (!isObject(value)) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "price" in value &&
    typeof value.price === "number"
  );
}

function parseProduct(json: string): Product {
  const parsed: unknown = JSON.parse(json);

  if (!isProduct(parsed)) {
    throw new Error("Invalid product data");
  }

  return parsed;
}

const validJson = '{"id":"prod-1","name":"Mechanical Keyboard","price":99.99}';
const product = parseProduct(validJson);
assert.deepEqual(product, {
  id: "prod-1",
  name: "Mechanical Keyboard",
  price: 99.99,
});
assert.equal(isProduct(product), true);

assert.throws(
  () => parseProduct('{"id":"prod-1","name":"Keyboard","price":"99.99"}'),
  Error,
);

assert.throws(() => parseProduct('{"name":"Keyboard","price":99.99}'), Error);

assert.throws(() => parseProduct('"just a string"'), Error);

// #endregion

// #region 17. Assertion Function
/*
 * Створи type Customer з id: string, email: string.
 * Реалізуй assertCustomer(value: unknown): asserts value is Customer.
 * При неправильних полях кидай Error.
 * Напиши processCustomer(value: unknown): string, яка спочатку викликає assertCustomer, а потім повертає email.
 *
 * Що перевірити:
 * Валідний об'єкт, null, порожній email і неправильний id. Перевір через assert.throws.
 */

type Customer = {
  id: string;
  email: string;
};

function assertCustomer(value: unknown): asserts value is Customer {
  if (
    !isObject(value) ||
    typeof value.id !== "string" ||
    !value.id.trim() ||
    typeof value.email !== "string" ||
    !value.email.trim()
  ) {
    throw new Error("Invalid customer");
  }
}

function processCustomer(value: unknown): string {
  assertCustomer(value);

  return value.email;
}

assert.equal(
  processCustomer({ id: "1", email: "test@test.com" }),
  "test@test.com",
);
assert.throws(() => processCustomer(null), Error);
assert.throws(() => processCustomer({ id: 1, email: "test@test.com" }), Error);
assert.throws(
  () => processCustomer({ id: "1", email: "" }),
  /Invalid customer/,
);

// #endregion

// #region 18. Webhook Payload Validator
/*
 * Створи type StationUpdatedEvent з event: 'station.updated', stationId: string, name: string;
 * StationDeletedEvent з event: 'station.deleted', stationId: string.
 * Об'єднай у StationWebhookEvent.
 * Напиши isStationWebhookEvent(value: unknown): value is StationWebhookEvent із перевіркою обох варіантів.
 *
 * Що перевірити:
 * Дві валідні події, невідомий event, відсутній stationId, неправильний тип name, null.
 */

type StationUpdatedEvent = {
  event: "station.updated";
  stationId: string;
  name: string;
};

type StationDeletedEvent = {
  event: "station.deleted";
  stationId: string;
};

type StationWebhookEvent = StationUpdatedEvent | StationDeletedEvent;

function isStationWebhookEvent(value: unknown): value is StationWebhookEvent {
  if (!isObject(value)) {
    return false;
  }

  const isStationUpdatedEvent =
    "event" in value &&
    value.event === "station.updated" &&
    "stationId" in value &&
    typeof value.stationId === "string" &&
    "name" in value &&
    typeof value.name === "string";

  const isStationDeletedEvent =
    "event" in value &&
    value.event === "station.deleted" &&
    "stationId" in value &&
    typeof value.stationId === "string";

  return isStationUpdatedEvent || isStationDeletedEvent;
}

assert.equal(
  isStationWebhookEvent({
    event: "station.updated",
    stationId: "1",
    name: "Name_1",
  }),
  true,
);

assert.equal(
  isStationWebhookEvent({
    event: "station.deleted",
    stationId: "1",
  }),
  true,
);

assert.equal(
  isStationWebhookEvent({
    event: "station.created",
    stationId: "1",
  }),
  false,
);

assert.equal(
  isStationWebhookEvent({
    event: "station.updated",
    name: 12,
  }),
  false,
);

assert.equal(isStationWebhookEvent(null), false);

// #endregion

// #region 19. Обробка unknown у catch
/*
 * Створи async requestData(shouldFail: boolean): Promise<string>, яка при shouldFail=true кидає Error, інакше повертає 'OK'.
 * Створи async safeRequest(shouldFail: boolean): Promise<string>, яка перехоплює error: unknown.
 * Для Error повертай message, для невідомої помилки — 'Unknown error'.
 *
 * Що перевірити:
 * Перевір успіх, Error та додатковий сценарій із throw 'custom error', якщо реалізуєш окрему тестову функцію.
 */

async function requestData(shouldFail: boolean): Promise<string> {
  if (shouldFail) {
    throw new Error("Some message");
  }

  return "OK";
}

async function safeRequest(shouldFail: boolean): Promise<string> {
  try {
    return await requestData(shouldFail);
  } catch (error: unknown) {
    if (error instanceof Error) {
      return error.message;
    }
    return "Unknown error";
  }
}

// Допоміжна тестова функція, яка кидає не-Error значення
async function requestWithCustomError(): Promise<string> {
  throw "custom error";
}

async function safeRequestCustomError(): Promise<string> {
  try {
    return await requestWithCustomError();
  } catch (error: unknown) {
    if (error instanceof Error) {
      return error.message;
    }

    return "Unknown error";
  }
}

// 1. Успішний запит
assert.equal(await safeRequest(false), "OK");

// 2. Помилка екземпляра Error
assert.equal(await safeRequest(true), "Some message");

// 3. Невідома помилка (throw 'custom error')
assert.equal(await safeRequestCustomError(), "Unknown error");

// #endregion

// #region 20. Мініпроєкт — Event Processor
/*
 * Створи три події:
 * UserCreatedEvent (type: 'user.created', userId, email),
 * OrderPaidEvent (type: 'order.paid', orderId, amount)
 * ProductUpdatedEvent (type: 'product.updated', productId, price).
 * Створи type AppEvent як Union.
 * Реалізуй isAppEvent(value: unknown): value is AppEvent, яка перевіряє всі обов'язкові поля.
 * Створи class EventProcessor із async process(payload: unknown): Promise<EventResult>,
 * де EventResult — Discriminated Union зі статусами 'processed' і 'rejected'.
 * Для валідних подій поверни type та ідентифікатор сутності, для невалідних — reason. Використай exhaustive switch.
 *
 * Що перевірити:
 * Три успішні події; null; невідомий type; відсутній ID; amount=0, NaN, Infinity; price=-1. Усі результати через assert та await.
 */

type UserCreatedEvent = {
  type: "user.created";
  userId: string;
  email: string;
};

type OrderPaidEvent = {
  type: "order.paid";
  orderId: string;
  amount: number;
};

type ProductUpdatedEvent = {
  type: "product.updated";
  productId: string;
  price: number;
};

type AppEvent = UserCreatedEvent | OrderPaidEvent | ProductUpdatedEvent;

type ProcessedResult = {
  status: "processed";
  eventType: AppEvent["type"];
  id: string;
};

type RejectedResult = {
  status: "rejected";
  reason: string;
};

type EventResult = ProcessedResult | RejectedResult;

function isAppEvent(value: unknown): value is AppEvent {
  const isValidObject = isObject(value);
  if (!isValidObject) {
    return false;
  }

  const isUserCreatedEvent =
    "type" in value &&
    "userId" in value &&
    "email" in value &&
    value.type === "user.created" &&
    typeof value.userId === "string" &&
    typeof value.email === "string";

  const isOrderPaidEvent =
    "type" in value &&
    "orderId" in value &&
    "amount" in value &&
    value.type === "order.paid" &&
    typeof value.orderId === "string" &&
    typeof value.amount === "number" &&
    value.amount > 0 &&
    Number.isFinite(value.amount);

  const isProductUpdatedEvent =
    "type" in value &&
    "productId" in value &&
    "price" in value &&
    value.type === "product.updated" &&
    typeof value.productId === "string" &&
    typeof value.price === "number" &&
    value.price > 0 &&
    Number.isFinite(value.price);

  return isUserCreatedEvent || isOrderPaidEvent || isProductUpdatedEvent;
}

function exhaustiveCheck(value: never, message = "Unexpected value"): never {
  throw new Error(`${message}: ${JSON.stringify(value)}`);
}

class EventProcessor {
  async process(payload: unknown): Promise<EventResult> {
    if (!isAppEvent(payload)) {
      return {
        status: "rejected",
        reason: "App event is not valid",
      };
    }

    switch (payload.type) {
      case "user.created": {
        return {
          status: "processed",
          eventType: payload.type,
          id: payload.userId,
        };
      }
      case "order.paid": {
        return {
          status: "processed",
          eventType: payload.type,
          id: payload.orderId,
        };
      }
      case "product.updated": {
        return {
          status: "processed",
          eventType: payload.type,
          id: payload.productId,
        };
      }
      default: {
        return exhaustiveCheck(payload);
      }
    }
  }
}

const eventProcessor = new EventProcessor();

// 1. Три успішні події
assert.deepEqual(
  await eventProcessor.process({
    type: "user.created",
    userId: "1",
    email: "test@test.com",
  }),
  {
    status: "processed",
    eventType: "user.created",
    id: "1",
  },
);

assert.deepEqual(
  await eventProcessor.process({
    type: "order.paid",
    orderId: "2",
    amount: 100,
  }),
  {
    status: "processed",
    eventType: "order.paid",
    id: "2",
  },
);

assert.deepEqual(
  await eventProcessor.process({
    type: "product.updated",
    productId: "3",
    price: 50,
  }),
  {
    status: "processed",
    eventType: "product.updated",
    id: "3",
  },
);

// 2. null
assert.deepEqual(await eventProcessor.process(null), {
  status: "rejected",
  reason: "App event is not valid",
});

// 3. Невідомий type
assert.deepEqual(
  await eventProcessor.process({
    type: "fake.type",
  }),
  {
    status: "rejected",
    reason: "App event is not valid",
  },
);

// 4. Відсутній ID
assert.deepEqual(
  await eventProcessor.process({
    type: "user.created",
    email: "test@test.com",
  }),
  {
    status: "rejected",
    reason: "App event is not valid",
  },
);

// 5. amount = 0, NaN, Infinity
for (const invalidAmount of [0, NaN, Infinity]) {
  assert.deepEqual(
    await eventProcessor.process({
      type: "order.paid",
      orderId: "2",
      amount: invalidAmount,
    }),
    {
      status: "rejected",
      reason: "App event is not valid",
    },
  );
}

// 6. price = -1
assert.deepEqual(
  await eventProcessor.process({
    type: "product.updated",
    productId: "3",
    price: -1,
  }),
  {
    status: "rejected",
    reason: "App event is not valid",
  },
);

// #endregion
