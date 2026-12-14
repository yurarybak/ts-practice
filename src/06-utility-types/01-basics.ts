import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 1 — Базові Utility Types

// #region 1. Partial — оновлення налаштувань
/*
 * type SettingsPatch01 = Partial<ProfileSettings01>
 *
 * Створи ProfileSettings01 із theme: 'light' | 'dark', language: string, notifications: boolean,
 *   fontSize: number.
 * Створи SettingsPatch01 через Partial.
 * Реалізуй updateSettings01(settings: ProfileSettings01, changes: SettingsPatch01):
 *   ProfileSettings01.
 * Повертай новий об'єкт без зміни оригіналу.
 *
 * Що перевірити:
 * Оновлення одного та двох полів, порожні changes, нове посилання, незмінність оригіналу.
 * Неправильний fontSize через @ts-expect-error.
 */

type ProfileSettings01 = {
  theme: "light" | "dark";
  language: string;
  notifications: boolean;
  fontSize: number;
};

type SettingsPatch01 = Partial<ProfileSettings01>;

function updateSettings01(
  settings: ProfileSettings01,
  changes: SettingsPatch01,
): ProfileSettings01 {
  return {
    ...settings,
    ...changes,
  };
}

const settings01: ProfileSettings01 = {
  theme: "light",
  language: "uk",
  notifications: true,
  fontSize: 14,
};

// one field
assert.deepEqual(updateSettings01(settings01, { theme: "dark" }), {
  theme: "dark",
  language: "uk",
  notifications: true,
  fontSize: 14,
});

// two fields
assert.deepEqual(
  updateSettings01(settings01, { language: "en", fontSize: 16 }),
  {
    theme: "light",
    language: "en",
    notifications: true,
    fontSize: 16,
  },
);

// empty changes: same content, but a new reference
const unchangedSettings01 = updateSettings01(settings01, {});
assert.deepEqual(unchangedSettings01, settings01);
assert.notEqual(unchangedSettings01, settings01);

// original is not mutated
assert.deepEqual(settings01, {
  theme: "light",
  language: "uk",
  notifications: true,
  fontSize: 14,
});

// @ts-expect-error - Type 'string' is not assignable to type 'number'.
updateSettings01(settings01, { fontSize: "16" });

// #endregion

// #region 2. Required — повна конфігурація
/*
 * type ResolvedGatewayConfig02 = Required<GatewayConfig02>
 *
 * Створи GatewayConfig02 з необов'язковими host?: string, port?: number, ssl?: boolean,
 *   timeout?: number.
 * Реалізуй resolveGatewayConfig02(), яка заповнює значення за замовчуванням: localhost, 3000,
 *   false, 5000.
 *
 * Що перевірити:
 * Порожня, часткова та повна конфігурація, ssl=false, timeout=0 (не замінювати).
 * Негативний тест відсутнього обов'язкового поля ResolvedGatewayConfig02.
 */

type GatewayConfig02 = {
  host?: string;
  port?: number;
  ssl?: boolean;
  timeout?: number;
};

type ResolvedGatewayConfig02 = Required<GatewayConfig02>;

function resolveGatewayConfig02(
  config: GatewayConfig02,
): ResolvedGatewayConfig02 {
  return {
    host: config.host ?? "localhost",
    port: config.port ?? 3000,
    ssl: config.ssl ?? false,
    timeout: config.timeout ?? 5000,
  };
}

// empty config: all defaults
assert.deepEqual(resolveGatewayConfig02({}), {
  host: "localhost",
  port: 3000,
  ssl: false,
  timeout: 5000,
});

// partial config: given values kept, the rest filled with defaults
assert.deepEqual(resolveGatewayConfig02({ host: "api.local", port: 8080 }), {
  host: "api.local",
  port: 8080,
  ssl: false,
  timeout: 5000,
});

// full config: nothing replaced
assert.deepEqual(
  resolveGatewayConfig02({
    host: "api.local",
    port: 443,
    ssl: true,
    timeout: 10000,
  }),
  {
    host: "api.local",
    port: 443,
    ssl: true,
    timeout: 10000,
  },
);

// falsy values must not be replaced by defaults
assert.equal(resolveGatewayConfig02({ ssl: false }).ssl, false);
assert.equal(resolveGatewayConfig02({ timeout: 0 }).timeout, 0);

// @ts-expect-error - Property 'timeout' is missing in type, but required in ResolvedGatewayConfig02.
const incompleteGatewayConfig02: ResolvedGatewayConfig02 = {
  host: "localhost",
  port: 3000,
  ssl: false,
};

// #endregion

// #region 3. Readonly — незмінні дані
/*
 * type ReadonlyWarehouseItem03 = Readonly<WarehouseItem03>
 *
 * Створи WarehouseItem03 із id:string, name:string, quantity:number, metadata:{location:string}.
 * Створи ReadonlyWarehouseItem03 та продемонструй, що зовнішні поля захищені,
 *   але вкладений об'єкт залишається змінюваним.
 *
 * Що перевірити:
 * Читання полів, заборона змін id/quantity через @ts-expect-error,
 *   дозволена зміна metadata.location.
 * Поясни shallow readonly.
 * Негативні тести не запускай.
 */

type WarehouseItem03 = {
  id: string;
  name: string;
  quantity: number;
  metadata: { location: string };
};

type ReadonlyWarehouseItem03 = Readonly<WarehouseItem03>;

