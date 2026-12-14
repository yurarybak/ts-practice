import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 1 — Основи

// #region 1. Ролі користувачів
/*
 * Базова · as const, typeof, type guard
 *
 * Мета
 * Навчитися отримувати Union Type з readonly-масиву та перевіряти зовнішні значення через
 *   Type Guard.
 *
 * 1. Початкові дані
 * const ACCOUNT_ROLES_01 = ["admin", "editor", "viewer"] as const;
 * Створи тип AccountRole01 автоматично зі значень масиву.
 * Не записуй Union вручну.
 *
 * type AccountRole01 = /* твоя реалізація *\/;
 *
 * function isAccountRole01(value: unknown): value is AccountRole01 {
 *   // твоя реалізація
 * }
 *
 * 2. Вимоги до функції
 * Приймай значення типу unknown.
 * Повертай true лише для точних рядків "admin", "editor", "viewer".
 * Не використовуй any.
 * Перевірка має працювати під час виконання JavaScript, не лише у TypeScript.
 *
 * 3. Очікувана поведінка
 * isAccountRole01("admin");   // true
 * isAccountRole01("editor");  // true
 * isAccountRole01("owner");   // false
 * isAccountRole01(123);       // false
 * isAccountRole01(null);      // false
 *
 * 4. Перевірки
 * Усі 3 правильні ролі дають true.
 * Невідомий рядок, число, null, undefined дають false.
 * Після if (isAccountRole01(value)) змінна value звужується до AccountRole01.
 * ACCOUNT_ROLES_01.push("owner") дає compile-time помилку.
 * Присвоєння "owner" змінній AccountRole01 дає compile-time помилку.
 */

const ACCOUNT_ROLES_01 = ["admin", "editor", "viewer"] as const;
type AccountRole01 = (typeof ACCOUNT_ROLES_01)[number];

function isAccountRole01(value: unknown): value is AccountRole01 {
  return (
    typeof value === "string" &&
    ACCOUNT_ROLES_01.includes(value as AccountRole01)
  );
}

// All 3 valid roles
assert.equal(isAccountRole01("admin"), true);
assert.equal(isAccountRole01("editor"), true);
assert.equal(isAccountRole01("viewer"), true);

// Unknown strings and non-strings
const invalidRoles01: unknown[] = [
  "owner",
  "Admin",
  " admin",
  "",
  123,
  null,
  undefined,
  true,
  {},
  ["admin"],
];
for (const value of invalidRoles01) {
  assert.equal(isAccountRole01(value), false, `${String(value)} is not a role`);
}

// Narrowing: the value comes from outside, so its type is unknown
const externalRole01 = JSON.parse('"editor"') as unknown;

// @ts-expect-error - without the guard, unknown is not assignable to AccountRole01
const unguardedRole01: AccountRole01 = externalRole01;
void unguardedRole01;

if (isAccountRole01(externalRole01)) {
  const guardedRole01: AccountRole01 = externalRole01;
  assert.equal(guardedRole01, "editor");
} else {
  assert.fail("'editor' must pass isAccountRole01");
}

// @ts-expect-error - "owner" is not a member of AccountRole01
const ownerRole01: AccountRole01 = "owner";
void ownerRole01;

// Never called: it would mutate the array at runtime
function compileTimeChecks01(): void {
  // @ts-expect-error - ACCOUNT_ROLES_01 is a readonly tuple, it has no push()
  ACCOUNT_ROLES_01.push("owner");
}
void compileTimeChecks01;

// #endregion

// #region 2. Статуси заявок
/*
 * Базова · as const, keyof, business rules
 *
 * Мета
 * Отримати Union зі значень об'єкта та реалізувати просте бізнес-правило.
 *
 * 1. Початкові дані
 * const TICKET_STATUSES_02 = {
 *   CREATED: "created",
 *   IN_PROGRESS: "in_progress",
 *   RESOLVED: "resolved",
 *   CLOSED: "closed",
 * } as const;
 * Без дублювання рядків створи:
 *
 * type TicketStatus02 = /* твоя реалізація *\/;
 *
 * function canCloseTicket02(status: TicketStatus02): boolean {
 *   // твоя реалізація
 * }
 *
 * 2. Бізнес-правило
 * Заявку можна закрити лише зі статусу "resolved".
 * Будь-який інший допустимий статус повертає false.
 *
 * 3. Очікувана поведінка
 * canCloseTicket02("created");      // false
 * canCloseTicket02("in_progress");  // false
 * canCloseTicket02("resolved");     // true
 * canCloseTicket02("closed");       // false
 *
 * 4. Перевірки
 * Усі 4 статуси перевірені.
 * TicketStatus02 отриманий через typeof, keyof та Indexed Access Type.
 * "unknown" не можна передати в canCloseTicket02 (compile-time).
 * TICKET_STATUSES_02.CREATED = "other" заборонено (compile-time).
 * Логіка працює незалежно від імені поля константи (RESOLVED тощо).
 */

