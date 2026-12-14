import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 5 — Pick, Omit, Partial, Record

// #region 21. ProductDto — створення, редагування, публічна відповідь
/*
 * Pick, Omit, Partial
 *
 * 1. Початкові типи / дані
 * type CatalogProduct21 = {
 *   id: string;
 *   name: string;
 *   price: number;
 *   active: boolean;
 *   costPrice: number;
 *   createdAt: Date;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type CreateProductDto21 = Pick<CatalogProduct21, 'name' | 'price'>;
 * type ProductPatchDto21 = Partial<Pick<CatalogProduct21, 'name' | 'price' | 'active'>>;
 * type PublicProductDto21 = Omit<CatalogProduct21, 'costPrice'>;
 * function updateProduct21(
 *   current: CatalogProduct21,
 *   patch: ProductPatchDto21
 * ): CatalogProduct21;
 * function toPublicProduct21(
 *   entity: CatalogProduct21
 * ): PublicProductDto21;
 *
 * 3. Правила роботи
 * updateProduct21 оновлює лише name/price/active й повертає нову копію.
 * Поля id, costPrice, createdAt не можна змінити навіть через зайві runtime-ключі у patch.
 * Значення price=0 і active=false дозволені;
 * undefined трактуй як відсутність зміни.
 * toPublicProduct21 явно відбирає всі поля, крім costPrice.
 *
 * 4. Приклад результату
 * patch={price:0,active:false} → оновлено тільки ці поля;
 * public DTO → {id,name,price,active,createdAt}
 *
 * 5. Обов’язкові перевірки
 * Дві зміни, {}, 0/false/undefined, зайвий id у runtime-об'єкті, незмінність входу, відсутній
 *   costPrice в JSON, @ts-expect-error для id у ProductPatchDto21.
 */

type CatalogProduct21 = {
  id: string;
  name: string;
  price: number;
  active: boolean;
  costPrice: number;
  createdAt: Date;
};

type CreateProductDto21 = Pick<CatalogProduct21, "name" | "price">;
type ProductPatchDto21 = Partial<Pick<CatalogProduct21, "name" | "price" | "active">>;
type PublicProductDto21 = Omit<CatalogProduct21, "costPrice">;

function updateProduct21(
  current: CatalogProduct21,
  patch: ProductPatchDto21,
): CatalogProduct21 {
  // Only the allowed keys are read from the patch, so extra runtime keys are ignored.
  // `??` keeps 0 and false, and treats undefined as "no change".
  return {
    ...current,
    name: patch.name ?? current.name,
    price: patch.price ?? current.price,
    active: patch.active ?? current.active,
  };
}

function toPublicProduct21(entity: CatalogProduct21): PublicProductDto21 {
  return {
    id: entity.id,
    name: entity.name,
    price: entity.price,
    active: entity.active,
    createdAt: entity.createdAt,
  };
}

const createdAt21 = new Date("2026-01-01T00:00:00.000Z");
const product21: CatalogProduct21 = {
  id: "p-1",
  name: "Keyboard",
  price: 120,
  active: true,
  costPrice: 70,
  createdAt: createdAt21,
};
const productSnapshot21 = { ...product21 };

const createDto21: CreateProductDto21 = { name: "Mouse", price: 40 };
assert.deepEqual(Object.keys(createDto21), ["name", "price"]);

// Two changes.
const renamed21 = updateProduct21(product21, { name: "Mechanical keyboard", price: 150 });
assert.deepEqual(renamed21, { ...product21, name: "Mechanical keyboard", price: 150 });

// An empty patch returns an equal copy.
const unchanged21 = updateProduct21(product21, {});
assert.deepEqual(unchanged21, product21);
assert.notStrictEqual(unchanged21, product21);

// 0 and false are real values; undefined means "no change".
const disabled21 = updateProduct21(product21, { price: 0, active: false, name: undefined });
assert.equal(disabled21.price, 0);
assert.equal(disabled21.active, false);
assert.equal(disabled21.name, "Keyboard");

