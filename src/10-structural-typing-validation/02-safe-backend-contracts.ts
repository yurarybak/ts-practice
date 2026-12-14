import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 2 — Безпечні backend-контракти та інтеграції

// #region 6. Сумісність callback-функцій — strictFunctionTypes
/*
 * Ситуація:
 * Event bus викликає підписані обробники події видалення запису.
 * Потрібно відрізняти callback, який приймає ширший тип, від callback, який вимагає вужчий.
 *
 * Типи та сигнатура:
 * type BaseEvent06 = {
 *   id: string;
 * };
 *
 * type DeletedEvent06 = BaseEvent06 & {
 *   deletedAt: string;
 *   actorId: string;
 * };
 *
 * type EventHandler06<T> = (event: T) => void;
 *
 * function runDeletionHandlers06(
 *   event: DeletedEvent06,
 *   handlers: readonly EventHandler06<DeletedEvent06>[],
 * ): void {
 *   // Твоя реалізація
 * }
 *
 * Вимоги:
 * Викликай усі обробники по черзі, передаючи той самий об’єкт event без клонування.
 * Не змінюй масив handlers або event.
 * Якщо handler кидає помилку, нехай вона поширюється назовні; подальші handlers не викликаються.
 * У type-only файлі перевір такі присвоєння за strict: true і strictFunctionTypes: true:
 * Функцію (event: BaseEvent06) => void можна присвоїти типу EventHandler06<DeletedEvent06>.
 * Функцію (event: DeletedEvent06) => void не можна присвоїти типу EventHandler06<BaseEvent06>.
 * Не змінюй EventHandler06<T> на метод об’єкта — для методів існують особливі правила
 *   варіантності, і це інша тема.
 *
 * Приклад:
 * const calls06: string[] = [];
 * const event06: DeletedEvent06 = {
 *   id: "x-1", deletedAt: "2026-12-14", actorId: "admin-1",
 * };
 *
 * runDeletionHandlers06(event06, [
 *   (event: BaseEvent06) => calls06.push(event.id),
 *   (event: DeletedEvent06) => calls06.push(event.actorId),
 * ]);
 * // calls06 -> ["x-1", "admin-1"]
 *
 * Тести та перевірки:
 * Нуль, один і кілька handlers; порядок; те саме посилання на event.
 * Помилка в другому handler: третій не викликається; помилка не перехоплюється без потреби.
 * Два type-only тести на дозволене й заборонене присвоєння callback-функцій.
 * Поясни своїми словами, чому handler для базового типу безпечно обробляє подію розширеного
 *   типу, але не навпаки.
 */

type BaseEvent06 = {
  id: string;
};

type DeletedEvent06 = BaseEvent06 & {
  deletedAt: string;
  actorId: string;
};

type EventHandler06<T> = (event: T) => void;

function runDeletionHandlers06(
  event: DeletedEvent06,
  handlers: readonly EventHandler06<DeletedEvent06>[],
): void {
  for (const handler of handlers) {
    handler(event);
  }
}

const calls06: string[] = [];
const event06: DeletedEvent06 = {
  id: "x-1",
  deletedAt: "2026-12-14",
  actorId: "admin-1",
};

runDeletionHandlers06(event06, [
  (event: BaseEvent06) => calls06.push(event.id),
  (event: DeletedEvent06) => calls06.push(event.actorId),
]);

assert.deepEqual(calls06, ["x-1", "admin-1"]);

// #endregion

