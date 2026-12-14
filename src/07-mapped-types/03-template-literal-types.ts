import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 3 — Template Literal Types

// #region 11. DomainEventName — типізовані імена подій
/*
 * Template Literal Types
 *
 * 1. Початкові типи / дані
 * type DomainResource11 = 'user' | 'order' | 'shipment';
 * type DomainAction11 = 'created' | 'updated' | 'deleted';
 *
 * 2. Що оголосити й реалізувати
 * type DomainEventName11 = /* template literal type *\/;
 * function isDomainEvent11(
 *   value: string
 * ): value is DomainEventName11;
 *
 * 3. Правила роботи
 * Створи тип усіх 9 комбінацій '<resource>.<action>'.
 * isDomainEvent11 перевіряє рядок під час виконання: обидві частини мають бути рівно одним із
 *   дозволених значень, розділені однією крапкою.
 * 'user.created.extra', великі літери й порожні частини — невалідні.
 * Тип і runtime-перевірка мають узгоджуватися.
 *
 * 4. Приклад результату
 * isDomainEvent11('order.updated') → true
 * isDomainEvent11('order.sent') → false
 * isDomainEvent11('user.created.extra') → false
 *
 * 5. Обов’язкові перевірки
 * 9 дозволених комбінацій, невалідна дія/ресурс, зайва крапка, регістр,
 *   compile-time помилка для неправильного DomainEventName11.
 */

type DomainResource11 = "user" | "order" | "shipment";
type DomainAction11 = "created" | "updated" | "deleted";

type DomainEventName11 = `${DomainResource11}.${DomainAction11}`;

function isDomainEvent11(event: unknown): event is DomainEventName11 {
  if (typeof event !== "string" || !event.trim().length) {
    return false;
  }
  const eventChunks = event.trim().split(".");

  if (eventChunks.length > 2) return false;

  const isValidLeftSide =
    ["user", "order", "shipment"].includes(eventChunks[0]) &&
    eventChunks[0] === eventChunks[0].toLowerCase();
  const isValidRightSide =
    ["created", "updated", "deleted"].includes(eventChunks[1]) &&
    eventChunks[1] === eventChunks[1].toLowerCase();

  return isValidLeftSide && isValidRightSide;
}

// All 9 allowed combinations
{
  const allEvents11: DomainEventName11[] = [
    "user.created",
    "user.updated",
    "user.deleted",
    "order.created",
    "order.updated",
    "order.deleted",
    "shipment.created",
    "shipment.updated",
    "shipment.deleted",
  ];

  for (const event of allEvents11) {
    assert.equal(isDomainEvent11(event), true, event);
  }
}

// Invalid strings
{
  const invalid11 = [
    "order.sent", // unknown action
    "customer.created", // unknown resource
    "user.created.extra", // extra dot
    "user..created", // extra dot, empty middle part
    "User.created", // case
    "user.CREATED", // case
    "user.", // empty action
    ".created", // empty resource
    "user", // no dot
    "usercreated", // no dot
    "", // empty string
  ];

  for (const value of invalid11) {
    assert.equal(isDomainEvent11(value), false, JSON.stringify(value));
  }
}

// Type guard narrows a plain string
{
  const raw: string = "order.updated";
  if (isDomainEvent11(raw)) {
    const event: DomainEventName11 = raw;
    assert.equal(event, "order.updated");
  } else {
    assert.fail("order.updated should be a domain event");
  }
}

// Compile-time: wrong DomainEventName11
// @ts-expect-error - 'sent' is not a DomainAction11
const badAction11: DomainEventName11 = "order.sent";
// @ts-expect-error - 'customer' is not a DomainResource11
const badResource11: DomainEventName11 = "customer.created";
// @ts-expect-error - only one dot is allowed
const extraDot11: DomainEventName11 = "user.created.extra";
void badAction11;
void badResource11;
void extraDot11;

// #endregion

// #region 12. MetricKey — генерація назв метрик
/*
 * Template Literal Types, Capitalize
 *
 * 1. Початкові типи / дані
 * type MetricName12 = 'revenue' | 'orders' | 'visits';
 *
 * 2. Що оголосити й реалізувати
 * type MetricField12 = `current${Capitalize<MetricName12>}`;
 * type MetricSnapshot12 = Record<MetricField12, number>;
 * function readMetric12(
 *   snapshot: MetricSnapshot12,
 *   key: MetricField12
 * ): number;
 *
 * 3. Правила роботи
 * MetricField12 повинен автоматично містити currentRevenue, currentOrders, currentVisits.
 * Створи об'єкт із трьома числовими значеннями і реалізуй readMetric12,
 *   яка повертає snapshot[key].
 * Не потрібно шукати поля за рядком або змінювати назви у runtime.
 *
 * 4. Приклад результату
 * readMetric12({currentRevenue:100,currentOrders:2,currentVisits:12}, 'currentOrders') → 2
 *
 * 5. Обов’язкові перевірки
 * Усі три ключі, негативні @ts-expect-error для currentUsers й неправильного типу значення,
 *   пропущене поле Record.
 */

