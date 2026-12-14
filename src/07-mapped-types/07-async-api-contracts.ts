import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 7 — Async, API та типобезпечні контракти

// #region 31. ApiList — типізований список із метаданими
/*
 * Pick, Record, Awaited
 *
 * 1. Початкові типи / дані
 * type StationPoint31 = {
 *   id: string;
 *   name: string;
 *   latitude: number;
 *   longitude: number;
 *   internalNote: string;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type PublicStation31 = Omit<StationPoint31, 'internalNote'>;
 * type ListResponse31<T> = { items: T[]; total: number };
 * async function getStationList31(
 *   stations: readonly StationPoint31[]
 * ): Promise<ListResponse31<PublicStation31>>;
 *
 * 3. Правила роботи
 * Побудуй новий items-масив із публічних станцій без internalNote.
 * total дорівнює кількості станцій;
 * вхідний масив і об'єкти не змінюються.
 * Визнач тип StationListData31 через Awaited<ReturnType<typeof getStationList31>>
 *   без ручного дублювання форми відповіді.
 *
 * 4. Приклад результату
 * Два StationPoint31 на вході → items із 2 публічних об'єктів, total=2;
 * internalNote ніде не присутній.
 *
 * 5. Обов’язкові перевірки
 * Порожній/непорожній список, точний total, відсутність internalNote через JSON, незмінність
 *   вхідних об'єктів, виведений StationListData31.
 */

type StationPoint31 = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  internalNote: string;
};

type PublicStation31 = Omit<StationPoint31, "internalNote">;
type ListResponse31<T> = { items: T[]; total: number };

async function getStationList31(
  stations: readonly StationPoint31[],
): Promise<ListResponse31<PublicStation31>> {
  const publicStation31 = stations.map((station) => {
    return {
      id: station.id,
      name: station.name,
      latitude: station.latitude,
      longitude: station.longitude,
    };
  });

  return {
    items: publicStation31,
    total: publicStation31.length,
  };
}

type StationListData31 = Awaited<ReturnType<typeof getStationList31>>;

function makeStations31(): StationPoint31[] {
  return [
    {
      id: "s1",
      name: "North",
      latitude: 50.45,
      longitude: 30.52,
      internalNote: "gate code 1234",
    },
    {
      id: "s2",
      name: "South",
      latitude: 46.48,
      longitude: 30.73,
      internalNote: "night guard",
    },
  ];
}

// Empty list
{
  const result = await getStationList31([]);
  assert.deepEqual(result, { items: [], total: 0 });
}

// Non-empty list: exact total, no internalNote, inputs untouched
{
  const stations = makeStations31();
  const result = await getStationList31(stations);

  assert.equal(result.total, 2);
  assert.equal(result.items.length, 2);
  assert.ok(!JSON.stringify(result).includes("internalNote"));
  assert.deepEqual(result.items, [
    { id: "s1", name: "North", latitude: 50.45, longitude: 30.52 },
    { id: "s2", name: "South", latitude: 46.48, longitude: 30.73 },
  ]);

  assert.deepEqual(stations, makeStations31());
  assert.notEqual(result.items[0], stations[0]);
}

// StationListData31 is inferred from the function (no manual copy of the shape)
{
  const data: StationListData31 = await getStationList31(makeStations31());
  const total: number = data.total;
  const name: string = data.items[0].name;
  assert.equal(total, 2);
  assert.equal(name, "North");

  // @ts-expect-error - internalNote is not part of the public station
  const note31 = () => data.items[0].internalNote;
  void note31;
}

// #endregion

