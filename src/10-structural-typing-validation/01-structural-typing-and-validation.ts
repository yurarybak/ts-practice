import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 1 — Структурна типізація та перевірка даних

// #region 1. Structural Typing — сумісність сутностей
/*
 * Ситуація:
 * У сервісі є повна модель працівника, але іншим модулям потрібні тільки його ідентифікатор та
 *   ім’я.
 * Треба зрозуміти, коли TypeScript дозволяє структурне присвоєння, а коли потрібне реальне
 *   перетворення об’єкта.
 *
 * Початкові типи та сигнатура:
 * type Contact01 = {
 *   id: string;
 *   name: string;
 * };
 *
 * type Employee01 = Contact01 & {
 *   department: string;
 *   isActive: boolean;
 * };
 *
 * function toContact01(source: Employee01): Contact01 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * Створи employee01: Employee01 із id: "e-1", name: "Ivan", department: "IT", isActive: true.
 * Продемонструй у type-only файлі, що Employee01 можна присвоїти Contact01, але зворотне
 *   присвоєння заборонене.
 * Покажи різницю між передаванням свіжого літерала з додатковим department у функцію, яка
 *   приймає Contact01, і передаванням уже створеної змінної з такими самими полями.
 * toContact01() має повертати новий об’єкт, що містить рівно id та name, а не те саме посилання
 *   на source.
 * Не змінюй source, не використовуй as, any чи JSON-серіалізацію як спосіб відкинути поля.
 *
 * Очікувана поведінка:
 * const result01 = toContact01(employee01);
 * // { id: "e-1", name: "Ivan" }
 * // Object.keys(result01) -> ["id", "name"]
 * // result01 !== employee01
 *
 * Тести та перевірки:
 * Runtime: правильні id/name, рівно два власні ключі, нове посилання, відсутність мутації джерела.
 * Compile-time: присвоєння Employee01 → Contact01 працює; Contact01 → Employee01 —
 *   @ts-expect-error.
 * Compile-time: зайве поле у свіжому літералі викликає помилку, але сумісна змінна з додатковим
 *   полем приймається.
 * Критерій готовності: можеш пояснити, чому TypeScript може дозволити
 *   const contact: Contact01 = employee01, але це не видаляє department з реального employee01.
 */

type Contact01 = {
  id: string;
  name: string;
};

type Employee01 = Contact01 & {
  department: string;
  isActive: boolean;
};

function toContact01(source: Employee01): Contact01 {
  return {
    id: source.id,
    name: source.name,
  };
}

const employee01: Employee01 = {
  id: "e-1",
  name: "Ivan",
  department: "IT",
  isActive: true,
};

const result01 = toContact01(employee01);
assert.deepEqual(result01, { id: "e-1", name: "Ivan" });
assert.deepEqual(Object.keys(result01), ["id", "name"]);
assert.notStrictEqual(result01, employee01);

// #endregion