// An extra id in a runtime object (not a fresh literal) is ignored.
const patchWithId21 = { price: 99, id: "hacked", costPrice: 1 };
const safeUpdate21 = updateProduct21(product21, patchWithId21);
assert.equal(safeUpdate21.id, "p-1");
assert.equal(safeUpdate21.costPrice, 70);
assert.equal(safeUpdate21.price, 99);

// The input is never mutated.
assert.deepEqual(product21, productSnapshot21);

// The public DTO has no costPrice, also after JSON serialization.
const publicProduct21 = toPublicProduct21(product21);
assert.deepEqual(Object.keys(publicProduct21), ["id", "name", "price", "active", "createdAt"]);
const publicJson21: Record<string, unknown> = JSON.parse(JSON.stringify(publicProduct21));
assert.equal("costPrice" in publicJson21, false);
assert.equal(publicJson21.createdAt, "2026-01-01T00:00:00.000Z");

// @ts-expect-error - id is not part of ProductPatchDto21
const patchWithIdLiteral21: ProductPatchDto21 = { id: "p-2" };

// #endregion

// #region 22. AccountRoles — повний словник дозволів
/*
 * Record, Readonly
 *
 * 1. Початкові типи / дані
 * type AccountRole22 = 'admin' | 'support' | 'viewer';
 * type AccountPermission22 = 'read' | 'edit' | 'delete';
 *
 * 2. Що оголосити й реалізувати
 * type PermissionTable22 = Readonly<Record<
 *   AccountRole22,
 *   Readonly<Record<AccountPermission22, boolean>>
 * >>;
 * const PERMISSIONS_22: PermissionTable22 = /* заповни *\/;
 * function checkAccess22(
 *   role: AccountRole22,
 *   permission: AccountPermission22
 * ): boolean;
 *
 * 3. Правила роботи
 * Права: admin — все;
 * support — read/edit, без delete;
 * viewer — лише read.
 * Функція повертає значення із таблиці.
 * Забезпеч compile-time readonly для таблиці й вкладених permission.
 * Runtime-заморожування не потрібне.
 *
 * 4. Приклад результату
 * checkAccess22('support','delete') → false
 * checkAccess22('viewer','read') → true
 *
 * 5. Обов’язкові перевірки
 * Перевір усі 9 комбінацій, compile-time неправильна роль, неправильний дозвіл, пропущений
 *   role/permission у Record, спроба змінити readonly.
 */

type AccountRole22 = "admin" | "support" | "viewer";
type AccountPermission22 = "read" | "edit" | "delete";

type PermissionTable22 = Readonly<
  Record<AccountRole22, Readonly<Record<AccountPermission22, boolean>>>
>;

const PERMISSIONS_22: PermissionTable22 = {
  admin: { read: true, edit: true, delete: true },
  support: { read: true, edit: true, delete: false },
  viewer: { read: true, edit: false, delete: false },
};

function checkAccess22(role: AccountRole22, permission: AccountPermission22): boolean {
  return PERMISSIONS_22[role][permission];
}

// All 9 combinations.
const expectedAccess22: [AccountRole22, AccountPermission22, boolean][] = [
  ["admin", "read", true],
  ["admin", "edit", true],
  ["admin", "delete", true],
  ["support", "read", true],
  ["support", "edit", true],
  ["support", "delete", false],
  ["viewer", "read", true],
  ["viewer", "edit", false],
  ["viewer", "delete", false],
];

for (const [role, permission, expected] of expectedAccess22) {
  assert.equal(checkAccess22(role, permission), expected, `${role}.${permission}`);
}

// @ts-expect-error - "owner" is not an AccountRole22
const unknownRole22 = () => checkAccess22("owner", "read");

// @ts-expect-error - "publish" is not an AccountPermission22
const unknownPermission22 = () => checkAccess22("admin", "publish");