// #region 32. ResultMap — повідомлення про помилки з типом коду
/*
 * Record, Exclude, Discriminated Unions
 *
 * 1. Початкові типи / дані
 * type ServiceErrorCode32 =
 *   | 'NOT_FOUND' | 'FORBIDDEN' | 'TIMEOUT' | 'BAD_INPUT';
 *
 * 2. Що оголосити й реалізувати
 * type UserFacingError32 = Exclude<ServiceErrorCode32, 'BAD_INPUT'>;
 * const ERROR_MESSAGES_32: Record<UserFacingError32, string> = ...;
 * type ServiceResult32<T> =
 *   | {ok:true;data:T}
 *   | {ok:false;code:ServiceErrorCode32};
 * function explainResult32<T>(
 *   result: ServiceResult32<T>
 * ): string;
 *
 * 3. Правила роботи
 * Створи тексти трьох помилок у ERROR_MESSAGES_32.
 * explainResult32 при ok=true повертає 'SUCCESS'.
 * Для BAD_INPUT повертає 'Invalid input' окремо;
 * для інших кодів дістає повідомлення з Record.
 * Немає потреби перетворювати T у рядок.
 * Функція має коректно звужувати discriminated union.
 *
 * 4. Приклад результату
 * {ok:false,code:'TIMEOUT'} → текст із ERROR_MESSAGES_32.TIMEOUT
 * {ok:false,code:'BAD_INPUT'} → 'Invalid input'
 * {ok:true,data:{id:'1'}} → 'SUCCESS'
 *
 * 5. Обов’язкові перевірки
 * Усі 4 коди, успіх, пропущений Record-ключ, @ts-expect-error невідомого error code,
 *   відсутній доступ до data у failure-гілці.
 */

type ServiceErrorCode32 = "NOT_FOUND" | "FORBIDDEN" | "TIMEOUT" | "BAD_INPUT";
type UserFacingError32 = Exclude<ServiceErrorCode32, "BAD_INPUT">;

const ERROR_MESSAGES_32: Record<UserFacingError32, string> = {
  NOT_FOUND: "The requested resource was not found",
  FORBIDDEN: "You do not have permission to perform this action",
  TIMEOUT: "The service did not respond in time, please try again",
};

type ServiceResult32<T> =
  | { ok: true; data: T }
  | { ok: false; code: ServiceErrorCode32 };

function explainResult32<T>(result: ServiceResult32<T>): string {
  if (result.ok === true) {
    return "SUCCESS";
  }

  if (result.code === "BAD_INPUT") return "Invalid input";

  return ERROR_MESSAGES_32[result.code];
}

// Success
assert.equal(explainResult32({ ok: true, data: { id: "1" } }), "SUCCESS");

// All 4 codes
assert.equal(
  explainResult32({ ok: false, code: "NOT_FOUND" }),
  ERROR_MESSAGES_32.NOT_FOUND,
);
assert.equal(
  explainResult32({ ok: false, code: "FORBIDDEN" }),
  ERROR_MESSAGES_32.FORBIDDEN,
);
assert.equal(
  explainResult32({ ok: false, code: "TIMEOUT" }),
  ERROR_MESSAGES_32.TIMEOUT,
);
assert.equal(
  explainResult32({ ok: false, code: "BAD_INPUT" }),
  "Invalid input",
);

// Compile-time: a missing Record key
// @ts-expect-error - TIMEOUT is missing
const missingMessage32: Record<UserFacingError32, string> = {
  NOT_FOUND: "Not found",
  FORBIDDEN: "Forbidden",
};
void missingMessage32;

// Compile-time: unknown error code
// @ts-expect-error - CONFLICT is not a ServiceErrorCode32
const unknownCode32: ServiceResult32<string> = { ok: false, code: "CONFLICT" };
void unknownCode32;

// Compile-time: no access to data in the failure branch
const readData32 = (result: ServiceResult32<{ id: string }>) => {
  if (result.ok) {
    return result.data.id;
  }
  // @ts-expect-error - data exists only when ok: true
  return result.data;
};
void readData32;

// #endregion