const TICKET_STATUSES_02 = {
  CREATED: "created",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
} as const;

type TicketStatus02 =
  (typeof TICKET_STATUSES_02)[keyof typeof TICKET_STATUSES_02];

function canCloseTicket02(status: TicketStatus02): boolean {
  return status === TICKET_STATUSES_02.RESOLVED;
}

// All 4 statuses
assert.equal(canCloseTicket02("created"), false);
assert.equal(canCloseTicket02("in_progress"), false);
assert.equal(canCloseTicket02("resolved"), true);
assert.equal(canCloseTicket02("closed"), false);

// Exactly one status, "resolved", can be closed: going through the values
// of the constant, not its field names
const statusValues02: TicketStatus02[] = Object.values(TICKET_STATUSES_02);
assert.equal(statusValues02.length, 4);
assert.deepEqual(statusValues02.filter(canCloseTicket02), ["resolved"]);

// TicketStatus02 holds exactly the 4 values
const allStatuses02: Record<TicketStatus02, true> = {
  created: true,
  in_progress: true,
  resolved: true,
  closed: true,
};
void allStatuses02;

// @ts-expect-error - "unknown" is not a TicketStatus02
canCloseTicket02("unknown");

// @ts-expect-error - the key CREATED is not a TicketStatus02, only its value is
const keyAsStatus02: TicketStatus02 = "CREATED";
void keyAsStatus02;

// Never called: it would mutate the object at runtime
function compileTimeChecks02(): void {
  // @ts-expect-error - as const makes every field readonly
  TICKET_STATUSES_02.CREATED = "other";
}
void compileTimeChecks02;

// #endregion

// #region 3. HTTP-конфігурація
/*
 * Базова · satisfies, configuration, http
 *
 * Мета
 * Навчитися перевіряти конфігурацію через satisfies та використовувати її у функції.
 *
 * 1. Контракт
 * type HttpConfig03 = {
 *   host: string;
 *   port: number;
 *   ssl: boolean;
 *   timeoutMs: number;
 * };
 * Створи HTTP_CONFIG_03 із даними:
 *
 * {
 *   host: "localhost",
 *   port: 3000,
 *   ssl: false,
 *   timeoutMs: 5000,
 * }
 * Обов'язково: satisfies HttpConfig03, не анотація : HttpConfig03 і не приведення as HttpConfig03.
 *
 * 2. Функція
 * function buildHttpAddress03(config: HttpConfig03): string {
 *   // твоя реалізація
 * }
 * Формуй рядок http://<host>:<port> або https://<host>:<port> відповідно до ssl.
 *
 * 3. Очікувана поведінка
 * buildHttpAddress03(HTTP_CONFIG_03);
 * // "http://localhost:3000"
 *
 * buildHttpAddress03({
 *   host: "example.com", port: 443, ssl: true, timeoutMs: 10000,
 * });
 * // "https://example.com:443"
 *
 * 4. Перевірки
 * HTTP та HTTPS, різні host і port.
 * Конфігурація відповідає типу HttpConfig03.
 * port: "3000" спричиняє compile-time помилку.
 * Відсутність timeoutMs спричиняє compile-time помилку.
 * Зайве поле retries у свіжому об'єктному літералі з satisfies HttpConfig03 дає помилку.
 * Для цієї вправи не потрібно перевіряти коректність DNS, портів або IPv6: задача про типи й
 *   формування рядка.
 */

type HttpConfig03 = {
  host: string;
  port: number;
  ssl: boolean;
  timeoutMs: number;
};

const HTTP_CONFIG_03 = {
  host: "localhost",
  port: 3000,
  ssl: false,
  timeoutMs: 5000,
} satisfies HttpConfig03;

function buildHttpAddress03(config: HttpConfig03): string {
  const protocol = config.ssl ? "https" : "http";
  return `${protocol}://${config.host}:${config.port}`;
}

// HTTP and HTTPS, different hosts and ports
assert.equal(buildHttpAddress03(HTTP_CONFIG_03), "http://localhost:3000");
assert.equal(
  buildHttpAddress03({
    host: "example.com",
    port: 443,
    ssl: true,
    timeoutMs: 10000,
  }),
  "https://example.com:443",
);
assert.equal(
  buildHttpAddress03({
    host: "127.0.0.1",
    port: 8080,
    ssl: false,
    timeoutMs: 1000,
  }),
  "http://127.0.0.1:8080",
);
assert.equal(
  buildHttpAddress03({ ...HTTP_CONFIG_03, ssl: true }),
  "https://localhost:3000",
);

// The config matches HttpConfig03
const typedConfig03: HttpConfig03 = HTTP_CONFIG_03;
assert.equal(typedConfig03.timeoutMs, 5000);