// @ts-expect-error - the "viewer" role is missing
const missingRole22: PermissionTable22 = {
  admin: { read: true, edit: true, delete: true },
  support: { read: true, edit: true, delete: false },
};

const missingPermission22: PermissionTable22 = {
  admin: { read: true, edit: true, delete: true },
  support: { read: true, edit: true, delete: false },
  // @ts-expect-error - the "delete" permission is missing
  viewer: { read: true, edit: false },
};

const changePermissions22 = () => {
  // @ts-expect-error - the table is readonly
  PERMISSIONS_22.viewer = { read: true, edit: true, delete: true };
  // @ts-expect-error - nested permissions are readonly too
  PERMISSIONS_22.viewer.delete = true;
};

// #endregion

// #region 23. MergeSettings — Required + Partial
/*
 * Required, Partial, Pick
 *
 * 1. Початкові типи / дані
 * type NotificationSettings23 = {
 *   email?: boolean;
 *   sms?: boolean;
 *   dailyLimit?: number;
 *   locale?: 'uk' | 'en';
 * };
 *
 * 2. Що оголосити й реалізувати
 * type NormalizedNotifications23 = Required<NotificationSettings23>;
 * type NotificationPatch23 = Partial<
 *   Pick<NormalizedNotifications23, 'email' | 'sms' | 'dailyLimit'>
 * >;
 * function normalizeNotifications23(
 *   settings: NotificationSettings23
 * ): NormalizedNotifications23;
 * function patchNotifications23(
 *   settings: NormalizedNotifications23,
 *   patch: NotificationPatch23
 * ): NormalizedNotifications23;
 *
 * 3. Правила роботи
 * Defaults: email=true, sms=false, dailyLimit=10, locale='uk'.
 * normalize заповнює відсутні поля.
 * patch змінює лише email/sms/dailyLimit;
 * locale не змінюється, навіть якщо приходить як стороннє runtime-поле.
 * dailyLimit=0 дозволено, від'ємні або нескінченні значення заборонені (Error).
 * У patch значення undefined означає відсутність оновлення.
 * Обидві функції повертають нові об'єкти.
 *
 * 4. Приклад результату
 * normalizeNotifications23({email:false}) → {email:false,sms:false,dailyLimit:10,locale:'uk'}
 * patchNotifications23(normalized,{dailyLimit:0}) → dailyLimit=0
 *
 * 5. Обов’язкові перевірки
 * Defaults, false/0, {}, invalid dailyLimit, сторонній locale, незмінність оригіналу, compile-time
 *   відхилення locale у patch.
 */

type NotificationSettings23 = {
  email?: boolean;
  sms?: boolean;
  dailyLimit?: number;
  locale?: "uk" | "en";
};

type NormalizedNotifications23 = Required<NotificationSettings23>;
type NotificationPatch23 = Partial<
  Pick<NormalizedNotifications23, "email" | "sms" | "dailyLimit">
>;

const DEFAULT_NOTIFICATIONS_23: NormalizedNotifications23 = {
  email: true,
  sms: false,
  dailyLimit: 10,
  locale: "uk",
};

function assertDailyLimit23(dailyLimit: number): void {
  if (!Number.isFinite(dailyLimit) || dailyLimit < 0) {
    throw new Error("Invalid dailyLimit");
  }
}

function normalizeNotifications23(
  settings: NotificationSettings23,
): NormalizedNotifications23 {
  const normalized: NormalizedNotifications23 = {
    email: settings.email ?? DEFAULT_NOTIFICATIONS_23.email,
    sms: settings.sms ?? DEFAULT_NOTIFICATIONS_23.sms,
    dailyLimit: settings.dailyLimit ?? DEFAULT_NOTIFICATIONS_23.dailyLimit,
    locale: settings.locale ?? DEFAULT_NOTIFICATIONS_23.locale,
  };
  assertDailyLimit23(normalized.dailyLimit);
  return normalized;
}

