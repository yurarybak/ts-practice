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
 * Дві зміни, {}, 0/false/undefined, зайвий id у runtime-об'єкті, незмінність входу,
 *   відсутній costPrice в JSON, @ts-expect-error для id у ProductPatchDto21.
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
type ProductPatchDto21 = Partial<
  Pick<CatalogProduct21, "name" | "price" | "active">
>;
type PublicProductDto21 = Omit<CatalogProduct21, "costPrice">;

function updateProduct21(
  current: CatalogProduct21,
  patch: ProductPatchDto21,
): CatalogProduct21 {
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

function makeProduct21(): CatalogProduct21 {
  return {
    id: "p1",
    name: "Coffee",
    price: 120,
    active: true,
    costPrice: 70,
    createdAt: new Date("2026-01-01T00:00:00Z"),
  };
}

// Two changes, new copy, input untouched
{
  const current = makeProduct21();
  const result = updateProduct21(current, { name: "Tea", price: 90 });

  assert.deepEqual(result, { ...makeProduct21(), name: "Tea", price: 90 });
  assert.notEqual(result, current);
  assert.deepEqual(current, makeProduct21());
}

// Empty patch: same values, but still a new object
{
  const current = makeProduct21();
  const result = updateProduct21(current, {});

  assert.deepEqual(result, current);
  assert.notEqual(result, current);
}

// 0 and false are real values, undefined means "no change"
{
  const current = makeProduct21();

  assert.deepEqual(updateProduct21(current, { price: 0, active: false }), {
    ...makeProduct21(),
    price: 0,
    active: false,
  });
  assert.deepEqual(
    updateProduct21(current, { name: undefined, price: undefined }),
    makeProduct21(),
  );
}

// Extra runtime keys in patch cannot change id, costPrice, createdAt
{
  const current = makeProduct21();
  const patchWithExtras = {
    price: 5,
    id: "hacked",
    costPrice: 1,
    createdAt: new Date(0),
  };
  const result = updateProduct21(current, patchWithExtras);

  assert.equal(result.price, 5);
  assert.equal(result.id, "p1");
  assert.equal(result.costPrice, 70);
  assert.equal(result.createdAt, current.createdAt);
}

// Public DTO: everything except costPrice
{
  const entity = makeProduct21();
  const dto = toPublicProduct21(entity);

  assert.equal(Object.hasOwn(dto, "costPrice"), false);
  assert.ok(!JSON.stringify(dto).includes("costPrice"));
  assert.deepEqual(Object.keys(dto).sort(), [
    "active",
    "createdAt",
    "id",
    "name",
    "price",
  ]);
  assert.deepEqual(dto, {
    id: "p1",
    name: "Coffee",
    price: 120,
    active: true,
    createdAt: entity.createdAt,
  });
  assert.deepEqual(entity, makeProduct21());
}

// Compile-time: DTO shapes
{
  const create: CreateProductDto21 = { name: "Tea", price: 90 };
  void create;

  const createWithId21: CreateProductDto21 = {
    name: "Tea",
    price: 90,
    // @ts-expect-error - id is not part of CreateProductDto21
    id: "p2",
  };
  // @ts-expect-error - id is not part of ProductPatchDto21
  const patchWithId21: ProductPatchDto21 = { id: "p2" };
  // @ts-expect-error - costPrice is not part of ProductPatchDto21
  const patchWithCost21: ProductPatchDto21 = { costPrice: 1 };
  // @ts-expect-error - costPrice is omitted from PublicProductDto21
  const publicCost21 = (dto: PublicProductDto21) => dto.costPrice;
  void createWithId21;
  void patchWithId21;
  void patchWithCost21;
  void publicCost21;
}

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
 * Перевір усі 9 комбінацій, compile-time неправильна роль, неправильний дозвіл,
 *   пропущений role/permission у Record, спроба змінити readonly.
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

function checkAccess22(
  role: AccountRole22,
  permission: AccountPermission22,
): boolean {
  return PERMISSIONS_22[role][permission];
}

assert.equal(checkAccess22("support", "delete"), false);
assert.equal(checkAccess22("viewer", "read"), true);

// All 9 combinations
{
  const expected22: [AccountRole22, AccountPermission22, boolean][] = [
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

  for (const [role, permission, allowed] of expected22) {
    assert.equal(
      checkAccess22(role, permission),
      allowed,
      `${role}:${permission}`,
    );
  }
}

// Compile-time: unknown role or permission
// @ts-expect-error - 'owner' is not an AccountRole22
const unknownRole22 = () => checkAccess22("owner", "read");
// @ts-expect-error - 'create' is not an AccountPermission22
const unknownPermission22 = () => checkAccess22("admin", "create");
void unknownRole22;
void unknownPermission22;

// Compile-time: a missing role or permission in the Record
// @ts-expect-error - viewer is missing
const missingRole22: PermissionTable22 = {
  admin: { read: true, edit: true, delete: true },
  support: { read: true, edit: true, delete: false },
};
const missingPermission22: PermissionTable22 = {
  admin: { read: true, edit: true, delete: true },
  support: { read: true, edit: true, delete: false },
  // @ts-expect-error - delete is missing for viewer
  viewer: { read: true, edit: false },
};
void missingRole22;
void missingPermission22;

// Compile-time: readonly on both levels (never called, so nothing changes at runtime)
const tryMutatePermissions22 = () => {
  // @ts-expect-error - the table is readonly
  PERMISSIONS_22.viewer = { read: true, edit: true, delete: true };
  // @ts-expect-error - nested permissions are readonly too
  PERMISSIONS_22.viewer.delete = true;
};
void tryMutatePermissions22;
assert.equal(checkAccess22("viewer", "delete"), false);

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
 * Defaults, false/0, {}, invalid dailyLimit, сторонній locale, незмінність оригіналу,
 *   compile-time відхилення locale у patch.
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

// undefined means "not provided" and is skipped; 0 is allowed
function assertValidDailyLimit23(dailyLimit: number | undefined): void {
  if (dailyLimit === undefined) return;

  // Number.isFinite also rejects NaN, Infinity and -Infinity
  if (!Number.isFinite(dailyLimit) || dailyLimit < 0) {
    throw new Error(`Incorrect dailyLimit: ${dailyLimit}`);
  }
}

function normalizeNotifications23(
  settings: NotificationSettings23,
): NormalizedNotifications23 {
  assertValidDailyLimit23(settings.dailyLimit);

  return {
    email: settings.email ?? true,
    sms: settings.sms ?? false,
    dailyLimit: settings.dailyLimit ?? 10,
    locale: settings.locale ?? "uk",
  };
}

function patchNotifications23(
  settings: NormalizedNotifications23,
  patch: NotificationPatch23,
): NormalizedNotifications23 {
  assertValidDailyLimit23(patch.dailyLimit);

  return {
    ...settings,
    email: patch.email ?? settings.email,
    sms: patch.sms ?? settings.sms,
    dailyLimit: patch.dailyLimit ?? settings.dailyLimit,
  };
}

// normalize: defaults, false/0, {}, new object, input untouched
{
  assert.deepEqual(normalizeNotifications23({}), {
    email: true,
    sms: false,
    dailyLimit: 10,
    locale: "uk",
  });
  assert.deepEqual(normalizeNotifications23({ email: false }), {
    email: false,
    sms: false,
    dailyLimit: 10,
    locale: "uk",
  });
  assert.deepEqual(
    normalizeNotifications23({ sms: true, dailyLimit: 0, locale: "en" }),
    { email: true, sms: true, dailyLimit: 0, locale: "en" },
  );

  const full: NotificationSettings23 = {
    email: false,
    sms: true,
    dailyLimit: 3,
    locale: "en",
  };
  const fullCopy = { ...full };
  const normalized = normalizeNotifications23(full);
  assert.deepEqual(normalized, full);
  assert.notEqual(normalized, full);
  assert.deepEqual(full, fullCopy);
}

function makeNormalized23(): NormalizedNotifications23 {
  return { email: true, sms: false, dailyLimit: 10, locale: "uk" };
}

// patch: dailyLimit = 0 is allowed
assert.equal(
  patchNotifications23(makeNormalized23(), { dailyLimit: 0 }).dailyLimit,
  0,
);

// patch: invalid dailyLimit throws
for (const dailyLimit of [-1, -0.5, Infinity, -Infinity, NaN]) {
  assert.throws(
    () => patchNotifications23(makeNormalized23(), { dailyLimit }),
    Error,
    String(dailyLimit),
  );
}

// patch: a stray runtime locale is ignored
{
  const patchWithLocale = { dailyLimit: 5, locale: "en" as const };
  const result = patchNotifications23(makeNormalized23(), patchWithLocale);
  assert.equal(result.locale, "uk");
  assert.equal(result.dailyLimit, 5);
}

// patch: false is a real value, new object, original untouched
{
  const settings = makeNormalized23();
  const result = patchNotifications23(settings, { email: false, sms: true });

  assert.deepEqual(result, {
    email: false,
    sms: true,
    dailyLimit: 10,
    locale: "uk",
  });
  assert.notEqual(result, settings);
  assert.deepEqual(settings, makeNormalized23());
}

// patch: {} and undefined mean "no changes"
{
  const settings = makeNormalized23();

  const empty = patchNotifications23(settings, {});
  assert.deepEqual(empty, makeNormalized23());
  assert.notEqual(empty, settings);

  assert.deepEqual(
    patchNotifications23(settings, { email: undefined, dailyLimit: undefined }),
    makeNormalized23(),
  );
}

// Compile-time: locale is not part of NotificationPatch23
// @ts-expect-error - locale cannot be patched
const patchLocale23: NotificationPatch23 = { locale: "en" };
void patchLocale23;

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
 * локальне обґрунтоване приведення типу дозволене,
 *   оскільки TS не бачить повний результат динамічного циклу.
 * Не копіюй усю сутність і не покладайся лише на Pick: runtime-результат має бути відфільтрований.
 *
 * 4. Приклад результату
 * selectDeviceFields24(device,['id','online'])
 * → {id:'d1',online:true} (без serial і batteryPercent)
 *
 * 5. Обов’язкові перевірки
 * Один ключ, два, всі, [], незмінність device, Object.keys точний,
 *   @ts-expect-error невідомого ключа, правильний тип поля вибірки.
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
  return keys.reduce(
    (accum, key) => {
      return {
        ...accum,
        [key]: device[key],
      };
    },
    {} as Pick<DeviceRecord24, K>,
  );
}

function makeDevice24(): DeviceRecord24 {
  return { id: "d1", serial: "SN-001", online: true, batteryPercent: 0 };
}

// Empty keys: empty object
assert.deepEqual(selectDeviceFields24(makeDevice24(), []), {});

// One key
{
  const result = selectDeviceFields24(makeDevice24(), ["serial"]);
  assert.deepEqual(Object.keys(result), ["serial"]);
  assert.deepEqual(result, { serial: "SN-001" });
}

// Two keys (example from the task), device untouched, new object
{
  const device = makeDevice24();
  const result = selectDeviceFields24(device, ["id", "online"]);

  assert.deepEqual(Object.keys(result), ["id", "online"]);
  assert.deepEqual(result, { id: "d1", online: true });
  assert.equal(Object.hasOwn(result, "serial"), false);
  assert.equal(Object.hasOwn(result, "batteryPercent"), false);
  assert.notEqual(result, device);
  assert.deepEqual(device, makeDevice24());
}

// All keys: a copy with the same values (0 is kept)
{
  const device = makeDevice24();
  const result = selectDeviceFields24(device, [
    "id",
    "serial",
    "online",
    "batteryPercent",
  ]);

  assert.deepEqual(result, device);
  assert.notEqual(result, device);
  assert.equal(result.batteryPercent, 0);
}

// Compile-time: unknown key, field types of the selection
{
  const result = selectDeviceFields24(makeDevice24(), ["id", "online"]);
  const id: string = result.id;
  const online: boolean = result.online;
  void id;
  void online;

  // @ts-expect-error - online is boolean, not string
  const wrongType24: string = result.online;
  // @ts-expect-error - serial was not selected
  const notSelected24 = () => result.serial;
  const unknownKey24 = () =>
    // @ts-expect-error - 'color' is not a key of DeviceRecord24
    selectDeviceFields24(makeDevice24(), ["id", "color"]);
  void wrongType24;
  void notSelected24;
  void unknownKey24;
}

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
 * Два поля, {}, повторення тих самих значень, undefined, 0/false, порядок changed,
 *   посилання у no-op, незмінність current.
 */

type CustomerPreferences25 = {
  id: string;
  language: "uk" | "en";
  marketingEnabled: boolean;
  maxItems: number;
  savedAt: Date;
};

// 'language' | 'marketingEnabled' | 'maxItems'
type PreferencesPatch25 = Partial<
  Pick<CustomerPreferences25, "language" | "marketingEnabled" | "maxItems">
>;

type ChangesReport25 = {
  next: CustomerPreferences25;
  changed: (keyof PreferencesPatch25)[];
};

function applyPreferences25(
  current: CustomerPreferences25,
  patch: PreferencesPatch25,
): ChangesReport25 {
  const changed: (keyof PreferencesPatch25)[] = [];

  if (
    patch.language !== undefined &&
    !Object.is(patch.language, current.language)
  ) {
    changed.push("language");
  }
  if (
    patch.marketingEnabled !== undefined &&
    !Object.is(patch.marketingEnabled, current.marketingEnabled)
  ) {
    changed.push("marketingEnabled");
  }
  if (
    patch.maxItems !== undefined &&
    !Object.is(patch.maxItems, current.maxItems)
  ) {
    changed.push("maxItems");
  }

  return changed.length
    ? {
        next: {
          ...current,
          language: patch.language ?? current.language,
          marketingEnabled: patch.marketingEnabled ?? current.marketingEnabled,
          maxItems: patch.maxItems ?? current.maxItems,
        },
        changed,
      }
    : {
        next: current,
        changed,
      };
}

function makePreferences25(): CustomerPreferences25 {
  return {
    id: "c1",
    language: "uk",
    marketingEnabled: true,
    maxItems: 5,
    savedAt: new Date("2026-01-01T00:00:00Z"),
  };
}

// Two fields with 0/false (example from the task)
{
  const current = makePreferences25();
  const report = applyPreferences25(current, {
    marketingEnabled: false,
    maxItems: 0,
  });

  assert.deepEqual(report.changed, ["marketingEnabled", "maxItems"]);
  assert.deepEqual(report.next, {
    ...makePreferences25(),
    marketingEnabled: false,
    maxItems: 0,
  });
  assert.notEqual(report.next, current);
  assert.deepEqual(current, makePreferences25());
}

// Order of changed is fixed, whatever the patch key order is
{
  const report = applyPreferences25(makePreferences25(), {
    maxItems: 7,
    language: "en",
    marketingEnabled: false,
  });
  assert.deepEqual(report.changed, [
    "language",
    "marketingEnabled",
    "maxItems",
  ]);
}

// Empty patch: no-op returns the same reference
{
  const current = makePreferences25();
  const report = applyPreferences25(current, {});
  assert.deepEqual(report.changed, []);
  assert.equal(report.next, current);
}

// undefined means "do not change"
{
  const current = makePreferences25();
  const report = applyPreferences25(current, {
    language: undefined,
    maxItems: undefined,
  });
  assert.deepEqual(report.changed, []);
  assert.equal(report.next, current);
}

// id and savedAt never change, even via extra runtime keys
{
  const current = makePreferences25();
  const patchWithExtras = { maxItems: 9, id: "hacked", savedAt: new Date(0) };
  const report = applyPreferences25(current, patchWithExtras);

  assert.deepEqual(report.changed, ["maxItems"]);
  assert.equal(report.next.id, "c1");
  assert.equal(report.next.savedAt, current.savedAt);
}

// Repeating the same values is not a change: no-op, same reference
{
  const current = makePreferences25();
  const report = applyPreferences25(current, {
    language: "uk",
    marketingEnabled: true,
    maxItems: 5,
  });
  assert.deepEqual(report.changed, []);
  assert.equal(report.next, current);
}

// Only really changed fields go to changed
{
  const current = makePreferences25();
  const report = applyPreferences25(current, { language: "uk", maxItems: 6 });
  assert.deepEqual(report.changed, ["maxItems"]);
  assert.deepEqual(current, makePreferences25());
}

// Compile-time: only allowed keys in the patch
// @ts-expect-error - id is not part of PreferencesPatch25
const patchId25: PreferencesPatch25 = { id: "c2" };
// @ts-expect-error - 'de' is not an allowed language
const patchLanguage25: PreferencesPatch25 = { language: "de" };
void patchId25;
void patchLanguage25;

// #endregion