// #region 7. PATCH + exactOptionalPropertyTypes — null і undefined
/*
 * Ситуація:
 * Треба оновлювати лише дозволені поля контакту.
 * Водночас phone: null означає очистити телефон, а відсутнє поле означає не змінювати його.
 * Явний undefined не повинен непомітно затирати дані.
 *
 * Типи та сигнатура:
 * type Contact07 = {
 *   id: string;
 *   phone: string | null;
 *   verified: boolean;
 * };
 *
 * type ContactPatch07 = Partial<
 *   Pick<Contact07, "phone" | "verified">
 * >;
 *
 * function applyContactPatch07(
 *   source: Contact07,
 *   patch: ContactPatch07,
 * ): Contact07 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * Створи новий об’єкт Contact07, не змінюй source.
 * Якщо phone відсутній у patch, збережи старий телефон.
 * Якщо phone === null, очисти його.
 * Якщо verified відсутній — збережи старе значення.
 * Явне false повинне перезаписати true.
 * Якщо властивість phone або verified присутня, але має undefined, кидай
 *   new Error("Undefined patch value").
 * Потрібна перевірка факту наявності власної властивості, а не простий ??.
 * Не копіюй зайві runtime-поля з patch у результат: формуй лише id, phone, verified.
 * Для цього уроку використовуй exactOptionalPropertyTypes: true у tsconfig; негативно перевір
 *   phone: undefined і verified: undefined у TypeScript.
 *
 * Приклад:
 * const source07: Contact07 = {
 *   id: "c-1", phone: "+380111111111", verified: true,
 * };
 *
 * applyContactPatch07(source07, { phone: null, verified: false });
 * // { id: "c-1", phone: null, verified: false }
 *
 * applyContactPatch07(source07, {});
 * // За значеннями ідентичний source07, але новий об’єкт
 *
 * Тести та перевірки:
 * Порожній patch, phone: null, verified: false, оновлення тільки одного поля.
 * Runtime: об’єкт із власною властивістю phone: undefined повинен кинути вказану помилку навіть
 *   якщо потрапив із JavaScript.
 * Runtime: зайве поле role не повинне з’явитися в результаті.
 * Type-only: не можна змінити id через ContactPatch07; undefined не можна передавати як явне
 *   значення за увімкненої опції.
 */

type Contact07 = {
  id: string;
  phone: string | null;
  verified: boolean;
};

type ContactPatch07 = Partial<Pick<Contact07, "phone" | "verified">>;

function applyContactPatch07(
  source: Contact07,
  patch: ContactPatch07,
): Contact07 {
  if (
    Object.prototype.hasOwnProperty.call(patch, "phone") &&
    patch.phone === undefined
  ) {
    throw new Error("Undefined patch value");
  }
  if (
    Object.prototype.hasOwnProperty.call(patch, "verified") &&
    patch.verified === undefined
  ) {
    throw new Error("Undefined patch value");
  }

  return {
    id: source.id,
    phone:
      Object.hasOwn(patch, "phone") && patch.phone !== undefined
        ? patch.phone
        : source.phone,
    verified:
      Object.hasOwn(patch, "verified") && patch.verified !== undefined
        ? patch.verified
        : source.verified,
  };
}

const source07: Contact07 = {
  id: "c-1",
  phone: "+380111111111",
  verified: true,
};

const updated07 = applyContactPatch07(source07, { phone: null, verified: false });
assert.deepEqual(updated07, { id: "c-1", phone: null, verified: false });

const unchanged07 = applyContactPatch07(source07, {});
assert.deepEqual(unchanged07, source07);
assert.notStrictEqual(unchanged07, source07); // Новий об’єкт

// #endregion

// #region 8. Discriminated Union — перевірка подій оплати
/*
 * Ситуація:
 * З платіжного провайдера надходить одна з двох подій.
 * TypeScript має забезпечити звуження типу за type, а зовнішній unknown потрібно валідовувати.
 *
 * Типи та сигнатури:
 * type PaymentEvent08 =
 *   | {
 *       type: "payment.succeeded";
 *       paymentId: string;
 *       amount: number;
 *     }
 *   | {
 *       type: "payment.failed";
 *       paymentId: string;
 *       reason: string;
 *     };
 *
 * function isPaymentEvent08(value: unknown): value is PaymentEvent08 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function describePayment08(event: PaymentEvent08): string {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * Guard приймає лише не-null об’єкти, не масиви.
 * Поле paymentId — непорожній рядок після trim().
 * Для payment.succeeded: amount — скінченне число більше 0.
 * Для payment.failed: reason — непорожній рядок після trim().
 * Події невідомого type мають давати false; додаткові поля дозволені, але не впливають на
 *   перевірку.
 * describePayment08 повинен використовувати звуження за event.type та повертати точно:
 * "Paid <paymentId>: <amount>" для успішної оплати;
 * "Failed <paymentId>: <reason>" для неуспішної.
 * Продемонструй exhaustiveness check: після switch або в default спробуй присвоїти event змінній
 *   типу never (у коректному варіанті всі кейси вже оброблені).
 * Не використовуй any чи безумовні приведення типів.
 *
 * Приклад:
 * describePayment08({
 *   type: "payment.succeeded", paymentId: "p-1", amount: 125,
 * });
 * // "Paid p-1: 125"
 *
 * describePayment08({
 *   type: "payment.failed", paymentId: "p-2", reason: "declined",
 * });
 * // "Failed p-2: declined"
 *
 * Тести та перевірки:
 * Обидві валідні події, amount: 0, amount: NaN, порожній reason, невідомий type, null/масив.
 * describePayment08 повертає точні рядки.
 * Type-only: неможливо викликати describePayment08 із некоректною комбінацією type та полів.
 * Поясни, що перевірка never захищає від додавання нового варіанта Union без обробника.
 */