function patchNotifications23(
  settings: NormalizedNotifications23,
  patch: NotificationPatch23,
): NormalizedNotifications23 {
  const next: NormalizedNotifications23 = {
    email: patch.email ?? settings.email,
    sms: patch.sms ?? settings.sms,
    dailyLimit: patch.dailyLimit ?? settings.dailyLimit,
    // locale is never taken from the patch.
    locale: settings.locale,
  };
  assertDailyLimit23(next.dailyLimit);
  return next;
}

// Defaults.
assert.deepEqual(normalizeNotifications23({}), DEFAULT_NOTIFICATIONS_23);
assert.notStrictEqual(normalizeNotifications23({}), DEFAULT_NOTIFICATIONS_23);
assert.deepEqual(normalizeNotifications23({ email: false }), {
  email: false,
  sms: false,
  dailyLimit: 10,
  locale: "uk",
});

// false and 0 are kept.
const normalized23 = normalizeNotifications23({ sms: false, dailyLimit: 0, locale: "en" });
assert.deepEqual(normalized23, { email: true, sms: false, dailyLimit: 0, locale: "en" });

const base23 = normalizeNotifications23({});
const baseSnapshot23 = { ...base23 };

assert.equal(patchNotifications23(base23, { dailyLimit: 0 }).dailyLimit, 0);
assert.equal(patchNotifications23(base23, { email: false }).email, false);

// An empty patch and undefined values change nothing, but return a new object.
const emptyPatched23 = patchNotifications23(base23, {});
assert.deepEqual(emptyPatched23, base23);
assert.notStrictEqual(emptyPatched23, base23);
assert.deepEqual(patchNotifications23(base23, { sms: undefined }), base23);

// Invalid dailyLimit values.
for (const invalidLimit of [-1, Infinity, -Infinity, NaN]) {
  assert.throws(() => patchNotifications23(base23, { dailyLimit: invalidLimit }), {
    message: "Invalid dailyLimit",
  });
  assert.throws(() => normalizeNotifications23({ dailyLimit: invalidLimit }), {
    message: "Invalid dailyLimit",
  });
}

// A foreign locale in a runtime object is ignored.
const patchWithLocale23 = { sms: true, locale: "en" };
const localeSafe23 = patchNotifications23(base23, patchWithLocale23);
assert.equal(localeSafe23.locale, "uk");
assert.equal(localeSafe23.sms, true);

// The original is never mutated.
assert.deepEqual(base23, baseSnapshot23);

// @ts-expect-error - locale cannot be changed through NotificationPatch23
const localePatch23: NotificationPatch23 = { locale: "en" };

// #endregion

// #region 24. SelectEntity — типізований вибір ключів
/*
 * Pick, keyof, Generics
 *
 * 1. Початкові типи / дані
 * type DeviceRecord24 = {
 *   id: string;
 *   serial: string;
 *   online: boolean;
 *   batteryPercent: number;
 * };
 *
 * 2. Що оголосити й реалізувати
 * function selectDeviceFields24<
 *   K extends keyof DeviceRecord24
 * >(
 *   device: DeviceRecord24,
 *   keys: readonly K[]
 * ): Pick<DeviceRecord24, K>;
 *
 * 3. Правила роботи
 * Повертай новий об'єкт, що містить РІВНО поля, перелічені в keys.
 * Якщо keys=[] — порожній об'єкт.
 * Не використовуй any;
 * локальне обґрунтоване приведення типу дозволене, оскільки TS не бачить повний результат
 *   динамічного циклу.
 * Не копіюй усю сутність і не покладайся лише на Pick: runtime-результат має бути відфільтрований.
 *
 * 4. Приклад результату
 * selectDeviceFields24(device,['id','online'])
 * → {id:'d1',online:true} (без serial і batteryPercent)
 *
 * 5. Обов’язкові перевірки
 * Один ключ, два, всі, [], незмінність device, Object.keys точний, @ts-expect-error невідомого
 *   ключа, правильний тип поля вибірки.
 */