const warehouseItem03: ReadonlyWarehouseItem03 = {
  id: "1",
  name: "Name",
  quantity: 10,
  metadata: {
    location: "Test",
  },
};

assert.equal(warehouseItem03.id, "1");
assert.equal(warehouseItem03.name, "Name");
assert.equal(warehouseItem03.quantity, 10);
assert.equal(warehouseItem03.metadata.location, "Test");

// Negative tests: compile-time only. Readonly does not exist at runtime,
// so this function is never called (otherwise it would really mutate the object).
function readonlyNegativeTests03(item: ReadonlyWarehouseItem03) {
  // @ts-expect-error - Error: Cannot assign to 'id' because it is a read-only property.
  item.id = "2";

  // @ts-expect-error - Error: Cannot assign to 'quantity' because it is a read-only property.
  item.quantity = 20;
}

// Readonly<T> is shallow: only top-level properties become readonly.
// `metadata` itself can't be reassigned, but the nested object it points to
// is still a plain mutable { location: string }.
warehouseItem03.metadata.location = "Test1";
assert.equal(warehouseItem03.metadata.location, "Test1");

// the outer fields stay untouched
assert.equal(warehouseItem03.id, "1");
assert.equal(warehouseItem03.quantity, 10);

// #endregion

// #region 4. Pick — публічний профіль
/*
 * type PublicStaff04 = Pick<StaffRecord04, 'id' | 'fullName' | 'department'>
 *
 * Створи StaffRecord04 із id, fullName, email, salary, department, passwordHash.
 * Реалізуй toPublicStaff04(staff), яка фізично формує новий об'єкт тільки з дозволеними полями.
 *
 * Що перевірити:
 * Точний результат через assert.deepEqual, відсутність email/salary/passwordHash через Object.hasOwn,
 *   незмінність оригіналу, негативний тест звернення до salary.
 */

type StaffRecord04 = {
  id: string;
  fullName: string;
  email: string;
  salary: number;
  department: string;
  passwordHash: string;
};

type PublicStaff04 = Pick<StaffRecord04, "id" | "fullName" | "department">;

function toPublicStaff04(staff: StaffRecord04): PublicStaff04 {
  return {
    id: staff.id,
    fullName: staff.fullName,
    department: staff.department,
  };
}

const staff: StaffRecord04 = {
  id: "1",
  fullName: "Test Name",
  email: "test@test.com",
  salary: 1000,
  department: "Test department",
  passwordHash: "123235467gfgttyjt",
};

const publicStaff04 = toPublicStaff04(staff);

assert.deepEqual(publicStaff04, {
  id: "1",
  fullName: "Test Name",
  department: "Test department",
});

// private fields are physically absent
assert.equal(Object.hasOwn(publicStaff04, "email"), false);
assert.equal(Object.hasOwn(publicStaff04, "salary"), false);
assert.equal(Object.hasOwn(publicStaff04, "passwordHash"), false);

// original is not mutated
assert.deepEqual(staff, {
  id: "1",
  fullName: "Test Name",
  email: "test@test.com",
  salary: 1000,
  department: "Test department",
  passwordHash: "123235467gfgttyjt",
});

// @ts-expect-error - Property 'salary' does not exist on type 'PublicStaff04'.
publicStaff04.salary;

// #endregion

// #region 5. Omit — безпечна API-сесія
/*
 * type SafeSession05 = Omit<SessionRecord05, 'accessToken' | 'refreshToken'>
 *
 * Створи SessionRecord05 з sessionId, accessToken, refreshToken, expiresAt:Date, deviceName.
 * Реалізуй sanitizeSession05(session), яка реально видаляє обидва токени з результату.
 *
 * Що перевірити:
 * Відсутність обох токенів, збереження решти полів і Date, незмінність оригіналу,
 *   Object.hasOwn та перевірка JSON.stringify.
 */

type SessionRecord05 = {
  sessionId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  deviceName: string;
};

type SafeSession05 = Omit<SessionRecord05, "accessToken" | "refreshToken">;

function sanitizeSession05(session: SessionRecord05): SafeSession05 {
  return {
    sessionId: session.sessionId,
    expiresAt: session.expiresAt,
    deviceName: session.deviceName,
  };
}

const expiresAt = new Date();

const session: SessionRecord05 = {
  sessionId: "1",
  accessToken: "1231qwe",
  refreshToken: "5676567",
  expiresAt,
  deviceName: "DELL",
};

const safeSession05 = sanitizeSession05(session);

assert.deepEqual(safeSession05, {
  sessionId: "1",
  expiresAt,
  deviceName: "DELL",
});

// both tokens are physically removed
assert.equal(Object.hasOwn(safeSession05, "accessToken"), false);
assert.equal(Object.hasOwn(safeSession05, "refreshToken"), false);

// Date is kept as a Date
assert.ok(safeSession05.expiresAt instanceof Date);
assert.equal(safeSession05.expiresAt.getTime(), expiresAt.getTime());

// tokens don't leak into JSON
const safeSessionJson05 = JSON.stringify(safeSession05);
assert.equal(safeSessionJson05.includes("accessToken"), false);
assert.equal(safeSessionJson05.includes("refreshToken"), false);
assert.equal(safeSessionJson05.includes("1231qwe"), false);
assert.equal(safeSessionJson05.includes("5676567"), false);

// original is not mutated
assert.deepEqual(session, {
  sessionId: "1",
  accessToken: "1231qwe",
  refreshToken: "5676567",
  expiresAt,
  deviceName: "DELL",
});

// #endregion