type MetricName12 = "revenue" | "orders" | "visits";
type MetricField12 = `current${Capitalize<MetricName12>}`;

type MetricSnapshot12 = Record<MetricField12, number>;

function readMetric12(snapshot: MetricSnapshot12, key: MetricField12): number {
  return snapshot[key];
}

assert.equal(
  readMetric12(
    { currentRevenue: 100, currentOrders: 2, currentVisits: 12 },
    "currentOrders",
  ),
  2,
);

// All three keys
{
  const snapshot12: MetricSnapshot12 = {
    currentRevenue: 100,
    currentOrders: 2,
    currentVisits: 12,
  };

  assert.equal(readMetric12(snapshot12, "currentRevenue"), 100);
  assert.equal(readMetric12(snapshot12, "currentOrders"), 2);
  assert.equal(readMetric12(snapshot12, "currentVisits"), 12);
  assert.deepEqual(Object.keys(snapshot12).sort(), [
    "currentOrders",
    "currentRevenue",
    "currentVisits",
  ]);

  // @ts-expect-error - currentUsers is not a MetricField12
  const unknownKey12 = () => readMetric12(snapshot12, "currentUsers");
  void unknownKey12;
}

// Compile-time: unknown field, wrong value type, missing field
const extraField12: MetricSnapshot12 = {
  currentRevenue: 100,
  currentOrders: 2,
  currentVisits: 12,
  // @ts-expect-error - currentUsers is not a MetricField12
  currentUsers: 5,
};
const wrongValue12: MetricSnapshot12 = {
  // @ts-expect-error - values must be numbers
  currentRevenue: "100",
  currentOrders: 2,
  currentVisits: 12,
};
// @ts-expect-error - currentVisits is missing
const missingField12: MetricSnapshot12 = { currentRevenue: 100, currentOrders: 2 };
void extraField12;
void wrongValue12;
void missingField12;

// #endregion

// #region 13. EndpointKey — безпечні назви API-операцій
/*
 * Template Literal Types
 *
 * 1. Початкові типи / дані
 * type ApiResource13 = 'users' | 'products' | 'reports';
 * type ApiVerb13 = 'list' | 'get' | 'create';
 *
 * 2. Що оголосити й реалізувати
 * type ApiOperation13 = `${ApiVerb13}:${ApiResource13}`;
 * type ApiOperationLabels13 = Record<ApiOperation13, string>;
 * function getOperationLabel13(
 *   op: ApiOperation13,
 *   labels: ApiOperationLabels13
 * ): string;
 *
 * 3. Правила роботи
 * Отримай усі дев'ять назв формату 'list:users'.
 * Створи Record із людськими підписами (значення визнач сам).
 * Функція повертає відповідний підпис; якщо розширити Union ресурсів,
 *   TypeScript має вимагати нових записів у Record.
 * Це опис назв операцій, не маршрутизатор HTTP.
 *
 * 4. Приклад результату
 * getOperationLabel13('get:products', labels)
 * → підпис, який ти вказав для get:products
 *
 * 5. Обов’язкові перевірки
 * Усі 9 ключів; невідомий verb/resource у compile-time; пропущений ключ у Record;
 *   коректний вибір підпису.
 */

type ApiResource13 = "users" | "products" | "reports";
type ApiVerb13 = "list" | "get" | "create";

type ApiOperation13 = `${ApiVerb13}:${ApiResource13}`;
type ApiOperationLabels13 = Record<ApiOperation13, string>;

const operationLabels13: ApiOperationLabels13 = {
  "list:users": "List users",
  "get:users": "Get user details",
  "create:users": "Create user",
  "list:products": "List products",
  "get:products": "Get product details",
  "create:products": "Create product",
  "list:reports": "List reports",
  "get:reports": "Get report details",
  "create:reports": "Create report",
};

function getOperationLabel13(
  op: ApiOperation13,
  labels: ApiOperationLabels13,
): string {
  return labels[op];
}

// All 9 keys, each with its own label
{
  const allOperations13: ApiOperation13[] = [
    "list:users",
    "get:users",
    "create:users",
    "list:products",
    "get:products",
    "create:products",
    "list:reports",
    "get:reports",
    "create:reports",
  ];

  assert.deepEqual(
    Object.keys(operationLabels13).sort(),
    [...allOperations13].sort(),
  );

  for (const op of allOperations13) {
    assert.equal(getOperationLabel13(op, operationLabels13), operationLabels13[op]);
  }

  // Every label is unique and non-empty
  const labels = Object.values(operationLabels13);
  assert.equal(new Set(labels).size, 9);
  assert.ok(labels.every((label) => label.length > 0));
}