type DeviceRecord24 = {
  id: string;
  serial: string;
  online: boolean;
  batteryPercent: number;
};

function selectDeviceFields24<K extends keyof DeviceRecord24>(
  device: DeviceRecord24,
  keys: readonly K[],
): Pick<DeviceRecord24, K> {
  const result: Partial<Pick<DeviceRecord24, K>> = {};
  for (const key of keys) {
    result[key] = device[key];
  }
  // The loop has set every key from `keys`, but TS can't track that through a dynamic loop.
  return result as Pick<DeviceRecord24, K>;
}

const device24: DeviceRecord24 = {
  id: "d1",
  serial: "SN-001",
  online: true,
  batteryPercent: 87,
};
const deviceSnapshot24 = { ...device24 };

const oneKey24 = selectDeviceFields24(device24, ["serial"]);
assert.deepEqual(oneKey24, { serial: "SN-001" });
assert.deepEqual(Object.keys(oneKey24), ["serial"]);

const twoKeys24 = selectDeviceFields24(device24, ["id", "online"]);
assert.deepEqual(twoKeys24, { id: "d1", online: true });
assert.deepEqual(Object.keys(twoKeys24), ["id", "online"]);

const allKeys24 = selectDeviceFields24(device24, ["id", "serial", "online", "batteryPercent"]);
assert.deepEqual(allKeys24, device24);
assert.notStrictEqual(allKeys24, device24);

const noKeys24 = selectDeviceFields24(device24, []);
assert.deepEqual(noKeys24, {});
assert.deepEqual(Object.keys(noKeys24), []);

assert.deepEqual(device24, deviceSnapshot24);

// The selected fields keep their types.
const isOnline24: boolean = twoKeys24.online;
const deviceId24: string = twoKeys24.id;
assert.equal(isOnline24, true);
assert.equal(deviceId24, "d1");

// @ts-expect-error - serial was not selected
const notSelected24 = twoKeys24.serial;

// @ts-expect-error - "location" is not a key of DeviceRecord24
const unknownKey24 = () => selectDeviceFields24(device24, ["location"]);

// #endregion

// #region 25. ProfileChanges — обчислити змінені дозволені поля
/*
 * Partial, Pick, keyof
 *
 * 1. Початкові типи / дані
 * type CustomerPreferences25 = {
 *   id: string;
 *   language: 'uk' | 'en';
 *   marketingEnabled: boolean;
 *   maxItems: number;
 *   savedAt: Date;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type PreferencesPatch25 = Partial<Pick<
 *   CustomerPreferences25,
 *   'language' | 'marketingEnabled' | 'maxItems'
 * >>;
 * type ChangesReport25 = {
 *   next: CustomerPreferences25;
 *   changed: (keyof PreferencesPatch25)[];
 * };
 * function applyPreferences25(
 *   current: CustomerPreferences25,
 *   patch: PreferencesPatch25
 * ): ChangesReport25;
 *
 * 3. Правила роботи
 * Оновлюй лише дозволені ключі.
 * undefined в patch = не змінювати.
 * Порівнюй через Object.is;
 * changed містить тільки реально змінені поля у фіксованому порядку language, marketingEnabled,
 *   maxItems.
 * Якщо змін немає, next повинен бути тим самим посиланням current;
 * якщо є — новим об'єктом.
 * id/savedAt не змінюються;
 * жодних мутацій.
 *
 * 4. Приклад результату
 * current={language:'uk',marketingEnabled:true,maxItems:5,...}
 * patch={marketingEnabled:false,maxItems:0}
 * → changed=['marketingEnabled','maxItems'], next має false/0
 *
 * 5. Обов’язкові перевірки
 * Два поля, {}, повторення тих самих значень, undefined, 0/false, порядок changed, посилання у
 *   no-op, незмінність current.
 */