// #region 2. Excess Property Checking — безпечний вхідний DTO
/*
 * Ситуація:
 * Endpoint реєстрації приймає неперевірений JSON.
 * Клієнт може надіслати зайві поля, наприклад role: "admin".
 * Потрібно перевірити обов’язкові дані та сформувати новий об’єкт лише з дозволеними полями.
 *
 * Тип і сигнатура:
 * type RegisterAccountDto02 = {
 *   email: string;
 *   displayName: string;
 * };
 *
 * function parseRegistration02(input: unknown): RegisterAccountDto02 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * Приймай лише не-null об’єкт, який не є масивом.
 * Поля email і displayName мають бути рядками.
 * Після trim() обидва мають бути непорожніми.
 * Для цієї вправи достатньо спрощеної перевірки email: у нормалізованому значенні має бути один
 *   символ @, і перед ним та після нього мають бути непорожні частини без пробілів.
 * Це не повна RFC-перевірка адрес.
 * Поверни новий об’єкт із рівно двома полями: нормалізованими email та displayName.
 * Додаткові поля, включно з role, passwordHash чи isAdmin, можуть бути присутні у вхідному
 *   об’єкті, але не повинні переходити в результат.
 * За невалідних даних кидай new Error("Invalid registration payload").
 * Не використовуй any, безумовне as RegisterAccountDto02 або розповсюдження (...input) в
 *   результат.
 *
 * Очікувана поведінка:
 * parseRegistration02({
 *   email: "  user@example.com ",
 *   displayName: "  Ivan  ",
 *   role: "admin",
 * });
 * // { email: "user@example.com", displayName: "Ivan" }
 *
 * Тести та перевірки:
 * Валідні дані з пробілами; зайві поля не потрапляють у результат; результат — новий об’єкт.
 * Відхилити null, [], число, порожні рядки, email без @, a@@b, @b, a@ і невірні типи.
 * Compile-time: свіжий літерал RegisterAccountDto02 із role має помилку; змінна із сумісними
 *   полями та додатковим role може присвоюватися структурно.
 * Перевір, що вхідний об’єкт не змінюється.
 */

type RegisterAccountDto02 = {
  email: string;
  displayName: string;
};

function parseRegistration02(input: unknown): RegisterAccountDto02 {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new Error("Invalid registration payload");
  }

  const { email, displayName } = input as Record<string, unknown>;

  if (typeof email !== "string" || typeof displayName !== "string") {
    throw new Error("Invalid registration payload");
  }

  const trimmedEmail = email.trim();
  const trimmedDisplayName = displayName.trim();

  if (
    !trimmedEmail ||
    !trimmedDisplayName ||
    trimmedEmail.split("@").length !== 2 ||
    trimmedEmail.includes(" ")
  ) {
    throw new Error("Invalid registration payload");
  }

  return {
    email: trimmedEmail,
    displayName: trimmedDisplayName,
  };
}

assert.deepEqual(
  parseRegistration02({
    email: "  user@example.com ",
    displayName: "  Ivan  ",
  }),
  {
    email: "user@example.com",
    displayName: "Ivan",
  },
);

// #endregion

// #region 3. unknown замість as number — розбір порту
/*
 * Ситуація:
 * Порт сервера може прийти з process.env як рядок або з налаштувань як число.
 * Необхідно отримати безпечне число, а не приховувати помилки через as number.
 *
 * Сигнатури:
 * function isPort03(input: unknown): input is number {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function parsePort03(input: unknown): number {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Правила валідації:
 * Допустимий порт — ціле скінченне число від 1 до 65535 включно.
 * isPort03() приймає тільки вже числові значення; числові рядки для нього недопустимі.
 * parsePort03() додатково приймає рядки: перед перевіркою використовуй trim().
 * Після обрізання пробілів рядок повинен відповідати шаблону [1-9] і далі нуль або більше
 *   десяткових цифр.
 * Тобто "80" допустиме, а "080", "0", "3.5", "0x50", "+80", "1e3" — ні.
 * Відхиляй NaN, Infinity, -1, 65536, true, null, undefined, масиви та об’єкти.
 * Для невалідних даних кидай new Error("Invalid server port").
 * Не використовуй any, as number або подвійне приведення.
 * Після перевірки перетвори допустимий рядок на число звичайним JavaScript-перетворенням.
 *
 * Очікувана поведінка:
 * parsePort03(" 3000 "); // 3000
 * parsePort03(443);      // 443
 * isPort03(65535);       // true
 * isPort03("443");      // false
 * parsePort03("080");   // Error("Invalid server port")
 *
 * Тести та перевірки:
 * Границі 1 і 65535; рядки з зовнішніми пробілами; 443 як число; 0, 65536, дробові числа, NaN,
 *   нескінченності.
 * Рядки "", "0", "080", "1e3", "3.5", "0x50".
 * Type narrowing: у блоці if (isPort03(value)) змінна value повинна мати тип number.
 * Поясни, чому const port = process.env.PORT as unknown as number не розв’язує задачу.
 */