// Correct label selection
assert.equal(
  getOperationLabel13("get:products", operationLabels13),
  "Get product details",
);
assert.equal(getOperationLabel13("list:users", operationLabels13), "List users");
assert.equal(
  getOperationLabel13("create:reports", operationLabels13),
  "Create report",
);

// Compile-time: unknown verb or resource
// @ts-expect-error - 'delete' is not an ApiVerb13
const unknownVerb13 = () => getOperationLabel13("delete:users", operationLabels13);
// @ts-expect-error - 'orders' is not an ApiResource13
const unknownResource13 = () => getOperationLabel13("list:orders", operationLabels13);
// @ts-expect-error - wrong separator, the format is '<verb>:<resource>'
const wrongFormat13: ApiOperation13 = "list.users";
void unknownVerb13;
void unknownResource13;
void wrongFormat13;

// Compile-time: a missing key in the Record
// @ts-expect-error - 'create:reports' is missing
const missingKey13: ApiOperationLabels13 = {
  "list:users": "List users",
  "get:users": "Get user details",
  "create:users": "Create user",
  "list:products": "List products",
  "get:products": "Get product details",
  "create:products": "Create product",
  "list:reports": "List reports",
  "get:reports": "Get report details",
};
void missingKey13;

// #endregion

// #region 14. EnvironmentVariable — шаблони змінних середовища
/*
 * Template Literal Types, Uppercase
 *
 * 1. Початкові типи / дані
 * type ConfigComponent14 = 'db' | 'cache' | 'auth';
 * type ConfigParameter14 = 'host' | 'port';
 *
 * 2. Що оголосити й реалізувати
 * type EnvKey14 = `${Uppercase<ConfigComponent14>}_${Uppercase<ConfigParameter14>}`;
 * type EnvironmentMap14 = Partial<Record<EnvKey14, string>>;
 * function getEnvValue14(
 *   env: EnvironmentMap14,
 *   key: EnvKey14,
 *   fallback: string
 * ): string;
 *
 * 3. Правила роботи
 * Отримай шість назв: DB_HOST, DB_PORT, CACHE_HOST, CACHE_PORT, AUTH_HOST, AUTH_PORT.
 * Функція повертає env[key] ?? fallback.
 * Порожній рядок має залишитися порожнім (не замінювати на fallback).
 * Не використовуй process.env: це чиста задача на типи та доступ до словника.
 *
 * 4. Приклад результату
 * getEnvValue14({DB_HOST:'localhost'},'DB_HOST','x') → 'localhost'
 * getEnvValue14({},'AUTH_PORT','3000') → '3000'
 *
 * 5. Обов’язкові перевірки
 * Існуючий/відсутній ключ, порожній рядок, різні ключі, TypeScript-заборона DB_USER,
 *   неправильний value-type.
 */

type ConfigComponent14 = "db" | "cache" | "auth";
type ConfigParameter14 = "host" | "port";

type EnvKey14 =
  `${Uppercase<ConfigComponent14>}_${Uppercase<ConfigParameter14>}`;
type EnvironmentMap14 = Partial<Record<EnvKey14, string>>;

function getEnvValue14(
  env: EnvironmentMap14,
  key: EnvKey14,
  fallback: string,
): string {
  return env[key] ?? fallback;
}

assert.equal(
  getEnvValue14({ DB_HOST: "localhost" }, "DB_HOST", "x"),
  "localhost",
);
assert.equal(getEnvValue14({}, "AUTH_PORT", "3000"), "3000");

// Existing / missing key, different keys
{
  const env14: EnvironmentMap14 = {
    DB_HOST: "db.local",
    DB_PORT: "5432",
    CACHE_HOST: "redis.local",
  };

  assert.equal(getEnvValue14(env14, "DB_HOST", "x"), "db.local");
  assert.equal(getEnvValue14(env14, "DB_PORT", "x"), "5432");
  assert.equal(getEnvValue14(env14, "CACHE_HOST", "x"), "redis.local");
  assert.equal(getEnvValue14(env14, "CACHE_PORT", "6379"), "6379");
  assert.equal(getEnvValue14(env14, "AUTH_HOST", "auth.local"), "auth.local");
  assert.equal(getEnvValue14(env14, "AUTH_PORT", "3000"), "3000");
}

// An empty string stays empty (?? does not replace it, unlike ||)
assert.equal(getEnvValue14({ DB_HOST: "" }, "DB_HOST", "fallback"), "");

