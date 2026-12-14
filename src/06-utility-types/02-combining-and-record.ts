import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 2 — Комбінування та Record

// #region 6. Record — ролі та дозволи
/*
 * type RolePermissions06 = Record<AccessRole06, PermissionSet06>
 *
 * AccessRole06 = 'admin' | 'editor' | 'viewer'.
 * PermissionSet06 містить canRead, canWrite, canDelete: boolean.
 * Створи таблицю дозволів і hasPermission06(role, permission).
 *
 * Що перевірити:
 * Усі три ролі, різні permissions, заборона невідомої ролі й поля, помилка компіляції при пропуску
 *   ключа Record.
 */

type AccessRole06 = "admin" | "editor" | "viewer";
type PermissionSet06 = {
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
};

type RolePermissions06 = Record<AccessRole06, PermissionSet06>;

const ROLE_PERMISSIONS_06: RolePermissions06 = {
  admin: {
    canRead: true,
    canWrite: true,
    canDelete: true,
  },
  editor: {
    canRead: true,
    canWrite: true,
    canDelete: false,
  },
  viewer: {
    canRead: true,
    canWrite: false,
    canDelete: false,
  },
};

function hasPermission06(
  role: AccessRole06,
  permission: keyof PermissionSet06,
): boolean {
  return ROLE_PERMISSIONS_06?.[role]?.[permission];
}

assert.equal(hasPermission06("admin", "canDelete"), true);
assert.equal(hasPermission06("editor", "canDelete"), false);
assert.equal(hasPermission06("viewer", "canDelete"), false);

assert.equal(hasPermission06("admin", "canWrite"), true);
assert.equal(hasPermission06("editor", "canWrite"), true);
assert.equal(hasPermission06("viewer", "canWrite"), false);
assert.equal(hasPermission06("viewer", "canRead"), true);

// @ts-expect-error - "guest" is not an AccessRole06
const unknownRole06 = () => hasPermission06("guest", "canRead");

// @ts-expect-error - "canPublish" is not a key of PermissionSet06
const unknownPermission06 = () => hasPermission06("admin", "canPublish");

// @ts-expect-error - Record requires every role, and "viewer" is missing
const incompletePermissions06: RolePermissions06 = {
  admin: { canRead: true, canWrite: true, canDelete: true },
  editor: { canRead: true, canWrite: true, canDelete: false },
};

// #endregion

// #region 7. Partial + Omit — оновлення товару
/*
 * type UpdateCatalogItem07 = Partial<Omit<CatalogItem07, 'id' | 'createdAt'>>
 *
 * CatalogItem07: id:string, title:string, price:number, inStock:boolean, createdAt:Date.
 * Реалізуй patchCatalogItem07(item, patch), яка повертає оновлену копію.
 *
 * Що перевірити:
 * Часткове оновлення, порожній patch, незмінність id/createdAt, нове посилання,
 *   TypeScript-заборона id і createdAt у patch.
 */

type CatalogItem07 = {
  id: string;
  title: string;
  price: number;
  inStock: boolean;
  createdAt: Date;
};

type UpdateCatalogItem07 = Partial<Omit<CatalogItem07, "id" | "createdAt">>;

function patchCatalogItem07(
  item: CatalogItem07,
  patch: UpdateCatalogItem07,
): CatalogItem07 {
  return {
    ...item,
    ...patch,
  };
}

const createdAt = new Date();

const catalogItem: CatalogItem07 = {
  id: "1",
  title: "Some item",
  price: 12,
  inStock: true,
  createdAt,
};

assert.deepEqual(
  patchCatalogItem07(catalogItem, {
    title: "Updated title",
    price: 10,
  }),
  {
    id: "1",
    title: "Updated title",
    price: 10,
    inStock: true,
    createdAt,
  },
);

// An empty patch returns an equal copy, not the same object.
const unchangedItem07 = patchCatalogItem07(catalogItem, {});
assert.deepEqual(unchangedItem07, catalogItem);
assert.notStrictEqual(unchangedItem07, catalogItem);

// The original is not mutated, and id/createdAt stay the same.
const patchedItem07 = patchCatalogItem07(catalogItem, { inStock: false });
assert.equal(catalogItem.inStock, true);
assert.equal(patchedItem07.inStock, false);
assert.equal(patchedItem07.id, "1");
assert.equal(patchedItem07.createdAt, createdAt);

// The calls are wrapped in functions so the invalid patches never run.
const patchId07 = () =>
  patchCatalogItem07(catalogItem, {
    // @ts-expect-error - id cannot be changed through a patch
    id: "2",
    title: "Updated title",
  });

const patchCreatedAt07 = () =>
  patchCatalogItem07(catalogItem, {
    // @ts-expect-error - createdAt cannot be changed through a patch
    createdAt: new Date(0),
  });

// #endregion

// #region 8. Readonly + Pick — конфігурація клієнта
/*
 * type ClientConfig08 = Readonly<Pick<SystemConfig08, 'apiUrl' | 'retryCount'>>
 *
 * SystemConfig08 містить apiUrl, retryCount, adminToken, environment.
 * Реалізуй getClientConfig08(), яка повертає лише apiUrl та retryCount.
 *
 * Що перевірити:
 * Точний результат, відсутність adminToken і environment у runtime, заборона зміни apiUrl
 *   компілятором, незмінність оригіналу.
 */