// #region 33. TypedConfigLoader — завантаження і дефолти
/*
 * Required, Partial, Record, Promise
 *
 * 1. Початкові типи / дані
 * type AppConfig33 = {
 *   host: string;
 *   port: number;
 *   secure: boolean;
 * };
 * type ConfigEnvironment33 = 'test' | 'production';
 *
 * 2. Що оголосити й реалізувати
 * type EnvConfigMap33 = Record<ConfigEnvironment33, AppConfig33>;
 * type EnvConfigOverrides33 = Partial<Record<
 *   ConfigEnvironment33,
 *   Partial<AppConfig33>
 * >>;
 * function loadAppConfig33(
 *   env: ConfigEnvironment33,
 *   defaults: EnvConfigMap33,
 *   overrides: EnvConfigOverrides33
 * ): Promise<Readonly<AppConfig33>>;
 *
 * 3. Правила роботи
 * Реалізуй async-функцію, яка зливає config вибраного env із overrides[env].
 * Для кожного поля значення overrides із undefined не має замінити default.
 * 0 та false — допустимі.
 * Поверни новий об'єкт;
 * інші середовища не змінюй.
 * Вбудований Required тут не обов'язковий, бо AppConfig33 вже повний;
 * використовуємо Partial для patch і Readonly для результату.
 *
 * 4. Приклад результату
 * defaults.production={host:'api',port:443,secure:true}
 * overrides.production={secure:false,port:0}
 * → {host:'api',port:0,secure:false}
 *
 * 5. Обов’язкові перевірки
 * Обидва середовища, {}, false/0/undefined, Promise, відсутність мутації,
 *   @ts-expect-error зміни readonly port.
 */

type AppConfig33 = {
  host: string;
  port: number;
  secure: boolean;
};
type ConfigEnvironment33 = "test" | "production";

type EnvConfigMap33 = Record<ConfigEnvironment33, AppConfig33>;
type EnvConfigOverrides33 = Partial<
  Record<ConfigEnvironment33, Partial<AppConfig33>>
>;

async function loadAppConfig33(
  env: ConfigEnvironment33,
  defaults: EnvConfigMap33,
  overrides: EnvConfigOverrides33,
): Promise<Readonly<AppConfig33>> {
  const base = defaults[env];
  const patch = overrides[env] ?? {};

  // Per field: undefined keeps the default, 0 and false replace it (?? not ||)
  return {
    host: patch.host ?? base.host,
    port: patch.port ?? base.port,
    secure: patch.secure ?? base.secure,
  };
}

function makeDefaults33(): EnvConfigMap33 {
  return {
    test: { host: "localhost", port: 3000, secure: false },
    production: { host: "api", port: 443, secure: true },
  };
}

// Promise
{
  const pending = loadAppConfig33("test", makeDefaults33(), {});
  assert.ok(pending instanceof Promise);
  await pending;
}

// Empty overrides: both environments return their defaults as new objects
{
  const defaults = makeDefaults33();

  const test = await loadAppConfig33("test", defaults, {});
  assert.deepEqual(test, { host: "localhost", port: 3000, secure: false });
  assert.notEqual(test, defaults.test);

  const production = await loadAppConfig33("production", defaults, {});
  assert.deepEqual(production, { host: "api", port: 443, secure: true });
  assert.notEqual(production, defaults.production);
}

// false/0 replace the defaults (example from the task)
{
  const result = await loadAppConfig33("production", makeDefaults33(), {
    production: { secure: false, port: 0 },
  });
  assert.deepEqual(result, { host: "api", port: 0, secure: false });
}

// undefined in overrides does not replace the default
{
  const result = await loadAppConfig33("test", makeDefaults33(), {
    test: { host: undefined, port: 8080 },
  });
  assert.deepEqual(result, { host: "localhost", port: 8080, secure: false });
}

// Only the selected environment is used, nothing is mutated
{
  const defaults = makeDefaults33();
  const overrides: EnvConfigOverrides33 = {
    test: { port: 9999 },
    production: { host: "api-v2" },
  };

  const production = await loadAppConfig33("production", defaults, overrides);
  assert.deepEqual(production, { host: "api-v2", port: 443, secure: true });

  assert.deepEqual(defaults, makeDefaults33());
  assert.deepEqual(overrides, {
    test: { port: 9999 },
    production: { host: "api-v2" },
  });
}

// Compile-time: the result is readonly (never called)
const mutateConfig33 = async () => {
  const config = await loadAppConfig33("test", makeDefaults33(), {});
  // @ts-expect-error - port is readonly in the result
  config.port = 1;
};
void mutateConfig33;

// #endregion

