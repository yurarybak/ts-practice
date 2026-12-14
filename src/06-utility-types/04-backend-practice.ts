import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 4 — Backend практика

// #region 16. DTO-конструктор через Utility Types
/*
 * CreateMemberDto16, UpdateMemberDto16, PublicMemberDto16
 *
 * Створи MemberEntity16 з id, firstName, lastName, email, passwordHash, isActive, createdAt.
 * Побудуй Create DTO через Pick, Update DTO через Partial+Pick, Public DTO через Omit.
 * Реалізуй createMember16() та toPublicMember16().
 *
 * Що перевірити:
 * Створення сутності, частковий update-контракт, відсутність passwordHash у результаті,
 *   неможливість передати id у Update DTO, createdAt.
 * Для генерації можна використовувати тестові значення.
 */

type MemberEntity16 = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  isActive: boolean;
  createdAt: Date;
};

type CreateMemberDto16 = Pick<
  MemberEntity16,
  "firstName" | "lastName" | "email"
>;

type UpdateMemberDto16 = Partial<
  Pick<MemberEntity16, "firstName" | "lastName" | "email">
>;

type PublicMemberDto16 = Omit<MemberEntity16, "passwordHash">;

function createMember16(input: CreateMemberDto16): MemberEntity16 {
  return {
    id: "1",
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    passwordHash: "123234354",
    isActive: true,
    createdAt: new Date(),
  };
}

function toPublicMember16(member: MemberEntity16): PublicMemberDto16 {
  return {
    id: member.id,
    firstName: member.firstName,
    lastName: member.lastName,
    email: member.email,
    isActive: member.isActive,
    createdAt: member.createdAt,
  };
}

// Entity creation
const before16 = Date.now();
const member16 = createMember16({
  firstName: "Ivan",
  lastName: "Petrenko",
  email: "ivan@example.com",
});
const after16 = Date.now();

assert.equal(typeof member16.id, "string");
assert.ok(member16.id.length > 0);
assert.equal(member16.firstName, "Ivan");
assert.equal(member16.lastName, "Petrenko");
assert.equal(member16.email, "ivan@example.com");
assert.equal(typeof member16.passwordHash, "string");
assert.equal(member16.isActive, true);

// createdAt is a fresh Date
assert.ok(member16.createdAt instanceof Date);
assert.ok(member16.createdAt.getTime() >= before16);
assert.ok(member16.createdAt.getTime() <= after16);

// Create DTO accepts only the picked fields
createMember16({
  firstName: "A",
  lastName: "B",
  email: "a@b.c",
  // @ts-expect-error - id is not part of CreateMemberDto16
  id: "x",
});

// @ts-expect-error - email is required in CreateMemberDto16
createMember16({ firstName: "A", lastName: "B" });

// Partial update contract
const emptyPatch16: UpdateMemberDto16 = {};
const namePatch16: UpdateMemberDto16 = { firstName: "Petro" };
const fullPatch16: UpdateMemberDto16 = {
  firstName: "Petro",
  lastName: "Ivanenko",
  email: "petro@example.com",
};
assert.deepEqual(emptyPatch16, {});
assert.deepEqual(namePatch16, { firstName: "Petro" });

const updated16: MemberEntity16 = { ...member16, ...fullPatch16 };
assert.equal(updated16.id, member16.id);
assert.equal(updated16.firstName, "Petro");
assert.equal(updated16.email, "petro@example.com");
assert.equal(updated16.createdAt, member16.createdAt);

// id cannot be passed in the Update DTO
// @ts-expect-error - id is not part of UpdateMemberDto16
const idPatch16: UpdateMemberDto16 = { id: "2" };
void idPatch16;

// @ts-expect-error - createdAt is not part of UpdateMemberDto16
const createdAtPatch16: UpdateMemberDto16 = { createdAt: new Date() };
void createdAtPatch16;

// @ts-expect-error - passwordHash is not part of UpdateMemberDto16
const passwordPatch16: UpdateMemberDto16 = { passwordHash: "x" };
void passwordPatch16;

// Public DTO has no passwordHash
const public16 = toPublicMember16(member16);
assert.ok(!("passwordHash" in public16));
assert.ok(!JSON.stringify(public16).includes("passwordHash"));
assert.deepEqual(public16, {
  id: member16.id,
  firstName: "Ivan",
  lastName: "Petrenko",
  email: "ivan@example.com",
  isActive: true,
  createdAt: member16.createdAt,
});