// An empty map is allowed (all keys are optional)
{
  const emptyEnv14: EnvironmentMap14 = {};
  assert.equal(getEnvValue14(emptyEnv14, "DB_HOST", "localhost"), "localhost");
}

// Compile-time: DB_USER is not an EnvKey14, values must be strings
// @ts-expect-error - DB_USER is not an EnvKey14
const dbUserKey14: EnvKey14 = "DB_USER";
// @ts-expect-error - DB_USER is not an EnvKey14
const dbUserRead14 = () => getEnvValue14({}, "DB_USER", "x");
// @ts-expect-error - keys are uppercase only
const lowercaseKey14: EnvKey14 = "db_host";
// @ts-expect-error - values must be strings, not numbers
const wrongValue14: EnvironmentMap14 = { DB_PORT: 5432 };
void dbUserKey14;
void dbUserRead14;
void lowercaseKey14;
void wrongValue14;

// #endregion

// #region 15. TypedTopic — назви каналів повідомлень
/*
 * Template Literal Types + Record
 *
 * 1. Початкові типи / дані
 * type TopicEntity15 = 'invoice' | 'delivery';
 * type TopicAction15 = 'created' | 'completed';
 *
 * 2. Що оголосити й реалізувати
 * type MessageTopic15 = `events.${TopicEntity15}.${TopicAction15}`;
 * type TopicCounter15 = Record<MessageTopic15, number>;
 * function incrementTopic15(
 *   counters: TopicCounter15,
 *   topic: MessageTopic15
 * ): TopicCounter15;
 *
 * 3. Правила роботи
 * Повинен утворитися Union з чотирьох topic-імен.
 * Створи початковий TopicCounter15 з нулями.
 * incrementTopic15 повертає новий об'єкт, збільшивши тільки counters[topic] на 1.
 * Початковий counters не змінювати.
 * Topic — лише типізоване ім'я, RabbitMQ/Kafka не підключаємо.
 *
 * 4. Приклад результату
 * incrementTopic15({всі 4 ключі:0}, 'events.invoice.created')
 * → відповідний лічильник = 1, інші = 0
 *
 * 5. Обов’язкові перевірки
 * Кожна з чотирьох тем, повторне збільшення, нове посилання, незмінність оригіналу,
 *   невалідне ім'я topic на рівні TS.
 */

type TopicEntity15 = "invoice" | "delivery";
type TopicAction15 = "created" | "completed";

type MessageTopic15 = `events.${TopicEntity15}.${TopicAction15}`;
type TopicCounter15 = Record<MessageTopic15, number>;

function incrementTopic15(
  counters: TopicCounter15,
  topic: MessageTopic15,
): TopicCounter15 {
  return {
    ...counters,
    [topic]: counters[topic] + 1,
  };
}

const allTopics15: MessageTopic15[] = [
  "events.invoice.created",
  "events.invoice.completed",
  "events.delivery.created",
  "events.delivery.completed",
];

function zeroCounters15(): TopicCounter15 {
  return {
    "events.invoice.created": 0,
    "events.invoice.completed": 0,
    "events.delivery.created": 0,
    "events.delivery.completed": 0,
  };
}

// Each of the four topics: only that counter becomes 1, new reference, original untouched
for (const topic of allTopics15) {
  const counters = zeroCounters15();
  const result = incrementTopic15(counters, topic);

  const expected = zeroCounters15();
  expected[topic] = 1;

  assert.deepEqual(result, expected, topic);
  assert.notEqual(result, counters, `${topic}: new reference`);
  assert.deepEqual(counters, zeroCounters15(), `${topic}: original not mutated`);
}

// Repeated increment
{
  const start = zeroCounters15();
  const once = incrementTopic15(start, "events.delivery.completed");
  const twice = incrementTopic15(once, "events.delivery.completed");
  const other = incrementTopic15(twice, "events.invoice.created");

  assert.equal(twice["events.delivery.completed"], 2);
  assert.deepEqual(other, {
    "events.invoice.created": 1,
    "events.invoice.completed": 0,
    "events.delivery.created": 0,
    "events.delivery.completed": 2,
  });
  assert.equal(once["events.delivery.completed"], 1); // previous results untouched
  assert.deepEqual(start, zeroCounters15());
}

// Compile-time: invalid topic names
// @ts-expect-error - 'shipped' is not a TopicAction15
const badAction15: MessageTopic15 = "events.invoice.shipped";
// @ts-expect-error - the 'events.' prefix is required
const noPrefix15: MessageTopic15 = "invoice.created";
// @ts-expect-error - 'order' is not a TopicEntity15
const badTopicCall15 = () => incrementTopic15(zeroCounters15(), "events.order.created");
void badAction15;
void noPrefix15;
void badTopicCall15;

// #endregion