const badPort03 = {
  host: "localhost",
  // @ts-expect-error - port must be a number, not a string
  port: "3000",
  ssl: false,
  timeoutMs: 5000,
} satisfies HttpConfig03;
void badPort03;

const missingTimeout03 = {
  host: "localhost",
  port: 3000,
  ssl: false,
  // @ts-expect-error - timeoutMs is required by HttpConfig03
} satisfies HttpConfig03;
void missingTimeout03;

const extraField03 = {
  host: "localhost",
  port: 3000,
  ssl: false,
  timeoutMs: 5000,
  // @ts-expect-error - retries is not part of HttpConfig03
  retries: 3,
} satisfies HttpConfig03;
void extraField03;

// #endregion

// #region 4. Маршрути API
/*
 * Середня · as const, satisfies, Record, template literals
 *
 * Мета
 * Поєднати as const, satisfies, Record та Template Literal Types, зберігши точні рядки маршрутів.
 *
 * 1. Контракт
 * type RouteName04 = "users" | "products" | "health";
 * Створи SERVICE_ROUTES_04 з такими значеннями:
 *
 * Ключ      Шлях
 * users     /api/users
 * products  /api/products
 * health    /api/health
 * Використай конструкцію:
 *
 * // після об'єкта
 * as const satisfies Record<RouteName04, `/api/${string}`>
 *
 * 2. Типи та функція
 * Отримай Union усіх точних значень без ручного дублювання:
 *
 * type RoutePath04 = /* через typeof SERVICE_ROUTES_04 *\/;
 *
 * function getRoute04(name: RouteName04): RoutePath04 {
 *   // твоя реалізація
 * }
 *
 * 3. Очікувана поведінка
 * getRoute04("users");     // "/api/users"
 * getRoute04("products");  // "/api/products"
 * getRoute04("health");    // "/api/health"
 *
 * 4. Перевірки
 * Усі 3 маршрути повертаються правильно.
 * RoutePath04 — точний Union трьох літералів, не string.
 * Невідомий ключ "orders" заборонено.
 * Значення без /api/ заборонено контрактом.
 * Пропущений health і зайвий other дають compile-time помилки.
 * Спроба переприсвоїти SERVICE_ROUTES_04.users заборонена.
 */

type RouteName04 = "users" | "products" | "health";

const SERVICE_ROUTES_04 = {
  users: "/api/users",
  products: "/api/products",
  health: "/api/health",
} as const satisfies Record<RouteName04, `/api/${string}`>;

type RoutePath04 = (typeof SERVICE_ROUTES_04)[keyof typeof SERVICE_ROUTES_04];

function getRoute04(name: RouteName04): RoutePath04 {
  return SERVICE_ROUTES_04[name];
}

// All 3 routes
assert.equal(getRoute04("users"), "/api/users");
assert.equal(getRoute04("products"), "/api/products");
assert.equal(getRoute04("health"), "/api/health");

// RoutePath04 is the exact union of 3 literals, not string
const exactRoute04: "/api/users" | "/api/products" | "/api/health" =
  getRoute04("users");
void exactRoute04;

// @ts-expect-error - "/api/orders" fits `/api/${string}`, but not RoutePath04
const ordersRoute04: RoutePath04 = "/api/orders";
void ordersRoute04;

const someString04: string = "/api/users";
// @ts-expect-error - a plain string is wider than RoutePath04
const widenedRoute04: RoutePath04 = someString04;
void widenedRoute04;

// @ts-expect-error - "orders" is not a RouteName04
getRoute04("orders");

const badPrefix04 = {
  // @ts-expect-error - every path must start with /api/
  users: "/users",
  products: "/api/products",
  health: "/api/health",
} as const satisfies Record<RouteName04, `/api/${string}`>;
void badPrefix04;

const missingHealth04 = {
  users: "/api/users",
  products: "/api/products",
  // @ts-expect-error - health is missing
} as const satisfies Record<RouteName04, `/api/${string}`>;
void missingHealth04;

const extraRoute04 = {
  users: "/api/users",
  products: "/api/products",
  health: "/api/health",
  // @ts-expect-error - other is not a RouteName04
  other: "/api/other",
} as const satisfies Record<RouteName04, `/api/${string}`>;
void extraRoute04;

// Never called: it would mutate the object at runtime
function compileTimeChecks04(): void {
  // @ts-expect-error - as const makes users readonly
  SERVICE_ROUTES_04.users = "/api/users";
}
void compileTimeChecks04;

// #endregion