// @ts-expect-error - passwordHash does not exist on PublicMemberDto16
void public16.passwordHash;

// #endregion

// #region 17. Record + Extract — обробники подій
/*
 * type EventHandlers17 = { [K in AppEvent17['type']]: ... }
 *
 * Створи Union AppEvent17 із 'user.created' (userId), 'order.paid' (orderId, amount),
 *   'email.sent' (emailId).
 * Зроби типізовану таблицю обробників на основі Mapped Type та Extract, щоб handler кожної події
 *   отримував лише свій payload.
 * Реалізуй async dispatchEvent17(event).
 *
 * Що перевірити:
 * Усі три події, правильний handler, відсутній обробник у таблиці, несумісний payload,
 *   асинхронне виконання.
 * Невелике обґрунтоване as дозволене.
 */

type UserCreated = {
  type: "user.created";
  userId: string;
};

type OrderPaid = {
  type: "order.paid";
  orderId: string;
  amount: number;
};

type EmailSent = {
  type: "email.sent";
  emailId: string;
};

type AppEvent17 = UserCreated | OrderPaid | EmailSent;

type EventHandlers17 = {
  [K in AppEvent17["type"]]: (
    event: Extract<AppEvent17, { type: K }>,
  ) => void | Promise<void>;
};

const handlerLog17: string[] = [];

const eventHandlers17: EventHandlers17 = {
  "user.created": async (event) => {
    await Promise.resolve();
    handlerLog17.push(`user.created:${event.userId}`);
  },
  "order.paid": async (event) => {
    await Promise.resolve();
    handlerLog17.push(`order.paid:${event.orderId}:${event.amount}`);
  },
  "email.sent": (event) => {
    handlerLog17.push(`email.sent:${event.emailId}`);
  },
};

async function dispatchEvent17(event: AppEvent17): Promise<void> {
  // TS can't correlate eventHandlers17[event.type] with event's own union member,
  // so it sees a union of handlers. The table type guarantees the match, hence the cast.
  const handler = eventHandlers17[event.type] as (
    event: AppEvent17,
  ) => void | Promise<void>;
  await handler(event);
}

// All three events reach the right handler
await dispatchEvent17({ type: "user.created", userId: "u1" });
await dispatchEvent17({ type: "order.paid", orderId: "o1", amount: 250 });
await dispatchEvent17({ type: "email.sent", emailId: "e1" });
assert.deepEqual(handlerLog17, [
  "user.created:u1",
  "order.paid:o1:250",
  "email.sent:e1",
]);

// Async execution: the handler finishes only after dispatch is awaited
handlerLog17.length = 0;
const pending17 = dispatchEvent17({ type: "user.created", userId: "u2" });
assert.ok(pending17 instanceof Promise);
assert.deepEqual(handlerLog17, []);
await pending17;
assert.deepEqual(handlerLog17, ["user.created:u2"]);

// Missing handler in the table
// @ts-expect-error - "email.sent" handler is missing
const incompleteHandlers17: EventHandlers17 = {
  "user.created": () => {},
  "order.paid": () => {},
};
void incompleteHandlers17;

// Each handler gets only its own payload
const wrongHandlers17: EventHandlers17 = {
  ...eventHandlers17,
  "order.paid": (event) => {
    // @ts-expect-error - OrderPaid has no userId
    void event.userId;
  },
};
void wrongHandlers17;

// #endregion

// #region 18. Partial<Record> — feature flags
/*
 * type FeatureOverrides18 = Partial<Record<FeatureName18, boolean>>
 *
 * FeatureName18 = 'payments' | 'exports' | 'analytics' | 'notifications'.
 * Створи повний Record зі значеннями за замовчуванням і часткові overrides.
 * Реалізуй resolveFeatureFlags18().
 *
 * Що перевірити:
 * Порожні overrides, один/кілька прапорців, false як валідне значення, незмінність defaults,
 *   заборона невідомого ключа.
 */

type FeatureName18 = "payments" | "exports" | "analytics" | "notifications";

type FeatureFlags18 = Record<FeatureName18, boolean>;

type FeatureOverrides18 = Partial<FeatureFlags18>;

const DEFAULT_FEATURE_FLAGS_18: FeatureFlags18 = {
  payments: true,
  exports: false,
  analytics: true,
  notifications: false,
};

function resolveFeatureFlags18(overrides: FeatureOverrides18): FeatureFlags18 {
  return {
    ...DEFAULT_FEATURE_FLAGS_18,
    ...overrides,
  };
}