type PaymentEvent08 =
  | {
      type: "payment.succeeded";
      paymentId: string;
      amount: number;
    }
  | {
      type: "payment.failed";
      paymentId: string;
      reason: string;
    };

    function isPaymentEvent08(value: unknown): value is PaymentEvent08 {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const event = value as PaymentEvent08;

  if (event.type === "payment.succeeded") {
    return (
      typeof event.paymentId === "string" &&
      event.paymentId.trim() !== "" &&
      typeof event.amount === "number" &&
      isFinite(event.amount) &&
      event.amount > 0
    );
  } else if (event.type === "payment.failed") {
    return (
      typeof event.paymentId === "string" &&
      event.paymentId.trim() !== "" &&
      typeof event.reason === "string" &&
      event.reason.trim() !== ""
    );
  }

  return false;
}

function describePayment08(event: PaymentEvent08): string {
  switch (event.type) {
    case "payment.succeeded":
      return `Paid ${event.paymentId}: ${event.amount}`;
    case "payment.failed":
      return `Failed ${event.paymentId}: ${event.reason}`;
    default:
      const _exhaustiveCheck: never = event;
      return _exhaustiveCheck; // Це забезпечує exhaustiveness check
  }
}

const successEvent: PaymentEvent08 = {
  type: "payment.succeeded",
  paymentId: "p-1",
  amount: 125,
};
assert.strictEqual(describePayment08(successEvent), "Paid p-1: 125");

const failedEvent: PaymentEvent08 = {
  type: "payment.failed",
  paymentId: "p-2",
  reason: "declined",
};
assert.strictEqual(describePayment08(failedEvent), "Failed p-2: declined");

// #endregion

// #region 9. Branded IDs — коли структурної типізації недостатньо
/*
 * Ситуація:
 * У коді userId та orderId обидва є рядками.
 * Але передати ID замовлення в сервіс користувачів — логічна помилка.
 * Створимо різні типи ID, використовуючи branding, і навчимося робити обґрунтоване приведення
 *   після runtime-перевірки.
 *
 * Початкові типи та сигнатури:
 * type UserId09 = string & {
 *   readonly __brand: "UserId09";
 * };
 *
 * type OrderId09 = string & {
 *   readonly __brand: "OrderId09";
 * };
 *
 * function createUserId09(input: unknown): UserId09 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function createOrderId09(input: unknown): OrderId09 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function formatUserLookup09(id: UserId09): string {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * UserId09 дозволений лише для рядків, що повністю відповідають /^usr_[a-z0-9]{6}$/.
 * OrderId09 — лише /^ord_[a-z0-9]{6}$/.
 * Не обрізай пробіли та не змінюй регістр: " usr_ab12cd", "USR_ab12cd" — невалідні.
 * Якщо валідація не пройдена, кидай new Error("Invalid user ID") або
 *   new Error("Invalid order ID") відповідно.
 * Після перевірки typeof input === "string" і відповідного регулярного виразу можна застосувати
 *   одне обґрунтоване as UserId09 або as OrderId09 — тут це навмисно дозволено.
 * Жодних подвійних assertion.
 * formatUserLookup09() повертає рядок "GET /users/<id>".
 *
 * Приклад:
 * const userId09 = createUserId09("usr_ab12cd");
 * formatUserLookup09(userId09);
 * // "GET /users/usr_ab12cd"
 *
 * createOrderId09("ord_123abc"); // OK
 * createUserId09("ord_123abc");  // Error("Invalid user ID")
 *
 * Тести та перевірки:
 * Валідні ID обох видів; неправильні префікси, недостатня/надмірна довжина, великі літери,
 *   пробіли, null, числа.
 * Compile-time: звичайний string не підходить до formatUserLookup09, OrderId09 також не
 *   підходить; UserId09 підходить.
 * Runtime: повернений branded ID залишається звичайним JS-рядком (typeof === "string").
 * Поясни, чому це прийнятне застосування as, але payload as UserId09 без перевірки — ні.
 */