// #region 34. TypedCommandBus — диспетчер команд
/*
 * Mapped Types, Generics, Record
 *
 * 1. Початкові типи / дані
 * type Commands34 = {
 *   'stock.reserve': {sku:string;qty:number};
 *   'stock.release': {sku:string;qty:number};
 *   'stock.count': {sku:string};
 * };
 * type CommandResponse34 = {
 *   'stock.reserve': {reserved:boolean};
 *   'stock.release': {released:boolean};
 *   'stock.count': {available:number};
 * };
 *
 * 2. Що оголосити й реалізувати
 * type CommandHandlers34 = {
 *   [K in keyof Commands34]: (
 *     payload: Commands34[K]
 *   ) => Promise<CommandResponse34[K]>;
 * };
 * class CommandBus34 {
 *   constructor(private readonly handlers: CommandHandlers34) {}
 *   execute<K extends keyof Commands34>(
 *     command: K,
 *     payload: Commands34[K]
 *   ): Promise<CommandResponse34[K]>;
 * }
 *
 * 3. Правила роботи
 * Створи три handler-заглушки: reserve -> {reserved:qty>0}, release -> {released:qty>0},
 *   count -> {available:42}.
 * execute знаходить відповідний handler за назвою та повертає Promise його результату.
 * У складних випадках індексації можеш обґрунтовано використати локальний as,
 *   але any не використовуй.
 * Валідацію runtime-параметрів тут не робимо.
 *
 * 4. Приклад результату
 * await bus.execute('stock.reserve',{sku:'A',qty:2}) → {reserved:true}
 * await bus.execute('stock.count',{sku:'A'}) → {available:42}
 *
 * 5. Обов’язкові перевірки
 * Усі три команди;
 * точний тип відповіді для кожної;
 * невалідний command і payload — помилка TS;
 * відсутній handler у типізованому об'єкті.
 */

type Commands34 = {
  "stock.reserve": { sku: string; qty: number };
  "stock.release": { sku: string; qty: number };
  "stock.count": { sku: string };
};

type CommandResponse34 = {
  "stock.reserve": { reserved: boolean };
  "stock.release": { released: boolean };
  "stock.count": { available: number };
};

type CommandHandlers34 = {
  [K in keyof Commands34]: (
    payload: Commands34[K],
  ) => Promise<CommandResponse34[K]>;
};

const handlers: CommandHandlers34 = {
  "stock.reserve": async (payload) => {
    return {
      reserved: payload.qty > 0,
    };
  },
  "stock.release": async (payload) => {
    return {
      released: payload.qty > 0,
    };
  },
  "stock.count": async () => {
    return {
      available: 42,
    };
  },
};

class CommandBus34 {
  constructor(private readonly handlers: CommandHandlers34) {}

  execute<K extends keyof Commands34>(
    command: K,
    payload: Commands34[K],
  ): Promise<CommandResponse34[K]> {
    return this.handlers[command](payload);
  }
}

// All three commands, exact response type for each
{
  const bus = new CommandBus34(handlers);

  const reserve: { reserved: boolean } = await bus.execute("stock.reserve", {
    sku: "A",
    qty: 2,
  });
  assert.deepEqual(reserve, { reserved: true });

  const release: { released: boolean } = await bus.execute("stock.release", {
    sku: "A",
    qty: 0,
  });
  assert.deepEqual(release, { released: false });

  const count: { available: number } = await bus.execute("stock.count", {
    sku: "A",
  });
  assert.deepEqual(count, { available: 42 });

  // @ts-expect-error - the reserve response has no 'released'
  const wrongField34 = () => reserve.released;
  void wrongField34;
}

// Compile-time: invalid command and payload (never called)
const wrongCommands34 = async (bus: CommandBus34) => {
  // @ts-expect-error - 'stock.move' is not a command
  await bus.execute("stock.move", { sku: "A" });
  // @ts-expect-error - stock.reserve requires qty
  await bus.execute("stock.reserve", { sku: "A" });
  // @ts-expect-error - qty must be a number
  await bus.execute("stock.release", { sku: "A", qty: "2" });
};
void wrongCommands34;

// Compile-time: a missing handler in the typed object
// @ts-expect-error - stock.count handler is missing
const missingHandler34: CommandHandlers34 = {
  "stock.reserve": async (payload) => ({ reserved: payload.qty > 0 }),
  "stock.release": async (payload) => ({ released: payload.qty > 0 }),
};
void missingHandler34;

// #endregion

