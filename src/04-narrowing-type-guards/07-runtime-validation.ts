import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 3 — Runtime Validation

// #region 31. Assertion Function — assertUser()
/*
 * Створи type User із readonly id: string, email: string, isActive: boolean.
 * Реалізуй assertUser(value: unknown): asserts value is User.
 * Неправильна структура повинна викликати Error.
 * Забороняй порожні id та email.
 * Напиши getUserEmail(value: unknown): string, яка спочатку викликає assertUser(), а потім повертає email.
 *
 * Що перевірити:
 * Валідний об'єкт; null; id=123; email=''; відсутній isActive; isActive='true'.
 * Використай assert.equal та assert.throws. Не використовуй as.
 */

type User = {
  readonly id: string;
  email: string;
  isActive: boolean;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function assertUser(value: unknown): asserts value is User {
  if (
    !isObject(value) ||
    typeof value.id !== "string" ||
    !value.id.trim() ||
    typeof value.email !== "string" ||
    !value.email.trim() ||
    typeof value.isActive !== "boolean"
  ) {
    throw new Error("Invalid customer");
  }
}

function getUserEmail(value: unknown): string {
  assertUser(value);

  return value.email;
}

assert.equal(
  getUserEmail({
    id: "1",
    email: "test@test.com",
    isActive: true,
  }),
  "test@test.com",
);
assert.throws(() => getUserEmail(null), Error);
assert.throws(
  () =>
    getUserEmail({
      id: 123,
      email: "test@test.com",
      isActive: true,
    }),
  Error,
);
assert.throws(
  () =>
    getUserEmail({
      id: "123",
      email: "",
      isActive: true,
    }),
  Error,
);

// #endregion

// #region 32. JSON Parser із Runtime Validation
/*
 * Створи type ApiConfig з baseUrl: string, timeout: number, retryEnabled: boolean.
 * Реалізуй isApiConfig(value: unknown): value is ApiConfig та parseApiConfig(json: string): ApiConfig.
 * Timeout має бути додатним цілим числом. baseUrl — непорожнім рядком. JSON.parse зберігай у змінній unknown.
 *
 * Що перевірити:
 * Валідний конфіг; timeout=0, 1.5, NaN для прямого guard; відсутній baseUrl; retryEnabled='true'; синтаксично невалідний JSON.
 */

type ApiConfig = {
  baseUrl: string;
  timeout: number;
  retryEnabled: boolean;
};

function isApiConfig(value: unknown): value is ApiConfig {
  return (
    isObject(value) &&
    typeof value.baseUrl === "string" &&
    value.baseUrl.trim().length > 0 &&
    typeof value.timeout === "number" &&
    Number.isInteger(value.timeout) &&
    value.timeout > 0 &&
    typeof value.retryEnabled === "boolean"
  );
}

function parseApiConfig(json: string): ApiConfig {
  const parsed: unknown = JSON.parse(json);

  if (!isApiConfig(parsed)) {
    throw new Error("Invalid api config data");
  }

  return parsed;
}

// 1. Валідний конфіг
const validJson =
  '{"baseUrl":"https://test.com","timeout":2000,"retryEnabled":true}';

assert.deepEqual(parseApiConfig(validJson), {
  baseUrl: "https://test.com",
  timeout: 2000,
  retryEnabled: true,
});

// 2. Прямий виклик guard: timeout = 0, 1.5, NaN
assert.equal(
  isApiConfig({ baseUrl: "https://test.com", timeout: 0, retryEnabled: true }),
  false,
);
assert.equal(
  isApiConfig({
    baseUrl: "https://test.com",
    timeout: 1.5,
    retryEnabled: true,
  }),
  false,
);
assert.equal(
  isApiConfig({
    baseUrl: "https://test.com",
    timeout: NaN,
    retryEnabled: true,
  }),
  false,
);

// 3. Невалідний timeout у JSON
assert.throws(
  () =>
    parseApiConfig(
      '{"baseUrl":"https://test.com","timeout":0,"retryEnabled":true}',
    ),
  Error,
);
assert.throws(
  () =>
    parseApiConfig(
      '{"baseUrl":"https://test.com","timeout":1.5,"retryEnabled":true}',
    ),
  Error,
);

// 4. Відсутній baseUrl
assert.throws(
  () => parseApiConfig('{"timeout":200,"retryEnabled":true}'),
  Error,
);

// 5. retryEnabled як рядок 'true' замість boolean
assert.throws(
  () =>
    parseApiConfig(
      '{"baseUrl":"https://test.com","timeout":100,"retryEnabled":"true"}',
    ),
  Error,
);

// 6. Синтаксично невалідний JSON
assert.throws(() => parseApiConfig("{invalid json"), Error);

// #endregion

// #region 33. Nested Type Guard — Create Order DTO
/*
 * Створи type OrderItemDto з productId: string, quantity: number та type CreateOrderDto з customerId: string, items: OrderItemDto[].
 * Реалізуй isOrderItemDto(value: unknown): value is OrderItemDto і isCreateOrderDto(value: unknown): value is CreateOrderDto.
 * Quantity — додатне ціле число; customerId і productId — непорожні рядки; items — непорожній масив.
 *
 * Що перевірити:
 * Валідне замовлення з двома товарами; items=[]; quantity=0 або 1.5; відсутній customerId; неправильний productId; null.
 */

type OrderItemDto = {
  productId: string;
  quantity: number;
};

type CreateOrderDto = {
  customerId: string;
  items: OrderItemDto[];
};

function isOrderItemDto(value: unknown): value is OrderItemDto {
  return (
    isObject(value) &&
    typeof value.productId === "string" &&
    value.productId.trim().length > 0 &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

function isCreateOrderDto(value: unknown): value is CreateOrderDto {
  return (
    isObject(value) &&
    typeof value.customerId === "string" &&
    value.customerId.trim().length > 0 &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every((item) => isOrderItemDto(item))
  );
}

assert.equal(
  isCreateOrderDto({
    customerId: "1",
    items: [
      { productId: "1", quantity: 1 },
      { productId: "2", quantity: 2 },
    ],
  }),
  true,
);
assert.equal(
  isCreateOrderDto({
    customerId: "1",
    items: [],
  }),
  false,
);
assert.equal(
  isCreateOrderDto({
    customerId: "1",
    items: [
      { productId: "1", quantity: 0 },
      { productId: "2", quantity: 1.5 },
    ],
  }),
  false,
);
assert.equal(
  isCreateOrderDto({
    items: [
      { productId: "1", quantity: 1 },
      { productId: "2", quantity: 2 },
    ],
  }),
  false,
);
assert.equal(
  isCreateOrderDto({
    customerId: "1",
    items: [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
    ],
  }),
  false,
);
assert.equal(isCreateOrderDto(null), false);

// #endregion

// #region 34. Discriminated Union — Webhook Validator
/*
 * Створи UserRegisteredEvent з type: 'user.registered', userId: string, email: string та
 * PaymentReceivedEvent з type: 'payment.received', paymentId: string, amount: number.
 * Об'єднай у WebhookEvent.
 * Реалізуй isWebhookEvent(value: unknown): value is WebhookEvent.
 * Для amount вимагай додатне скінченне число, для ID та email — непорожні рядки.
 *
 * Що перевірити:
 * Обидві валідні події; невідомий type; відсутній paymentId; amount=0, NaN; некоректний email-тип; null.
 * Guard повинен повертати false, а не кидати Error.
 */

type UserRegisteredEvent = {
  type: "user.registered";
  userId: string;
  email: string;
};

type PaymentReceivedEvent = {
  type: "payment.received";
  paymentId: string;
  amount: number;
};

type WebhookEvent = UserRegisteredEvent | PaymentReceivedEvent;

function isWebhookEvent(value: unknown): value is WebhookEvent {
  const isUserRegisteredEvent =
    isObject(value) &&
    typeof value.type === "string" &&
    value.type === "user.registered" &&
    typeof value.userId === "string" &&
    value.userId.trim().length > 0 &&
    typeof value.email === "string" &&
    value.email.trim().length > 0;

  const isPaymentReceivedEvent =
    isObject(value) &&
    typeof value.type === "string" &&
    value.type === "payment.received" &&
    typeof value.paymentId === "string" &&
    value.paymentId.trim().length > 0 &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    value.amount > 0;

  return isUserRegisteredEvent || isPaymentReceivedEvent;
}

assert.equal(
  isWebhookEvent({
    type: "user.registered",
    userId: "1",
    email: "test@test.com",
  }),
  true,
);
assert.equal(
  isWebhookEvent({
    type: "payment.received",
    paymentId: "1",
    amount: 10,
  }),
  true,
);
assert.equal(
  isWebhookEvent({
    type: "fake.type",
    paymentId: "1",
    amount: 10,
  }),
  false,
);
assert.equal(
  isWebhookEvent({
    type: "payment.received",
    amount: 10,
  }),
  false,
);
assert.equal(
  isWebhookEvent({
    type: "payment.received",
    paymentId: "1",
    amount: NaN,
  }),
  false,
);
assert.equal(
  isWebhookEvent({
    type: "payment.received",
    paymentId: "1",
    amount: 0,
  }),
  false,
);
assert.equal(
  isWebhookEvent({
    type: "user.registered",
    userId: "1",
    email: 1,
  }),
  false,
);
assert.equal(isWebhookEvent(null), false);

// #endregion

// #region 35. Exhaustive Switch — Job Status
/*
 * Створи type JobStatus = 'queued' | 'running' | 'completed' | 'failed'.
 * Реалізуй getJobStatusLabel(status: JobStatus): string через switch.
 * Напиши assertNever(value: never): never.
 * Після цього додай статус 'cancelled' і оброби його.
 *
 * Що перевірити:
 * Перевір усі п'ять статусів через assert.equal().
 * У коментарі поясни, чому assertNever допомагає при додаванні нового статусу.
 */

type JobStatus = "queued" | "running" | "completed" | "failed";

function assertNever(value: never): never {
  throw new Error(`Incorrect status: ${value}`);
}

function getJobStatusLabel(status: JobStatus): string {
  switch (status) {
    case "queued": {
      return `LABEL_${status}`;
    }
    case "running": {
      return `LABEL_${status}`;
    }
    case "completed": {
      return `LABEL_${status}`;
    }
    case "failed": {
      return `LABEL_${status}`;
    }

    default: {
      return assertNever(status);
    }
  }
}

assert.equal(getJobStatusLabel("queued"), "LABEL_queued");
assert.equal(getJobStatusLabel("running"), "LABEL_running");
assert.equal(getJobStatusLabel("completed"), "LABEL_completed");
assert.equal(getJobStatusLabel("failed"), "LABEL_failed");

// #endregion