type UserId09 = string & {
  readonly __brand: "UserId09";
};

type OrderId09 = string & {
  readonly __brand: "OrderId09";
};

function createUserId09(input: unknown): UserId09 {
  if (typeof input !== "string" || !/^usr_[a-z0-9]{6}$/.test(input)) {
    throw new Error("Invalid user ID");
  }
  return input as UserId09;
}

function createOrderId09(input: unknown): OrderId09 {
  if (typeof input !== "string" || !/^ord_[a-z0-9]{6}$/.test(input)) {
    throw new Error("Invalid order ID");
  }
  return input as OrderId09;
}

function formatUserLookup09(id: UserId09): string {
  return `GET /users/${id}`;
}

const userId09 = createUserId09("usr_ab12cd");
assert.strictEqual(formatUserLookup09(userId09), "GET /users/usr_ab12cd");

try {
  createUserId09("ord_123abc");
} catch (error) {
  assert.strictEqual((error as Error).message, "Invalid user ID");
}

const orderId09 = createOrderId09("ord_123abc");
assert.strictEqual(typeof orderId09, "string");

// #endregion

// #region 10. Мініпроєкт — безпечний pipeline інтеграційних подій
/*
 * Ситуація:
 * Node.js-сервіс приймає пакет зовнішніх подій про станції.
 * Кожен елемент — unknown.
 * Потрібно пропустити тільки валідні події та сформувати безпечні журнальні записи, які не
 *   копіюють сторонніх полів.
 *
 * Типи та сигнатури:
 * type IntegrationEvent10 =
 *   | {
 *       type: "station.created";
 *       stationId: string;
 *       name: string;
 *     }
 *   | {
 *       type: "station.updated";
 *       stationId: string;
 *       active: boolean;
 *     }
 *   | {
 *       type: "station.removed";
 *       stationId: string;
 *       reason: string;
 *     };
 *
 * type PublicLogEntry10 = {
 *   event: IntegrationEvent10["type"];
 *   stationId: string;
 *   summary: string;
 * };
 *
 * type BatchResult10 = {
 *   accepted: PublicLogEntry10[];
 *   rejected: number;
 * };
 *
 * function isIntegrationEvent10(
 *   value: unknown,
 * ): value is IntegrationEvent10 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function toLogEntry10(
 *   value: unknown,
 * ): PublicLogEntry10 | null {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function processBatch10(
 *   values: readonly unknown[],
 * ): BatchResult10 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Точні правила:
 * Guard приймає лише не-null об’єкти, не масиви.
 * stationId в усіх варіантах — непорожній рядок після trim().
 * Для station.created поле name — непорожній рядок після trim().
 * Для station.updated поле active — строго boolean.
 * Для station.removed поле reason — непорожній рядок після trim().
 * Невідомі type та неправильні структури відхиляються.
 * Додаткові поля не роблять об'єкт невалідним, але не повинні потрапити в log entry.
 * toLogEntry10() повертає null для невалідного вводу.
 * Для валідного створює новий об’єкт із рівно event, stationId, summary.
 * Значення summary (точний формат):
 * created → "Created: <name>";
 * updated true → "Updated: active";
 * updated false → "Updated: inactive";
 * removed → "Removed: <reason>".
 * Текст name, reason та stationId у результаті зберігай без нормалізації, як у вхідному
 *   значенні.
 * trim() використовується лише для перевірки непорожності.
 * processBatch10() обробляє всі елементи в порядку отримання, збирає валідні записи до accepted,
 *   невалідні рахує у rejected, не мутує values та його елементи.
 * Не застосовуй any, безумовне приведення типів чи return { ...value } для формування
 *   результату.
 *
 * Приклад:
 * processBatch10([
 *   { type: "station.created", stationId: "s-1", name: "OKKO", secret: "x" },
 *   { type: "station.updated", stationId: "s-1", active: false },
 *   { type: "station.removed", stationId: "s-2", reason: "closed" },
 *   { type: "station.updated", stationId: "s-3", active: "yes" },
 * ]);
 * // {
 * //   accepted: [
 * //     { event: "station.created", stationId: "s-1", summary: "Created: OKKO" },
 * //     { event: "station.updated", stationId: "s-1", summary: "Updated: inactive" },
 * //     { event: "station.removed", stationId: "s-2", summary: "Removed: closed" },
 * //   ],
 * //   rejected: 1,
 * // }
 *
 * Тести та перевірки:
 * Усі три гілки; active: true і false; невалідний type, неправильний boolean, null, масив,
 *   порожній stationId, відсутні поля.
 * Пакет із 4+ елементів: точний порядок, кількість accepted/rejected.
 * Об’єкт із полями secret, passwordHash, role не переносить їх у результат; рівно 3 ключі в DTO.
 * Вхідні елементи та масив не мутуються; повернуті DTO мають нові посилання.
 * Type-only: помилка для неправильного PublicLogEntry10.event, неправильного summary-типу,
 *   неповної гілки IntegrationEvent10.
 * Критерій готовності: можеш аргументувати, чому зовнішні unknown потрібно валідовувати, а
 *   публічні DTO — конструювати, замість того щоб покладатися на as чи Omit.
 */