// #region 5. RBAC та дозволи
/*
 * Середня · as const, satisfies, Record, rbac
 *
 * Мета
 * Побудувати типобезпечну таблицю RBAC-прав для backend.
 *
 * 1. Початкові типи
 * type Role05 = "admin" | "manager" | "viewer";
 *
 * const PERMISSIONS_05 = [
 *   "users.read",
 *   "users.create",
 *   "users.update",
 *   "users.delete",
 * ] as const;
 *
 * type Permission05 = /* тип елемента PERMISSIONS_05 *\/;
 *
 * 2. Таблиця доступів
 * Створи ROLE_PERMISSIONS_05 на основі правила:
 *
 * Роль     Дозволи
 * admin    read, create, update, delete
 * manager  read, create, update
 * viewer   read
 * Усі назви дозволів мають префікс users..
 * Перевіряй таблицю через:
 *
 * as const satisfies Record<Role05, readonly Permission05[]>
 *
 * 3. Функція
 * function hasPermission05(
 *   role: Role05,
 *   permission: Permission05,
 * ): boolean {
 *   // твоя реалізація
 * }
 * Не змінюй вихідні масиви.
 * Якщо includes() скаржиться на вузький tuple-тип, можеш надати локальному посиланню сумісний
 *   тип readonly Permission05[] — не використовуй as any.
 *
 * 4. Очікувана поведінка
 * hasPermission05("admin", "users.delete");   // true
 * hasPermission05("manager", "users.delete"); // false
 * hasPermission05("viewer", "users.read");    // true
 * hasPermission05("viewer", "users.update");  // false
 *
 * 5. Перевірки
 * Усі 3 ролі × 4 дозволи = 12 перевірок.
 * Невідомий permission і невідома роль дають compile-time помилки.
 * Пропущена роль у таблиці дає помилку.
 * Спроба push() в константні списки заборонена.
 * Функція не змінює ROLE_PERMISSIONS_05.
 */

type Role05 = "admin" | "manager" | "viewer";

const PERMISSIONS_05 = [
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
] as const;

type Permission05 = (typeof PERMISSIONS_05)[number];

const ROLE_PERMISSIONS_05 = {
  admin: [
    "users.read",
    "users.create",
    "users.update",
    "users.delete",
  ] as const,
  manager: ["users.read", "users.create", "users.update"] as const,
  viewer: ["users.read"] as const,
} as const satisfies Record<Role05, readonly Permission05[]>;

function hasPermission05(role: Role05, permission: Permission05): boolean {
  const permissions = ROLE_PERMISSIONS_05[role] as readonly Permission05[];
  return permissions.includes(permission);
}

// Snapshot before the first call, to prove the function changes nothing
const rolePermissionsBefore05 = structuredClone(ROLE_PERMISSIONS_05);

// 3 roles × 4 permissions = 12 checks
const expectedAccess05: Record<Role05, Record<Permission05, boolean>> = {
  admin: {
    "users.read": true,
    "users.create": true,
    "users.update": true,
    "users.delete": true,
  },
  manager: {
    "users.read": true,
    "users.create": true,
    "users.update": true,
    "users.delete": false,
  },
  viewer: {
    "users.read": true,
    "users.create": false,
    "users.update": false,
    "users.delete": false,
  },
};

const roles05: Role05[] = ["admin", "manager", "viewer"];
let accessChecks05 = 0;
for (const role of roles05) {
  for (const permission of PERMISSIONS_05) {
    assert.equal(
      hasPermission05(role, permission),
      expectedAccess05[role][permission],
      `${role} / ${permission}`,
    );
    accessChecks05++;
  }
}
assert.equal(accessChecks05, 12);

// The function did not change the table or the permissions list
assert.deepEqual(ROLE_PERMISSIONS_05, rolePermissionsBefore05);
assert.deepEqual(PERMISSIONS_05, [
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
]);

// @ts-expect-error - "users.export" is not a Permission05
hasPermission05("admin", "users.export");

const missingRole05 = {
  admin: ["users.read", "users.create", "users.update", "users.delete"],
  manager: ["users.read", "users.create", "users.update"],
  // @ts-expect-error - viewer is missing
} as const satisfies Record<Role05, readonly Permission05[]>;
void missingRole05;

const unknownPermissionInTable05 = {
  admin: ["users.read", "users.create", "users.update", "users.delete"],
  manager: ["users.read", "users.create", "users.update"],
  // @ts-expect-error - "users.export" is not a Permission05
  viewer: ["users.export"],
} as const satisfies Record<Role05, readonly Permission05[]>;
void unknownPermissionInTable05;

// Never called: these would throw or mutate the constants at runtime
function compileTimeChecks05(): void {
  // @ts-expect-error - "guest" is not a Role05
  hasPermission05("guest", "users.read");

  // @ts-expect-error - PERMISSIONS_05 is a readonly tuple, it has no push()
  PERMISSIONS_05.push("users.export");

  // @ts-expect-error - role lists in the table are readonly tuples too
  ROLE_PERMISSIONS_05.viewer.push("users.delete");
}
void compileTimeChecks05;

// #endregion