function isPort03(input: unknown): input is number {
  return (
    typeof input === "number" &&
    Number.isFinite(input) &&
    Number.isInteger(input) &&
    input >= 1 &&
    input <= 65535
  );
}

function parsePort03(input: unknown): number {
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!/^[1-9]\d*$/.test(trimmed)) {
      throw new Error("Invalid server port");
    }
    const port = Number(trimmed);
    if (!isPort03(port)) {
      throw new Error("Invalid server port");
    }
    return port;
  } else if (isPort03(input)) {
    return input;
  } else {
    throw new Error("Invalid server port");
  }
}

assert.strictEqual(parsePort03(" 3000 "), 3000);
assert.strictEqual(parsePort03(443), 443);
assert.strictEqual(isPort03(65535), true);
assert.strictEqual(isPort03("443"), false);
try {
  parsePort03("080");
} catch (e) {
  assert.strictEqual((e as Error).message, "Invalid server port");
}

// #endregion

// #region 4. Невідомий Webhook JSON — глибока runtime-перевірка
/*
 * Ситуація:
 * Зовнішня інтеграція надсилає повідомлення про оновлення АЗС.
 * Дані надходять як JSON-рядок і не є довіреними.
 *
 * Контракт:
 * type StationUpdateWebhook04 = {
 *   event: "station.updated";
 *   payload: {
 *     stationId: string;
 *     price: number;
 *     active: boolean;
 *   };
 * };
 *
 * function isStationUpdateWebhook04(
 *   value: unknown,
 * ): value is StationUpdateWebhook04 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function parseStationUpdateWebhook04(
 *   raw: string,
 * ): StationUpdateWebhook04 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * Type Guard має перевірити об’єкт верхнього рівня та вкладений payload: не null і не масив.
 * event повинен точно дорівнювати "station.updated".
 * stationId — непорожній рядок після trim() (для Type Guard достатньо перевірити непорожність;
 *   не змінюй вхідне значення).
 * price — скінченне число не менше 0.
 * active — строго boolean.
 * Додаткові поля в об’єкті дозволені; Type Guard не видаляє їх і не змінює вхідний об’єкт.
 * parseStationUpdateWebhook04() викликає JSON.parse(raw), трактує результат як unknown,
 *   використовує Guard і повертає перевірене значення.
 * Для некоректного JSON або структури кидай new Error("Invalid station webhook").
 * Без any, без безумовного as StationUpdateWebhook04 та без сторонньої бібліотеки валідації.
 *
 * Приклад:
 * const webhook04 = parseStationUpdateWebhook04(
 *   '{"event":"station.updated","payload":{' +
 *     '"stationId":"st-1","price":52.4,"active":true}}'
 * );
 * // webhook04.payload.price має тип number
 *
 * Тести та перевірки:
 * Валідний JSON; price: 0 дозволений; active: false дозволений.
 * Невірний event, відсутній payload, payload як масив/null, stationId: " ", price: "52",
 *   price: -1, active: "yes", зламаний JSON.
 * Type narrowing усередині if (isStationUpdateWebhook04(value)).
 * Додаткові поля можуть залишитися у вхідному об’єкті; поясни різницю між валідацією та
 *   очищенням DTO.
 */

type StationUpdateWebhook04 = {
  event: "station.updated";
  payload: {
    stationId: string;
    price: number;
    active: boolean;
  };
};

function isStationUpdateWebhook04(
  value: unknown,
): value is StationUpdateWebhook04 {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  if (obj.event !== "station.updated") {
    return false;
  }

  const payload = obj.payload;
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    return false;
  }

  const payloadObj = payload as Record<string, unknown>;

  const stationId = payloadObj.stationId;
  const price = payloadObj.price;
  const active = payloadObj.active;

  return (
    typeof stationId === "string" &&
    stationId.trim() !== "" &&
    typeof price === "number" &&
    Number.isFinite(price) &&
    price >= 0 &&
    typeof active === "boolean"
  );
}

