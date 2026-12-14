import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 4 — Key Remapping

// #region 16. GetterMap — згенерувати get-методи
/*
 * Key Remapping, Capitalize
 *
 * 1. Початкові типи / дані
 * type ContactCard16 = {
 *   id: string;
 *   fullName: string;
 *   unreadCount: number;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type GetterMap16<T> = {
 *   [K in keyof T as K extends string
 *     ? `get${Capitalize<K>}`
 *     : never]: () => T[K];
 * };
 * type ContactGetters16 = GetterMap16<ContactCard16>;
 * function makeContactGetters16(card: ContactCard16): ContactGetters16;
 *
 * 3. Правила роботи
 * Створи об'єкт із getId(), getFullName(), getUnreadCount().
 * Кожен метод повертає актуальне значення відповідного поля card.
 * Тип GetterMap16 повинен бути generic;
 * runtime-функція може бути спеціалізованою під ContactCard16.
 * Не використовуй any.
 *
 * 4. Приклад результату
 * makeContactGetters16({id:'u1',fullName:'Oksana',unreadCount:3}).getUnreadCount() → 3
 *
 * 5. Обов’язкові перевірки
 * Виклик трьох методів, правильні типи результатів, compile-time відсутність getEmail,
 *   незмінність card.
 */

type ContactCard16 = {
  id: string;
  fullName: string;
  unreadCount: number;
};

type GetterMap16<T> = {
  [K in keyof T as K extends string
    ? `get${Capitalize<K>}`
    : never]: () => T[K];
};

type ContactGetters16 = GetterMap16<ContactCard16>;

function makeContactGetters16(card: ContactCard16): ContactGetters16 {
  return {
    getId: () => card.id,
    getFullName: () => card.fullName,
    getUnreadCount: () => card.unreadCount,
  };
}

// Three methods with correct result types, card is not mutated
{
  const card: ContactCard16 = { id: "u1", fullName: "Oksana", unreadCount: 3 };
  const cardCopy = { ...card };
  const getters = makeContactGetters16(card);

  const id: string = getters.getId();
  const fullName: string = getters.getFullName();
  const unreadCount: number = getters.getUnreadCount();

  assert.equal(id, "u1");
  assert.equal(fullName, "Oksana");
  assert.equal(unreadCount, 3);
  assert.deepEqual(Object.keys(getters).sort(), [
    "getFullName",
    "getId",
    "getUnreadCount",
  ]);
  assert.deepEqual(card, cardCopy);

  // Getters read the current value of the field, not a snapshot
  card.unreadCount = 5;
  assert.equal(getters.getUnreadCount(), 5);
}

// Compile-time: no getEmail, and result types come from T[K]
{
  const getters = makeContactGetters16({ id: "u1", fullName: "A", unreadCount: 0 });

  // @ts-expect-error - ContactCard16 has no email, so there is no getEmail
  const getEmail16 = () => getters.getEmail();
  // @ts-expect-error - getUnreadCount returns number, not string
  const wrongType16: string = getters.getUnreadCount();
  // @ts-expect-error - original keys are not kept, only getters
  const rawId16 = () => getters.id;
  void getEmail16;
  void wrongType16;
  void rawId16;
}

// #endregion

// #region 17. RemoveSensitive — фільтр ключів за іменем
/*
 * Key Remapping, never
 *
 * 1. Початкові типи / дані
 * type CredentialRecord17 = {
 *   userId: string;
 *   email: string;
 *   passwordHash: string;
 *   refreshToken: string;
 *   isActive: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type RemoveSensitive17<T> = {
 *   [K in keyof T as K extends 'passwordHash' | 'refreshToken'
 *     ? never : K]: T[K];
 * };
 * type PublicCredentials17 = RemoveSensitive17<CredentialRecord17>;
 * function publicCredentials17(
 *   record: CredentialRecord17
 * ): PublicCredentials17;
 *
 * 3. Правила роботи
 * Створи generic mapped type, що виключає ключі з точними назвами passwordHash і refreshToken.
 * Runtime-функція явно формує об'єкт з userId, email, isActive:
 *   типова декларація сама не прибере секрети.
 * Публічний об'єкт має бути новим.
 * Зверни увагу: фільтрація за назвами не гарантує безпеки всіх майбутніх секретних полів —
 *   для API важливий whitelist.
 *
 * 4. Приклад результату
 * {userId:'u1',email:'a@b.com',passwordHash:'x',refreshToken:'y',isActive:true}
 * → {userId:'u1',email:'a@b.com',isActive:true}
 *
 * 5. Обов’язкові перевірки
 * Точний output, Object.hasOwn/JSON для секретів, незмінність input,
 *   @ts-expect-error доступу до passwordHash у типі PublicCredentials17.
 */

