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

const employeeSnapshot01 = { ...employee01 };

const result01 = toContact01(employee01);
assert.deepEqual(result01, { id: "e-1", name: "Ivan" });
assert.deepEqual(Object.keys(result01), ["id", "name"]);
assert.notStrictEqual(result01, employee01);
assert.deepEqual(employee01, employeeSnapshot01);

// Employee01 → Contact01 works: Employee01 has every field of Contact01.
const contact01: Contact01 = employee01;
assert.equal(contact01.name, "Ivan");

// The assignment only changes the static type: department is still in the real object.
assert.equal("department" in contact01, true);
assert.deepEqual(Object.keys(contact01), ["id", "name", "department", "isActive"]);

// @ts-expect-error - Contact01 has no department and isActive, so it is not an Employee01
const employeeFromContact01: Employee01 = result01;

function greetContact01(contact: Contact01): string {
  return `Hello, ${contact.name}`;
}

// A fresh literal with an extra field is rejected by excess property checking...
// @ts-expect-error - department does not exist in type Contact01
greetContact01({ id: "c-1", name: "Olha", department: "HR" });

// ...but an existing variable with the same fields is accepted structurally.
const contactWithDepartment01 = { id: "c-1", name: "Olha", department: "HR" };
assert.equal(greetContact01(contactWithDepartment01), "Hello, Olha");