function parseStationUpdateWebhook04(
  raw: string,
): StationUpdateWebhook04 {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Invalid station webhook");
  }

  if (!isStationUpdateWebhook04(parsed)) {
    throw new Error("Invalid station webhook");
  }

  return parsed;
}

const webhook04 = parseStationUpdateWebhook04(
  '{"event":"station.updated","payload":{' +
    '"stationId":"st-1","price":52.4,"active":true}}'
);
assert.strictEqual(webhook04.payload.price, 52.4);

// #endregion

// #region 5. Public DTO — типова безпека ≠ runtime-безпека
/*
 * Ситуація:
 * Сервіс отримує сутності користувачів із бази даних.
 * У JSON-відповідь не повинні потрапляти passwordHash та internalNote — навіть якщо TypeScript
 *   дозволяє структурне присвоєння.
 *
 * Типи та сигнатури:
 * type UserEntity05 = {
 *   id: string;
 *   email: string;
 *   role: "admin" | "viewer";
 *   isActive: boolean;
 *   passwordHash: string;
 *   internalNote: string | null;
 * };
 *
 * type PublicUserDto05 = Omit<
 *   UserEntity05,
 *   "passwordHash" | "internalNote"
 * >;
 *
 * function toPublicUser05(user: UserEntity05): PublicUserDto05 {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * function toPublicUsers05(
 *   users: readonly UserEntity05[],
 * ): PublicUserDto05[] {
 *   // Твоя реалізація
 *   throw new Error("Not implemented");
 * }
 *
 * Вимоги:
 * toPublicUser05() повинен явно створити новий об’єкт з id, email, role, isActive і тільки ними.
 * toPublicUsers05() повертає масив DTO у тому самому порядку, використовуючи ту саму логіку, що
 *   й toPublicUser05().
 * Не мутуй жодну сутність або вхідний масив; кожен DTO має бути новим посиланням.
 * Не використовуй as PublicUserDto05, return user, ...user у результаті або JSON-серіалізацію
 *   для приховування секретних полів.
 * У type-only файлі продемонструй, що структурне присвоєння
 *   const publicUser: PublicUserDto05 = entity компілюється, але не очищує об’єкт.
 *
 * Приклад:
 * const entity05: UserEntity05 = {
 *   id: "u-1", email: "u@example.com", role: "viewer",
 *   isActive: true, passwordHash: "HASH", internalNote: "private",
 * };
 *
 * const dto05 = toPublicUser05(entity05);
 * // { id: "u-1", email: "u@example.com", role: "viewer", isActive: true }
 *
 * Тести та перевірки:
 * Перевір Object.keys(dto05) і JSON.stringify(dto05) — секретні поля мають бути відсутні.
 * Нове посилання, незмінність оригіналу, масив із двох елементів, порожній масив, правильний
 *   порядок.
 * Compile-time: неправильний role та відсутність обов’язкового поля не компілюються.
 * Поясни, чому Omit сам по собі не забезпечує безпечну API-відповідь.
 */

type UserEntity05 = {
  id: string;
  email: string;
  role: "admin" | "viewer";
  isActive: boolean;
  passwordHash: string;
  internalNote: string | null;
};

type PublicUserDto05 = Omit<UserEntity05, "passwordHash" | "internalNote">;

function toPublicUser05(user: UserEntity05): PublicUserDto05 {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}

function toPublicUsers05(
  users: readonly UserEntity05[],
): PublicUserDto05[] {
  return users.map(toPublicUser05);
}

const entity05: UserEntity05 = {
  id: "u-1",
  email: "u@example.com",
  role: "viewer",
  isActive: true,
  passwordHash: "HASH",
  internalNote: "private",
};

const dto05 = toPublicUser05(entity05);
assert.deepEqual(dto05, {
  id: "u-1",
  email: "u@example.com",
  role: "viewer",
  isActive: true
});

// #endregion