type CredentialRecord17 = {
  userId: string;
  email: string;
  passwordHash: string;
  refreshToken: string;
  isActive: boolean;
};

type RemoveSensitive17<T> = {
  [K in keyof T as K extends "passwordHash" | "refreshToken" ? never : K]: T[K];
};

type PublicCredentials17 = RemoveSensitive17<CredentialRecord17>;

function publicCredentials17(record: CredentialRecord17): PublicCredentials17 {
  return {
    userId: record.userId,
    email: record.email,
    isActive: record.isActive,
  };
}

// Exact output, no secrets, new object, input untouched
{
  const record: CredentialRecord17 = {
    userId: "u1",
    email: "a@b.com",
    passwordHash: "x",
    refreshToken: "y",
    isActive: true,
  };
  const recordCopy = { ...record };
  const result = publicCredentials17(record);

  // Checked before deepEqual: it narrows result to the expected literal shape
  assert.equal(Object.hasOwn(result, "passwordHash"), false);
  assert.equal(Object.hasOwn(result, "refreshToken"), false);

  const json = JSON.stringify(result);
  assert.ok(!json.includes("passwordHash"));
  assert.ok(!json.includes("refreshToken"));
  assert.equal(json, '{"userId":"u1","email":"a@b.com","isActive":true}');

  assert.deepEqual(result, { userId: "u1", email: "a@b.com", isActive: true });
  assert.notEqual(result, record);
  assert.deepEqual(record, recordCopy);
}

// isActive=false is kept
assert.equal(
  publicCredentials17({
    userId: "u2",
    email: "c@d.com",
    passwordHash: "x",
    refreshToken: "y",
    isActive: false,
  }).isActive,
  false,
);

// Compile-time: secrets are not part of PublicCredentials17
{
  const pub: PublicCredentials17 = {
    userId: "u1",
    email: "a@b.com",
    isActive: true,
  };

  // @ts-expect-error - passwordHash was removed from the type
  const hash17 = () => pub.passwordHash;
  // @ts-expect-error - refreshToken was removed from the type
  const token17 = () => pub.refreshToken;
  void hash17;
  void token17;
}
const withSecret17: PublicCredentials17 = {
  userId: "u1",
  email: "a@b.com",
  isActive: true,
  // @ts-expect-error - passwordHash is not allowed in PublicCredentials17
  passwordHash: "x",
};
void withSecret17;

// #endregion

// #region 18. OnlyNumberFields — фільтрувати за типом значення
/*
 * Key Remapping + Conditional Types
 *
 * 1. Початкові типи / дані
 * type WarehouseCounters18 = {
 *   sku: string;
 *   units: number;
 *   reserved: number;
 *   updatedAt: Date;
 *   active: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type NumericFields18<T> = {
 *   [K in keyof T as T[K] extends number ? K : never]: T[K];
 * };
 * type NumericCounters18 = NumericFields18<WarehouseCounters18>;
 * function sumWarehouseCounters18(
 *   counters: NumericCounters18
 * ): number;
 *
 * 3. Правила роботи
 * NumericCounters18 повинен мати лише units та reserved.
 * Функція повертає units+reserved.
 * Не потрібно писати generic runtime-функцію.
 * Від'ємні значення дозволені для тренування типів, додаткової валідації немає.
 *
 * 4. Приклад результату
 * sumWarehouseCounters18({units:10,reserved:3}) → 13
 *
 * 5. Обов’язкові перевірки
 * 0, додатні/від'ємні значення;
 * TypeScript-заборона sku/active у NumericCounters18;
 * перевірка наявності двох полів.
 */

type WarehouseCounters18 = {
  sku: string;
  units: number;
  reserved: number;
  updatedAt: Date;
  active: boolean;
};
type NumericFields18<T> = {
  [K in keyof T as T[K] extends number ? K : never]: T[K];
};
type NumericCounters18 = NumericFields18<WarehouseCounters18>;

function sumWarehouseCounters18(counters: NumericCounters18): number {
  return counters.reserved + counters.units;
}

assert.equal(sumWarehouseCounters18({ units: 10, reserved: 3 }), 13);

// 0, positive and negative values
assert.equal(sumWarehouseCounters18({ units: 0, reserved: 0 }), 0);
assert.equal(sumWarehouseCounters18({ units: 0, reserved: 7 }), 7);
assert.equal(sumWarehouseCounters18({ units: 25, reserved: 0 }), 25);
assert.equal(sumWarehouseCounters18({ units: -5, reserved: 3 }), -2);
assert.equal(sumWarehouseCounters18({ units: -4, reserved: -6 }), -10);