type SystemConfig08 = {
  apiUrl: string;
  retryCount: number;
  adminToken: string;
  environment: string;
};

type ClientConfig08 = Readonly<Pick<SystemConfig08, "apiUrl" | "retryCount">>;

const SYSTEM_CONFIG: SystemConfig08 = {
  apiUrl: "https://api.example.com",
  retryCount: 3,
  adminToken: "super-secret-admin-token",
  environment: "production",
};

function getClientConfig08(): ClientConfig08 {
  return {
    apiUrl: SYSTEM_CONFIG.apiUrl,
    retryCount: SYSTEM_CONFIG.retryCount,
  };
}

assert.deepEqual(getClientConfig08(), {
  apiUrl: "https://api.example.com",
  retryCount: 3,
});

// The secret fields are absent at runtime, not only hidden by the type.
const clientConfig08 = getClientConfig08();
assert.deepEqual(Object.keys(clientConfig08), ["apiUrl", "retryCount"]);
assert.equal("adminToken" in clientConfig08, false);
assert.equal("environment" in clientConfig08, false);

const changeApiUrl08 = () => {
  // @ts-expect-error - apiUrl is readonly in ClientConfig08
  clientConfig08.apiUrl = "https://evil.example.com";
};

// The original system config is unchanged.
assert.deepEqual(SYSTEM_CONFIG, {
  apiUrl: "https://api.example.com",
  retryCount: 3,
  adminToken: "super-secret-admin-token",
  environment: "production",
});

// #endregion

// #region 9. Record — підписи статусів
/*
 * type OrderLabels09 = Record<OrderState09, string>
 *
 * OrderState09 = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled'.
 * Створи підписи всіх статусів і getOrderLabel09(status).
 *
 * Що перевірити:
 * Усі п'ять статусів, невідомий статус.
 * Тимчасово додай 'returned' до Union і перевір, що TypeScript вимагає оновити Record.
 */

type OrderState09 =
  | "new"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

type OrderLabels09 = Record<OrderState09, string>;

const ORDER_LABELS_09: OrderLabels09 = {
  new: "New",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function getOrderLabel09(status: OrderState09): string {
  return ORDER_LABELS_09[status];
}

assert.equal(getOrderLabel09("new"), "New");
assert.equal(getOrderLabel09("processing"), "Processing");
assert.equal(getOrderLabel09("shipped"), "Shipped");
assert.equal(getOrderLabel09("delivered"), "Delivered");
assert.equal(getOrderLabel09("cancelled"), "Cancelled");

// @ts-expect-error - Error: Argument of type '"fake_status"' is not assignable to parameter of type 'OrderState09'.
getOrderLabel09("fake_status");

// #endregion

// #region 10. Pick + Required — контактні дані
/*
 * type CompleteContact10 = Required<Pick<ContactProfile10, 'email' | 'phone'>>
 *
 * ContactProfile10: id:string, name:string, email?:string, phone?:string, address?:string.
 * Реалізуй getCompleteContact10(profile): CompleteContact10 | null.
 * Поверни null, якщо email чи phone відсутні, порожні або складаються з пробілів.
 *
 * Що перевірити:
 * Коректні контакти, відсутнє поле, порожні рядки, пробіли, рівно два поля результату, обидва поля
 *   мають тип string.
 */

type ContactProfile10 = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
};

type CompleteContact10 = Required<Pick<ContactProfile10, "email" | "phone">>;

function getCompleteContact10(
  profile: ContactProfile10,
): CompleteContact10 | null {
  if (!profile.email?.trim() || !profile.phone?.trim()) {
    return null;
  }

  return {
    email: profile.email.trim(),
    phone: profile.phone.trim(),
  };
}

// 1. Коректний контакт
const validProfile: ContactProfile10 = {
  id: "u-1",
  name: "Olena",
  email: "olena@example.com",
  phone: "+380501234567",
  address: "Lviv",
};
const validResult = getCompleteContact10(validProfile);

assert.deepEqual(validResult, {
  email: "olena@example.com",
  phone: "+380501234567",
});
assert.ok(validResult !== null);
assert.equal(Object.keys(validResult).length, 2);
assert.deepEqual(Object.keys(validResult).sort(), ["email", "phone"]);
assert.equal(typeof validResult.email, "string");
assert.equal(typeof validResult.phone, "string");

// 2. Відсутні поля
assert.equal(
  getCompleteContact10({ id: "u-2", name: "Max", phone: "+380671112233" }),
  null,
);
assert.equal(
  getCompleteContact10({ id: "u-3", name: "Max", email: "max@example.com" }),
  null,
);

// 3. Порожні рядки
assert.equal(
  getCompleteContact10({
    id: "u-4",
    name: "Ira",
    email: "",
    phone: "+380931112233",
  }),
  null,
);
assert.equal(
  getCompleteContact10({
    id: "u-5",
    name: "Ira",
    email: "ira@example.com",
    phone: "",
  }),
  null,
);

// 4. Лише пробіли
assert.equal(
  getCompleteContact10({
    id: "u-6",
    name: "Tar",
    email: "   ",
    phone: "+380931112233",
  }),
  null,
);
assert.equal(
  getCompleteContact10({
    id: "u-7",
    name: "Tar",
    email: "tar@example.com",
    phone: " \t\n ",
  }),
  null,
);

// #endregion