const defaultsSnapshot18 = { ...DEFAULT_FEATURE_FLAGS_18 };

// Empty overrides return the defaults
assert.deepEqual(resolveFeatureFlags18({}), {
  payments: true,
  exports: false,
  analytics: true,
  notifications: false,
});

// One flag
assert.deepEqual(resolveFeatureFlags18({ exports: true }), {
  payments: true,
  exports: true,
  analytics: true,
  notifications: false,
});

// Several flags
assert.deepEqual(
  resolveFeatureFlags18({
    exports: true,
    notifications: true,
    analytics: false,
  }),
  {
    payments: true,
    exports: true,
    analytics: false,
    notifications: true,
  },
);

// false is a valid value and overrides a true default
assert.equal(resolveFeatureFlags18({ payments: false }).payments, false);

// Defaults stay unchanged
const resolved18 = resolveFeatureFlags18({ payments: false });
assert.notEqual(resolved18, DEFAULT_FEATURE_FLAGS_18);
resolved18.analytics = false;
assert.deepEqual(DEFAULT_FEATURE_FLAGS_18, defaultsSnapshot18);

// Overrides object is not mutated either
const overrides18: FeatureOverrides18 = { exports: true };
resolveFeatureFlags18(overrides18);
assert.deepEqual(overrides18, { exports: true });

// @ts-expect-error - "billing" is not a FeatureName18
resolveFeatureFlags18({ billing: true });

// @ts-expect-error - flag values must be boolean
resolveFeatureFlags18({ payments: "yes" });

// #endregion

// #region 19. Parameters + ReturnType + Awaited — API-сервіс
/*
 * type ServiceArgs19 = Parameters<typeof fetchDeliveryStatus19>
 *
 * Створи async fetchDeliveryStatus19(trackingId:string, includeHistory:boolean), що повертає
 *   {trackingId,status,history:string[]}.
 * Через Parameters, ReturnType, Awaited отримай аргументи, Promise та тип даних.
 * Реалізуй callDeliveryService19(args).
 *
 * Що перевірити:
 * Виклик із/без історії, типізація tuple, async-результат, неправильний includeHistory,
 *   без дублювання типу відповіді.
 */

async function fetchDeliveryStatus19(
  trackingId: string,
  includeHistory: boolean,
): Promise<{ trackingId: string; status: string; history: string[] }> {
  return {
    trackingId,
    status: "pending",
    history: includeHistory ? ["Label created", "Picked up by carrier"] : [],
  };
}

type ServiceArgs19 = Parameters<typeof fetchDeliveryStatus19>;
type ServiceResult19 = ReturnType<typeof fetchDeliveryStatus19>;
type ServiceData19 = Awaited<ServiceResult19>;

function callDeliveryService19(args: ServiceArgs19): ServiceResult19 {
  return fetchDeliveryStatus19(...args);
}

// Args are a typed tuple
const withHistoryArgs19: ServiceArgs19 = ["TRK-1", true];
const withoutHistoryArgs19: ServiceArgs19 = ["TRK-2", false];

// Async result
const pending19 = callDeliveryService19(withHistoryArgs19);
assert.ok(pending19 instanceof Promise);

// Call with history
const withHistory19: ServiceData19 = await pending19;
assert.equal(withHistory19.trackingId, "TRK-1");
assert.equal(withHistory19.status, "pending");
assert.ok(Array.isArray(withHistory19.history));
assert.ok(withHistory19.history.length > 0);

// Call without history
const withoutHistory19 = await callDeliveryService19(withoutHistoryArgs19);
assert.deepEqual(withoutHistory19, {
  trackingId: "TRK-2",
  status: "pending",
  history: [],
});

// No duplicated response type: the data type is derived from the function
const data19: ServiceData19 = withoutHistory19;
const history19: string[] = data19.history;
void history19;

// Wrong includeHistory
// @ts-expect-error - includeHistory must be boolean
const wrongFlagArgs19: ServiceArgs19 = ["TRK-3", "yes"];
void wrongFlagArgs19;

// @ts-expect-error - includeHistory is required in the tuple
const missingFlagArgs19: ServiceArgs19 = ["TRK-4"];
void missingFlagArgs19;

// @ts-expect-error - tuple items are in the wrong order
const swappedArgs19: ServiceArgs19 = [true, "TRK-5"];
void swappedArgs19;