type IntegrationEvent10 =
  | {
      type: "station.created";
      stationId: string;
      name: string;
    }
  | {
      type: "station.updated";
      stationId: string;
      active: boolean;
    }
  | {
      type: "station.removed";
      stationId: string;
      reason: string;
    };

type PublicLogEntry10 = {
  event: IntegrationEvent10["type"];
  stationId: string;
  summary: string;
};

type BatchResult10 = {
  accepted: PublicLogEntry10[];
  rejected: number;
};

function isIntegrationEvent10(
  value: unknown,
): value is IntegrationEvent10 {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const event = value as IntegrationEvent10;

  switch (event.type) {
    case "station.created":
      return (
        typeof event.stationId === "string" &&
        event.stationId.trim() !== "" &&
        typeof event.name === "string" &&
        event.name.trim() !== ""
      );
    case "station.updated":
      return (
        typeof event.stationId === "string" &&
        event.stationId.trim() !== "" &&
        typeof event.active === "boolean"
      );
    case "station.removed":
      return (
        typeof event.stationId === "string" &&
        event.stationId.trim() !== "" &&
        typeof event.reason === "string" &&
        event.reason.trim() !== ""
      );
    default:
      return false;
  }
}

function toLogEntry10(
  value: unknown,
): PublicLogEntry10 | null {
  if (!isIntegrationEvent10(value)) {
    return null;
  }

  switch (value.type) {
    case "station.created":
      return {
        event: value.type,
        stationId: value.stationId,
        summary: `Created: ${value.name}`,
      };
    case "station.updated":
      return {
        event: value.type,
        stationId: value.stationId,
        summary: `Updated: ${value.active ? "active" : "inactive"}`,
      };
    case "station.removed":
      return {
        event: value.type,
        stationId: value.stationId,
        summary: `Removed: ${value.reason}`,
      };
    default:
      return null; // Це не повинно відбутися завдяки isIntegrationEvent10
  }
}

function processBatch10(
  values: readonly unknown[],
): BatchResult10 {
  const accepted: PublicLogEntry10[] = [];
  let rejected = 0;

  for (const value of values) {
    const logEntry = toLogEntry10(value);
    if (logEntry) {
      accepted.push(logEntry);
    } else {
      rejected++;
    }
  }

  return { accepted, rejected };
}

assert.deepEqual(processBatch10([
  { type: "station.created", stationId: "s-1", name: "OKKO", secret: "x" },
  { type: "station.updated", stationId: "s-1", active: false },
  { type: "station.removed", stationId: "s-2", reason: "closed" },
  { type: "station.updated", stationId: "s-3", active: "yes" },
]), {
  accepted: [
    { event: "station.created", stationId: "s-1", summary: "Created: OKKO" },
    { event: "station.updated", stationId: "s-1", summary: "Updated: inactive" },
    { event: "station.removed", stationId: "s-2", summary: "Removed: closed" },
  ],
  rejected: 1,
});

// #endregion