// Exactly two fields: units and reserved
{
  const numericKeys18: (keyof NumericCounters18)[] = ["units", "reserved"];
  assert.equal(numericKeys18.length, 2);

  // @ts-expect-error - sku is a string, so it was filtered out
  const skuKey18: keyof NumericCounters18 = "sku";
  // @ts-expect-error - active is a boolean, so it was filtered out
  const activeKey18: keyof NumericCounters18 = "active";
  // @ts-expect-error - updatedAt is a Date, not a number
  const updatedAtKey18: keyof NumericCounters18 = "updatedAt";
  void skuKey18;
  void activeKey18;
  void updatedAtKey18;
}

// Compile-time: sku/active are not allowed, both numeric fields are required
const withSku18: NumericCounters18 = {
  units: 1,
  reserved: 2,
  // @ts-expect-error - sku is not part of NumericCounters18
  sku: "A-1",
};
const withActive18: NumericCounters18 = {
  units: 1,
  reserved: 2,
  // @ts-expect-error - active is not part of NumericCounters18
  active: true,
};
// @ts-expect-error - reserved is missing
const missingReserved18: NumericCounters18 = { units: 1 };
void withSku18;
void withActive18;
void missingReserved18;

// #endregion

// #region 19. ChangeHandlers — події зміни властивостей
/*
 * Key Remapping + Template Literal Types
 *
 * 1. Початкові типи / дані
 * type ShipmentFields19 = {
 *   address: string;
 *   weightKg: number;
 *   delivered: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type ChangeHandlers19<T> = {
 *   [K in keyof T as K extends string
 *     ? `${K}Changed` : never]: (value: T[K]) => void;
 * };
 * type ShipmentHandlers19 = ChangeHandlers19<ShipmentFields19>;
 * function registerShipmentHandlers19(
 *   logs: string[]
 * ): ShipmentHandlers19;
 *
 * 3. Правила роботи
 * Поверни три обробники addressChanged, weightKgChanged, deliveredChanged.
 * Кожен додає рядок у logs: 'address:<value>', 'weight:<value>', 'delivered:<value>'.
 * Наприклад deliveredChanged(false) додає 'delivered:false'.
 * Типи параметрів повинні виводитися з оригінального поля.
 * Не реалізовуй EventEmitter, достатньо об'єкта функцій.
 *
 * 4. Приклад результату
 * const logs:string[]=[];
 * const h=registerShipmentHandlers19(logs);
 * h.weightKgChanged(2.5);
 * → logs=['weight:2.5']
 *
 * 5. Обов’язкові перевірки
 * Три виклики, порядок логів, правильні типи аргументів, @ts-expect-error для weightKgChanged('2'),
 *   відсутність extra handler.
 */

type ShipmentFields19 = {
  address: string;
  weightKg: number;
  delivered: boolean;
};

type ChangeHandlers19<T> = {
  [K in keyof T as K extends string ? `${K}Changed` : never]: (
    value: T[K],
  ) => void;
};

type ShipmentHandlers19 = ChangeHandlers19<ShipmentFields19>;

function registerShipmentHandlers19(logs: string[]): ShipmentHandlers19 {
  return {
    addressChanged: (value: string) => logs.push(`address:${value}`),
    weightKgChanged: (value: number) => logs.push(`weight:${value}`),
    deliveredChanged: (value: boolean) => logs.push(`delivered:${value}`),
  };
}

// Example from the task
{
  const logs: string[] = [];
  const h = registerShipmentHandlers19(logs);
  h.weightKgChanged(2.5);
  assert.deepEqual(logs, ["weight:2.5"]);
}

// Three calls, logs keep the call order
{
  const logs: string[] = [];
  const h = registerShipmentHandlers19(logs);

  h.deliveredChanged(false);
  h.addressChanged("Kyiv, Khreshchatyk 1");
  h.weightKgChanged(0);
  h.deliveredChanged(true);

  assert.deepEqual(logs, [
    "delivered:false",
    "address:Kyiv, Khreshchatyk 1",
    "weight:0",
    "delivered:true",
  ]);
}

// Exactly three handlers, no extra ones
{
  const h = registerShipmentHandlers19([]);
  assert.deepEqual(Object.keys(h).sort(), [
    "addressChanged",
    "deliveredChanged",
    "weightKgChanged",
  ]);
}