/*
 * Why `const contact: Contact01 = employee01` compiles but keeps department:
 * TypeScript types are structural and exist only at compile time. Employee01 has all fields
 * of Contact01, so the assignment is allowed, and contact01 is the same object as employee01
 * seen through a narrower type. Nothing runs to remove fields: to drop department you must
 * build a new object, as toContact01() does.
 */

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

  // Exactly one "@", with non-empty parts on both sides and no whitespace anywhere.
  const emailParts = trimmedEmail.split("@");

  if (
    !trimmedEmail ||
    !trimmedDisplayName ||
    emailParts.length !== 2 ||
    emailParts.some((part) => part === "") ||
    /\s/.test(trimmedEmail)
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

// Extra fields are allowed in the input but never reach the result.
const registrationInput02 = {
  email: "  admin@example.com ",
  displayName: " Root ",
  role: "admin",
  passwordHash: "HASH",
  isAdmin: true,
};
const registrationSnapshot02 = { ...registrationInput02 };
const registration02 = parseRegistration02(registrationInput02);

assert.deepEqual(registration02, { email: "admin@example.com", displayName: "Root" });
assert.deepEqual(Object.keys(registration02), ["email", "displayName"]);
assert.notStrictEqual(registration02, registrationInput02);
assert.deepEqual(registrationInput02, registrationSnapshot02);

const invalidRegistrations02: unknown[] = [
  null,
  [],
  42,
  "user@example.com",
  {},
  { email: "user@example.com" },
  { email: 42, displayName: "Ivan" },
  { email: "user@example.com", displayName: false },
  { email: "   ", displayName: "Ivan" },
  { email: "user@example.com", displayName: "   " },
  { email: "user.example.com", displayName: "Ivan" },
  { email: "a@@b", displayName: "Ivan" },
  { email: "@b", displayName: "Ivan" },
  { email: "a@", displayName: "Ivan" },
  { email: "us er@example.com", displayName: "Ivan" },
];

for (const input of invalidRegistrations02) {
  assert.throws(() => parseRegistration02(input), {
    message: "Invalid registration payload",
  });
}

const literalWithRole02: RegisterAccountDto02 = {
  email: "user@example.com",
  displayName: "Ivan",
  // @ts-expect-error - a fresh RegisterAccountDto02 literal cannot have role
  role: "admin",
};

// A variable with compatible fields and an extra role is assignable structurally.
const payloadWithRole02 = { email: "user@example.com", displayName: "Ivan", role: "admin" };
const structuralDto02: RegisterAccountDto02 = payloadWithRole02;
assert.equal("role" in structuralDto02, true);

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

// Boundaries and valid strings.
assert.strictEqual(parsePort03(1), 1);
assert.strictEqual(parsePort03(65535), 65535);
assert.strictEqual(parsePort03("1"), 1);
assert.strictEqual(parsePort03(" 65535\n"), 65535);
assert.strictEqual(parsePort03("80"), 80);

const invalidPorts03: unknown[] = [
  0,
  65536,
  -1,
  3.5,
  NaN,
  Infinity,
  -Infinity,
  "",
  "   ",
  "0",
  "080",
  "1e3",
  "3.5",
  "0x50",
  "+80",
  "65536",
  true,
  null,
  undefined,
  [80],
  { port: 80 },
];

for (const input of invalidPorts03) {
  assert.throws(() => parsePort03(input), { message: "Invalid server port" });
}

// isPort03 accepts only numbers, never numeric strings.
assert.strictEqual(isPort03(1), true);
assert.strictEqual(isPort03(0), false);
assert.strictEqual(isPort03(65536), false);
assert.strictEqual(isPort03(80.5), false);
assert.strictEqual(isPort03("80"), false);

// Type narrowing: inside the if, value is a number.
const portSetting03: unknown = 8080;
if (isPort03(portSetting03)) {
  const narrowedPort03: number = portSetting03;
  assert.strictEqual(narrowedPort03.toFixed(0), "8080");
}

// @ts-expect-error - without the guard, an unknown value is not a number
const unguardedPort03: number = portSetting03;

/*
 * Why `process.env.PORT as unknown as number` does not solve the task:
 * the double cast only silences the compiler. At runtime the value is still a string (or
 * undefined), so "080", "abc" or a missing variable pass through unchecked, and code that
 * expects a number gets a string. A real check has to run at runtime, as parsePort03() does.
 */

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
const webhookPrice04: number = webhook04.payload.price;
assert.strictEqual(webhookPrice04, 52.4);

// price: 0 and active: false are valid values.
assert.deepEqual(
  parseStationUpdateWebhook04(
    '{"event":"station.updated","payload":{"stationId":"st-2","price":0,"active":false}}',
  ),
  { event: "station.updated", payload: { stationId: "st-2", price: 0, active: false } },
);

const invalidWebhooks04 = [
  '{"event":"station.deleted","payload":{"stationId":"st-1","price":1,"active":true}}',
  '{"event":"station.updated"}',
  '{"event":"station.updated","payload":[]}',
  '{"event":"station.updated","payload":null}',
  '{"event":"station.updated","payload":{"stationId":" ","price":1,"active":true}}',
  '{"event":"station.updated","payload":{"stationId":"st-1","price":"52","active":true}}',
  '{"event":"station.updated","payload":{"stationId":"st-1","price":-1,"active":true}}',
  '{"event":"station.updated","payload":{"stationId":"st-1","price":1,"active":"yes"}}',
  "[]",
  "null",
  '{"event":"station.updated",',
];

for (const raw of invalidWebhooks04) {
  assert.throws(() => parseStationUpdateWebhook04(raw), {
    message: "Invalid station webhook",
  });
}

// The guard narrows unknown, and extra fields stay in the input object.
const webhookWithExtras04: unknown = JSON.parse(
  '{"event":"station.updated","source":"partner-api",' +
    '"payload":{"stationId":" st-3 ","price":10,"active":true,"fuel":"A95"}}',
);

// Before the guard (the else branch below never returns, so TS narrows after the if).
// @ts-expect-error - without the guard, unknown has no payload property
const unguardedPayload04 = () => webhookWithExtras04.payload;

if (isStationUpdateWebhook04(webhookWithExtras04)) {
  const stationId04: string = webhookWithExtras04.payload.stationId;
  assert.strictEqual(stationId04, " st-3 ");
  assert.equal("source" in webhookWithExtras04, true);
  assert.equal("fuel" in webhookWithExtras04.payload, true);
} else {
  assert.fail("A valid webhook with extra fields must pass the guard");
}

/*
 * Validation vs DTO cleaning:
 * validation answers "does this value match the contract?" and keeps the object as it is,
 * extra fields included (here: source, fuel, and the untrimmed stationId). Cleaning builds a
 * new object with only the allowed fields in a normalized form. Before passing data further
 * (storing or returning it), you usually do both: validate, then map to a clean DTO.
 */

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

// The secret fields are absent at runtime, not only in the type.
assert.deepEqual(Object.keys(dto05), ["id", "email", "role", "isActive"]);
assert.equal(JSON.stringify(dto05).includes("passwordHash"), false);
assert.equal(JSON.stringify(dto05).includes("internalNote"), false);
assert.equal(JSON.stringify(dto05).includes("HASH"), false);

// New reference, and the entity is not mutated.
assert.notStrictEqual(dto05, entity05);
assert.equal(entity05.passwordHash, "HASH");
assert.equal(entity05.internalNote, "private");

const admin05: UserEntity05 = {
  id: "u-2",
  email: "admin@example.com",
  role: "admin",
  isActive: false,
  passwordHash: "HASH-2",
  internalNote: null,
};

const users05: readonly UserEntity05[] = [admin05, entity05];
const dtos05 = toPublicUsers05(users05);

assert.equal(dtos05.length, 2);
assert.deepEqual(
  dtos05.map((dto) => dto.id),
  ["u-2", "u-1"],
);
assert.equal(JSON.stringify(dtos05).includes("HASH"), false);
assert.notStrictEqual(dtos05[0], admin05);
assert.deepEqual(users05, [admin05, entity05]);
assert.deepEqual(toPublicUsers05([]), []);

// Structural assignment compiles, but it does not clean the object.
const publicUser05: PublicUserDto05 = entity05;
assert.equal("passwordHash" in publicUser05, true);
assert.equal(JSON.stringify(publicUser05).includes("HASH"), true);

const wrongRole05: PublicUserDto05 = {
  id: "u-3",
  email: "x@example.com",
  // @ts-expect-error - "owner" is not a valid role
  role: "owner",
  isActive: true,
};

// @ts-expect-error - isActive is required in PublicUserDto05
const missingField05: PublicUserDto05 = { id: "u-4", email: "y@example.com", role: "viewer" };

/*
 * Why Omit alone does not make an API response safe:
 * Omit only removes keys from the type. Thanks to structural typing, a full UserEntity05 is
 * still assignable to PublicUserDto05, so `return user` compiles, and JSON.stringify then sends
 * passwordHash and internalNote to the client. Safety needs a runtime step that builds a new
 * object with only the public fields, as toPublicUser05() does.
 */

// #endregion