// @ts-expect-error - tuple has exactly two items
const extraArgs19: ServiceArgs19 = ["TRK-6", true, 1];
void extraArgs19;

// @ts-expect-error - args must be passed as a tuple, not separately
void callDeliveryService19("TRK-7", true);

// @ts-expect-error - ServiceResult19 is a Promise, not the data itself
const notAwaited19: ServiceData19 = callDeliveryService19(withHistoryArgs19);
void notAwaited19;

// #endregion

// #region 20. Mini Project — Account Service
/*
 * AccountEntity20, CreateAccountDto20, UpdateAccountDto20, PublicAccountDto20
 *
 * AccountEntity20: id, email, fullName, role ('admin'|'editor'|'viewer'), passwordHash,
 *   isActive, createdAt.
 * Побудуй DTO через Pick, Omit, Partial.
 * Створи AccountPermissions20 через Record.
 * Реалізуй AccountService20 із Map: create(dto), update(id,patch), findById(id),
 *   hasPermission(id,permission).
 * Публічні методи повертають дані без passwordHash.
 *
 * Що перевірити:
 * Два акаунти, часткове оновлення, відсутній ID, права трьох ролей, заборона неправильних DTO,
 *   відсутність passwordHash у JSON.stringify, async-тести.
 */

type AccountRole20 = "admin" | "editor" | "viewer";
type Permission20 = "read" | "write" | "delete" | "manageUsers";

type AccountEntity20 = {
  id: string;
  email: string;
  fullName: string;
  role: AccountRole20;
  passwordHash: string;
  isActive: boolean;
  createdAt: Date;
};

type CreateAccountDto20 = Pick<
  AccountEntity20,
  "email" | "fullName" | "role"
> & { password: string };

type UpdateAccountDto20 = Partial<
  Pick<AccountEntity20, "email" | "fullName" | "role" | "isActive">
>;

type PublicAccountDto20 = Omit<AccountEntity20, "passwordHash">;

type AccountPermissions20 = Record<AccountRole20, readonly Permission20[]>;

const ACCOUNT_PERMISSIONS_20: AccountPermissions20 = {
  admin: ["read", "write", "delete", "manageUsers"],
  editor: ["read", "write"],
  viewer: ["read"],
};

// Fake hash: enough for the exercise, never do this in real code
function hashPassword20(password: string): string {
  return `hash:${[...password].reverse().join("")}`;
}

function toPublicAccount20(account: AccountEntity20): PublicAccountDto20 {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
    isActive: account.isActive,
    createdAt: account.createdAt,
  };
}

class AccountService20 {
  private readonly accounts = new Map<string, AccountEntity20>();
  private nextId = 1;

  async create(dto: CreateAccountDto20): Promise<PublicAccountDto20> {
    const account: AccountEntity20 = {
      id: `acc-${this.nextId++}`,
      email: dto.email,
      fullName: dto.fullName,
      role: dto.role,
      passwordHash: hashPassword20(dto.password),
      isActive: true,
      createdAt: new Date(),
    };
    this.accounts.set(account.id, account);
    return toPublicAccount20(account);
  }

  async update(
    id: string,
    patch: UpdateAccountDto20,
  ): Promise<PublicAccountDto20 | null> {
    const existing = this.accounts.get(id);
    if (!existing) return null;

    // Copy only the allowed fields, so extra runtime keys or explicit
    // undefined values can't overwrite id, passwordHash or createdAt.
    const updated: AccountEntity20 = {
      ...existing,
      email: patch.email ?? existing.email,
      fullName: patch.fullName ?? existing.fullName,
      role: patch.role ?? existing.role,
      isActive: patch.isActive ?? existing.isActive,
    };
    this.accounts.set(id, updated);
    return toPublicAccount20(updated);
  }

  async findById(id: string): Promise<PublicAccountDto20 | null> {
    const account = this.accounts.get(id);
    return account ? toPublicAccount20(account) : null;
  }

  async hasPermission(id: string, permission: Permission20): Promise<boolean> {
    const account = this.accounts.get(id);
    if (!account || !account.isActive) return false;
    return ACCOUNT_PERMISSIONS_20[account.role].includes(permission);
  }
}

const service20 = new AccountService20();

// Two accounts
const before20 = Date.now();
const alice20 = await service20.create({
  email: "alice@example.com",
  fullName: "Alice Admin",
  role: "admin",
  password: "secret-1",
});
const bob20 = await service20.create({
  email: "bob@example.com",
  fullName: "Bob Editor",
  role: "editor",
  password: "secret-2",
});