// Compile-time: argument types come from ShipmentFields19
{
  const h = registerShipmentHandlers19([]);

  // @ts-expect-error - weightKg is a number, '2' is a string
  const wrongWeight19 = () => h.weightKgChanged("2");
  // @ts-expect-error - delivered is a boolean
  const wrongDelivered19 = () => h.deliveredChanged("yes");
  // @ts-expect-error - address is a string
  const wrongAddress19 = () => h.addressChanged(42);
  // @ts-expect-error - there is no statusChanged handler
  const extraHandler19 = () => h.statusChanged("x");
  void wrongWeight19;
  void wrongDelivered19;
  void wrongAddress19;
  void extraHandler19;
}
const extraHandlerObject19: ShipmentHandlers19 = {
  addressChanged: () => {},
  weightKgChanged: () => {},
  deliveredChanged: () => {},
  // @ts-expect-error - statusChanged is not part of ShipmentHandlers19
  statusChanged: () => {},
};
void extraHandlerObject19;

// #endregion

// #region 20. PrefixKeys — додати префікс до ключів
/*
 * Key Remapping + Generics
 *
 * 1. Початкові типи / дані
 * type SessionInfo20 = {
 *   id: string;
 *   expiresIn: number;
 *   active: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type PrefixKeys20<T, Prefix extends string> = {
 *   [K in keyof T as K extends string
 *     ? `${Prefix}${Capitalize<K>}` : never]: T[K];
 * };
 * type PreviousSession20 = PrefixKeys20<SessionInfo20, 'previous'>;
 * function makePreviousSession20(
 *   value: SessionInfo20
 * ): PreviousSession20;
 *
 * 3. Правила роботи
 * Новий тип повинен мати previousId, previousExpiresIn, previousActive зі збереженням типів.
 * Функція повертає новий об'єкт із цими трьома ключами.
 * Для runtime не потрібно будувати універсальне перетворення довільного T —
 *   достатньо спеціалізованої функції, але тип PrefixKeys20 має бути універсальним.
 *
 * 4. Приклад результату
 * {id:'s1',expiresIn:60,active:false}
 * → {previousId:'s1',previousExpiresIn:60,previousActive:false}
 *
 * 5. Обов’язкові перевірки
 * Усі три ключі, false і 0, немає старих назв у результаті, compile-time заборона previousEmail,
 *   незмінність вихідного об'єкта.
 */

type SessionInfo20 = {
  id: string;
  expiresIn: number;
  active: boolean;
};

type PrefixKeys20<T, Prefix extends string> = {
  [K in keyof T as K extends string
    ? `${Prefix}${Capitalize<K>}`
    : never]: T[K];
};

type PreviousSession20 = PrefixKeys20<SessionInfo20, "previous">;

function makePreviousSession20(value: SessionInfo20): PreviousSession20 {
  return {
    previousId: value.id,
    previousExpiresIn: value.expiresIn,
    previousActive: value.active,
  };
}

// Example from the task: all three keys, false and 0, input untouched
{
  const session: SessionInfo20 = { id: "s1", expiresIn: 60, active: false };
  const sessionCopy = { ...session };
  const result = makePreviousSession20(session);

  // Checked before deepEqual: it narrows result to the expected literal shape
  assert.equal(Object.hasOwn(result, "id"), false);
  assert.equal(Object.hasOwn(result, "expiresIn"), false);
  assert.equal(Object.hasOwn(result, "active"), false);

  assert.deepEqual(result, {
    previousId: "s1",
    previousExpiresIn: 60,
    previousActive: false,
  });
  assert.notEqual(result, session);
  assert.deepEqual(session, sessionCopy);
}

// 0 is kept as is
{
  const result = makePreviousSession20({ id: "s2", expiresIn: 0, active: true });
  assert.equal(result.previousExpiresIn, 0);
  assert.equal(result.previousActive, true);
}

// Compile-time: types are preserved, old and unknown names are not allowed
{
  const result = makePreviousSession20({ id: "s1", expiresIn: 60, active: false });
  const id: string = result.previousId;
  const expiresIn: number = result.previousExpiresIn;
  const active: boolean = result.previousActive;
  void id;
  void expiresIn;
  void active;

  // @ts-expect-error - SessionInfo20 has no email, so there is no previousEmail
  const previousEmail20 = () => result.previousEmail;
  // @ts-expect-error - the old name id is not part of PreviousSession20
  const oldId20 = () => result.id;
  // @ts-expect-error - previousExpiresIn is a number
  const wrongType20: string = result.previousExpiresIn;
  void previousEmail20;
  void oldId20;
  void wrongType20;
}

// PrefixKeys20 is generic: works with another prefix
{
  const next: PrefixKeys20<SessionInfo20, "next"> = {
    nextId: "s3",
    nextExpiresIn: 120,
    nextActive: true,
  };
  assert.equal(next.nextId, "s3");
}

// #endregion