type CustomerPreferences25 = {
  id: string;
  language: "uk" | "en";
  marketingEnabled: boolean;
  maxItems: number;
  savedAt: Date;
};

type PreferencesPatch25 = Partial<
  Pick<CustomerPreferences25, "language" | "marketingEnabled" | "maxItems">
>;

type ChangesReport25 = {
  next: CustomerPreferences25;
  changed: (keyof PreferencesPatch25)[];
};

// Fixed order of the changed keys in the report.
const PREFERENCE_KEYS_25 = ["language", "marketingEnabled", "maxItems"] as const;

function applyPreferences25(
  current: CustomerPreferences25,
  patch: PreferencesPatch25,
): ChangesReport25 {
  const next: CustomerPreferences25 = {
    ...current,
    language: patch.language ?? current.language,
    marketingEnabled: patch.marketingEnabled ?? current.marketingEnabled,
    maxItems: patch.maxItems ?? current.maxItems,
  };

  const changed = PREFERENCE_KEYS_25.filter((key) => !Object.is(next[key], current[key]));

  return changed.length === 0 ? { next: current, changed: [] } : { next, changed };
}

const savedAt25 = new Date("2026-02-01T00:00:00.000Z");
const preferences25: CustomerPreferences25 = {
  id: "c-1",
  language: "uk",
  marketingEnabled: true,
  maxItems: 5,
  savedAt: savedAt25,
};
const preferencesSnapshot25 = { ...preferences25 };

// Two fields, including 0 and false.
const twoChanges25 = applyPreferences25(preferences25, { marketingEnabled: false, maxItems: 0 });
assert.deepEqual(twoChanges25.changed, ["marketingEnabled", "maxItems"]);
assert.equal(twoChanges25.next.marketingEnabled, false);
assert.equal(twoChanges25.next.maxItems, 0);
assert.notStrictEqual(twoChanges25.next, preferences25);
assert.equal(twoChanges25.next.id, "c-1");
assert.equal(twoChanges25.next.savedAt, savedAt25);

// The order of changed is fixed, whatever the order of keys in the patch.
const allChanges25 = applyPreferences25(preferences25, {
  maxItems: 20,
  marketingEnabled: false,
  language: "en",
});
assert.deepEqual(allChanges25.changed, ["language", "marketingEnabled", "maxItems"]);

// No-op cases keep the same reference: {}, the same values and undefined.
const emptyPatch25 = applyPreferences25(preferences25, {});
assert.equal(emptyPatch25.next, preferences25);
assert.deepEqual(emptyPatch25.changed, []);

const sameValues25 = applyPreferences25(preferences25, { language: "uk", maxItems: 5 });
assert.equal(sameValues25.next, preferences25);
assert.deepEqual(sameValues25.changed, []);

const undefinedPatch25 = applyPreferences25(preferences25, { language: undefined });
assert.equal(undefinedPatch25.next, preferences25);
assert.deepEqual(undefinedPatch25.changed, []);

// Only some values really change.
const partlySame25 = applyPreferences25(preferences25, { language: "uk", maxItems: 6 });
assert.deepEqual(partlySame25.changed, ["maxItems"]);

// Extra runtime keys can't change id or savedAt.
const patchWithId25 = { maxItems: 7, id: "hacked", savedAt: new Date(0) };
const safeReport25 = applyPreferences25(preferences25, patchWithId25);
assert.equal(safeReport25.next.id, "c-1");
assert.equal(safeReport25.next.savedAt, savedAt25);
assert.deepEqual(safeReport25.changed, ["maxItems"]);

// current is never mutated.
assert.deepEqual(preferences25, preferencesSnapshot25);

// @ts-expect-error - id is not part of PreferencesPatch25
const idPatch25: PreferencesPatch25 = { id: "c-2" };

// #endregion