assert.notEqual(alice20.id, bob20.id);
assert.equal(alice20.email, "alice@example.com");
assert.equal(alice20.role, "admin");
assert.equal(alice20.isActive, true);
assert.ok(alice20.createdAt instanceof Date);
assert.ok(alice20.createdAt.getTime() >= before20);
assert.equal(bob20.fullName, "Bob Editor");

// findById
assert.deepEqual(await service20.findById(alice20.id), alice20);
assert.deepEqual(await service20.findById(bob20.id), bob20);

// Missing ID
assert.equal(await service20.findById("missing"), null);
assert.equal(await service20.update("missing", { fullName: "X" }), null);
assert.equal(await service20.hasPermission("missing", "read"), false);

// Partial update
const updatedBob20 = await service20.update(bob20.id, {
  fullName: "Bob Senior",
});
assert.deepEqual(updatedBob20, { ...bob20, fullName: "Bob Senior" });
assert.deepEqual(await service20.findById(bob20.id), updatedBob20);

// Explicit undefined doesn't wipe a field
await service20.update(bob20.id, { email: undefined });
assert.equal((await service20.findById(bob20.id))?.email, "bob@example.com");

// Permissions of three roles
const viewer20 = await service20.create({
  email: "vic@example.com",
  fullName: "Vic Viewer",
  role: "viewer",
  password: "secret-3",
});

for (const permission of ["read", "write", "delete", "manageUsers"] as const) {
  assert.equal(await service20.hasPermission(alice20.id, permission), true);
}

assert.equal(await service20.hasPermission(bob20.id, "read"), true);
assert.equal(await service20.hasPermission(bob20.id, "write"), true);
assert.equal(await service20.hasPermission(bob20.id, "delete"), false);
assert.equal(await service20.hasPermission(bob20.id, "manageUsers"), false);

assert.equal(await service20.hasPermission(viewer20.id, "read"), true);
assert.equal(await service20.hasPermission(viewer20.id, "write"), false);
assert.equal(await service20.hasPermission(viewer20.id, "delete"), false);

// Role change updates permissions, inactive account has none
await service20.update(viewer20.id, { role: "editor" });
assert.equal(await service20.hasPermission(viewer20.id, "write"), true);
await service20.update(viewer20.id, { isActive: false });
assert.equal(await service20.hasPermission(viewer20.id, "read"), false);

// No passwordHash in public data
for (const account of [alice20, bob20, viewer20, updatedBob20]) {
  assert.ok(account !== null);
  assert.ok(!("passwordHash" in account));
  assert.ok(!JSON.stringify(account).includes("passwordHash"));
  assert.ok(!JSON.stringify(account).includes("secret"));
}

// @ts-expect-error - passwordHash does not exist on PublicAccountDto20
void alice20.passwordHash;

// Async: every method returns a Promise
assert.ok(service20.findById(alice20.id) instanceof Promise);
assert.ok(service20.hasPermission(alice20.id, "read") instanceof Promise);

// Wrong DTOs
const validDto20: CreateAccountDto20 = {
  email: "x@example.com",
  fullName: "X",
  role: "viewer",
  password: "p",
};

// @ts-expect-error - password is required
const noPassword20: CreateAccountDto20 = { ...alice20 };
void noPassword20;

// @ts-expect-error - "owner" is not an AccountRole20
const badRole20: CreateAccountDto20 = { ...validDto20, role: "owner" };
void badRole20;

// @ts-expect-error - id can't be set on create
const withId20: CreateAccountDto20 = { ...validDto20, id: "acc-99" };
void withId20;

// @ts-expect-error - id can't be changed
const patchId20: UpdateAccountDto20 = { id: "acc-99" };
void patchId20;

// @ts-expect-error - passwordHash can't be patched
const patchHash20: UpdateAccountDto20 = { passwordHash: "x" };
void patchHash20;

// @ts-expect-error - createdAt can't be patched
const patchDate20: UpdateAccountDto20 = { createdAt: new Date() };
void patchDate20;

// @ts-expect-error - "fly" is not a Permission20
const badPermission20 = () => service20.hasPermission(alice20.id, "fly");
void badPermission20;

// @ts-expect-error - every role must have its permissions
const noViewer20: AccountPermissions20 = { admin: [], editor: [] };
void noViewer20;

// #endregion