// #region 35. TypedCache — кеш результату асинхронної функції
/*
 * keyof, ReturnType, Awaited, Generics
 *
 * 1. Початкові типи / дані
 * async function fetchPrice35(sku: string): Promise<{
 *   sku: string;
 *   price: number;
 * }> {
 *   return {sku,price:100};
 * }
 *
 * 2. Що оголосити й реалізувати
 * type PriceData35 = Awaited<ReturnType<typeof fetchPrice35>>;
 * class PriceCache35 {
 *   private readonly cache = new Map<string, PriceData35>();
 *   async get(sku: string): Promise<PriceData35>;
 *   invalidate(sku: string): void;
 *   clear(): void;
 * }
 *
 * 3. Правила роботи
 * get повертає кешований результат, якщо він є;
 * інакше викликає fetchPrice35(sku), зберігає його й повертає.
 * invalidate видаляє один ключ, clear видаляє все.
 * Для тестування кількості викликів дозволено передати в конструктор необов'язкову
 *   async-функцію зі сигнатурою typeof fetchPrice35 і використовувати її замість fetchPrice35.
 * Не потрібно кешувати in-flight Promise — це буде окрема тема.
 *
 * 4. Приклад результату
 * await cache.get('A') → {sku:'A',price:100}
 * другий get('A') → той самий кешований запис;
 * invalidate('A') → наступний get знову викликає loader
 *
 * 5. Обов’язкові перевірки
 * Повторний get, різні ключі, invalidate, clear, кількість викликів loader,
 *   тип PriceData35 без ручного копіювання полів.
 */

async function fetchPrice35(sku: string): Promise<{
  sku: string;
  price: number;
}> {
  return { sku, price: 100 };
}

type PriceData35 = Awaited<ReturnType<typeof fetchPrice35>>;

class PriceCache35 {
  private readonly cache = new Map<string, PriceData35>();

  // Optional loader for tests; the real fetchPrice35 is used by default
  constructor(private readonly loader: typeof fetchPrice35 = fetchPrice35) {}

  async get(sku: string): Promise<PriceData35> {
    const cachedData = this.cache.get(sku);
    if (cachedData !== undefined) {
      return cachedData;
    } else {
      const data = await this.loader(sku);
      this.cache.set(sku, data);

      return data;
    }
  }

  invalidate(sku: string): void {
    this.cache.delete(sku);
  }

  clear(): void {
    this.cache.clear();
  }
}

// A loader with the fetchPrice35 signature that counts its calls
function makeCountingLoader35() {
  const calls: string[] = [];
  const loader: typeof fetchPrice35 = async (sku) => {
    calls.push(sku);
    return { sku, price: 100 };
  };
  return { calls, loader };
}

// Repeated get: the loader is called once, the cached record is returned
{
  const { calls, loader } = makeCountingLoader35();
  const cache = new PriceCache35(loader);

  const first = await cache.get("A");
  const second = await cache.get("A");

  assert.deepEqual(first, { sku: "A", price: 100 });
  assert.equal(second, first); // the same cached record
  assert.deepEqual(calls, ["A"]);
}

// Different keys are cached separately
{
  const { calls, loader } = makeCountingLoader35();
  const cache = new PriceCache35(loader);

  await cache.get("A");
  await cache.get("B");
  await cache.get("A");
  await cache.get("B");

  assert.deepEqual(calls, ["A", "B"]);
}

// invalidate removes one key only
{
  const { calls, loader } = makeCountingLoader35();
  const cache = new PriceCache35(loader);

  await cache.get("A");
  await cache.get("B");
  cache.invalidate("A");
  await cache.get("A");
  await cache.get("B");

  assert.deepEqual(calls, ["A", "B", "A"]);
}

// clear removes everything
{
  const { calls, loader } = makeCountingLoader35();
  const cache = new PriceCache35(loader);

  await cache.get("A");
  await cache.get("B");
  cache.clear();
  await cache.get("A");
  await cache.get("B");

  assert.deepEqual(calls, ["A", "B", "A", "B"]);
}

// PriceData35 is inferred from fetchPrice35 (no manual copy of the fields)
{
  const data: PriceData35 = await fetchPrice35("A");
  const price: number = data.price;
  assert.equal(price, 100);

  // @ts-expect-error - fetchPrice35 does not return currency
  const currency35 = () => data.currency;
  void currency35;
}

// #endregion
