import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 12 — Generic Classes

// #region 56. LruCache — Generic-кеш
/*
 * class LruCache56<TKey, TValue>
 *
 * Реалізуй Map-кеш із capacity: set, get, has, size.
 * При переповненні витісняй найдавніше використаний ключ.
 * Успішний get і set наявного ключа оновлюють недавність.
 * capacity має бути додатним цілим.
 *
 * Що перевірити:
 * Capacity=2, витіснення, get перед витісненням, перезапис, capacity=0, NaN, 1.5.
 * Перевір string→number та number→string.
 */

class LruCache56<TKey, TValue> {
  private storage = new Map<TKey, TValue>();
  private readonly capacity: number;

  constructor(capacity: number) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new Error("Capacity must be a positive integer");
    }

    this.capacity = capacity;
  }

  set(key: TKey, value: TValue): void {
    if (!this.has(key)) {
      if (this.storage.size >= this.capacity) {
        const firstKey = this.storage.keys().next().value;
        if (firstKey !== undefined) {
          this.storage.delete(firstKey);
        }
      }
    } else {
      this.storage.delete(key);
    }

    this.storage.set(key, value);
  }

  get(key: TKey): TValue | undefined {
    if (!this.has(key)) {
      return undefined;
    }

    const value = this.storage.get(key)!;
    this.storage.delete(key);
    this.storage.set(key, value);

    return value;
  }

  has(key: TKey): boolean {
    return this.storage.has(key);
  }

  size(): number {
    return this.storage.size;
  }
}

// string → number: get() before the overflow protects "1", so "2" is evicted.
const cache1 = new LruCache56<string, number>(2);

cache1.set("1", 1);
cache1.set("2", 2);
assert.equal(cache1.size(), 2);

assert.equal(cache1.get("1"), 1);

cache1.set("3", 3);
assert.equal(cache1.has("2"), false);
assert.equal(cache1.has("1"), true);
assert.equal(cache1.has("3"), true);
assert.equal(cache1.size(), 2);
assert.equal(cache1.get("missing"), undefined);

// Overwriting an existing key updates the value and its recency, without eviction.
cache1.set("1", 10);
assert.equal(cache1.size(), 2);
assert.equal(cache1.get("1"), 10);

cache1.set("4", 4);
assert.equal(cache1.has("3"), false);
assert.equal(cache1.has("1"), true);

// Without get(), the oldest key is evicted.
const cache2 = new LruCache56<number, string>(2);

cache2.set(1, "1");
cache2.set(2, "2");
cache2.set(3, "3");
assert.equal(cache2.has(1), false);
assert.equal(cache2.get(2), "2");
assert.equal(cache2.get(3), "3");

// number → string: get() before the overflow protects 1.
const cache3 = new LruCache56<number, string>(2);

cache3.set(1, "1");
cache3.set(2, "2");
assert.equal(cache3.get(1), "1");
cache3.set(3, "3");
assert.equal(cache3.has(2), false);
assert.equal(cache3.has(1), true);

// Invalid capacity values: 0, NaN, 1.5 and negative numbers.
assert.throws(() => new LruCache56<string, number>(0));
assert.throws(() => new LruCache56<string, number>(Number.NaN));
assert.throws(() => new LruCache56<string, number>(1.5));
assert.throws(() => new LruCache56<string, number>(-2));

// @ts-expect-error - the value type of LruCache56<string, number> is number
const setWrongValueType56 = () => cache1.set("5", "five");

// #endregion

// #region 57. StateMachine — типізовані переходи
/*
 * class StateMachine57<TState extends string>
 *
 * Конструктор отримує initialState і Partial<Record<TState, readonly TState[]>>.
 * Методи getState(), canTransition(next), transition(next).
 * Тип OrderStage57: created, paid, shipped, delivered, cancelled.
 * created→paid/cancelled;
 * paid→shipped/cancelled;
 * shipped→delivered.
 *
 * Що перевірити:
 * Успішний ланцюжок, скасування, неправильний перехід, термінальний стан,
 *   canTransition без мутації, недопустимий статус на рівні TS.
 */

type OrderStage57 = "created" | "paid" | "shipped" | "delivered" | "cancelled";

class StateMachine57<TState extends string> {
  private currentState: TState;
  private readonly transitions: Partial<Record<TState, readonly TState[]>>;

  constructor(
    initialState: TState,
    transitions: Partial<Record<TState, readonly TState[]>>,
  ) {
    this.transitions = transitions;
    this.currentState = initialState;
  }

  getState(): TState {
    return this.currentState;
  }

  canTransition(next: TState): boolean {
    const allowedStatuses = this.transitions[this.currentState];

    if (!allowedStatuses) return false;

    return allowedStatuses.includes(next);
  }

  transition(next: TState): void {
    if (!this.canTransition(next)) {
      throw new Error(
        `Invalid transition from "${this.currentState}" to "${next}"`,
      );
    }

    this.currentState = next;
  }
}

const orderTransitions: Partial<Record<OrderStage57, readonly OrderStage57[]>> =
  {
    created: ["paid", "cancelled"],
    paid: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
  };

// 1. Успішний ланцюжок переходів: created -> paid -> shipped -> delivered
const machine = new StateMachine57<OrderStage57>("created", orderTransitions);
assert.equal(machine.getState(), "created");

assert.equal(machine.canTransition("paid"), true);
machine.transition("paid");
assert.equal(machine.getState(), "paid");

assert.equal(machine.canTransition("shipped"), true);
machine.transition("shipped");
assert.equal(machine.getState(), "shipped");

assert.equal(machine.canTransition("delivered"), true);
machine.transition("delivered");
assert.equal(machine.getState(), "delivered");

// 2. Скасування (з created )
const machine2 = new StateMachine57<OrderStage57>("created", orderTransitions);
assert.equal(machine2.getState(), "created");

assert.equal(machine2.canTransition("cancelled"), true);
machine2.transition("cancelled");
assert.equal(machine2.getState(), "cancelled");

// 3. Неправильний перехід (наприклад, created -> shipped)
const machine3 = new StateMachine57<OrderStage57>("created", orderTransitions);
assert.equal(machine3.canTransition("shipped"), false);

assert.throws(() => machine3.transition("shipped"), Error);
assert.equal(machine3.getState(), "created");

// #endregion

// #region 58. ServiceRegistry — типобезпечний реєстр
/*
 * class ServiceRegistry58<TServices extends object>
 *
 * Реалізуй register<K extends keyof TServices>(key:K, service:TServices[K]) і
 *   resolve<K extends keyof TServices>(key:K):TServices[K]|undefined.
 * Тип ApplicationServices58 містить logger.log, clock.now та counter.increment.
 *
 * Що перевірити:
 * Три сервіси, виклики методів, відсутній сервіс, перезапис.
 * Заборони невідомий ключ і неправильну структуру сервісу.
 */

class ServiceRegistry58<TServices extends object> {
  private readonly services: Partial<TServices> = {};

  register<K extends keyof TServices>(key: K, service: TServices[K]): void {
    this.services[key] = service;
  }

  resolve<K extends keyof TServices>(key: K): TServices[K] | undefined {
    return this.services[key];
  }
}

type ApplicationServices58 = {
  logger: {
    log(message: string): void;
  };
  clock: {
    now(): number;
  };
  counter: {
    increment(): void;
  };
};

// 1. Відсутній сервіс повертає undefined
{
  const registry = new ServiceRegistry58<ApplicationServices58>();

  assert.equal(registry.resolve("logger"), undefined);
  assert.equal(registry.resolve("clock"), undefined);
  assert.equal(registry.resolve("counter"), undefined);
}

// 2. Три сервіси та виклики їхніх методів
{
  const registry = new ServiceRegistry58<ApplicationServices58>();
  const logs: string[] = [];
  let count = 0;

  registry.register("logger", {
    log(message: string) {
      logs.push(message);
    },
  });

  registry.register("clock", {
    now() {
      return 1700000000000;
    },
  });

  registry.register("counter", {
    increment() {
      count += 1;
    },
  });

  const logger = registry.resolve("logger");
  const clock = registry.resolve("clock");
  const counter = registry.resolve("counter");

  assert.ok(logger !== undefined);
  assert.ok(clock !== undefined);
  assert.ok(counter !== undefined);

  logger.log("app started");
  assert.deepEqual(logs, ["app started"]);

  assert.equal(clock.now(), 1700000000000);

  counter.increment();
  counter.increment();
  assert.equal(count, 2);
}

// #endregion

// #region 59. AsyncMemoizer — кешування Promise
/*
 * class AsyncMemoizer59<TKey, TValue>
 *
 * Методи getOrCreate(key, factory), invalidate(key), clear().
 * Зберігай Map<TKey, Promise<TValue>>.
 * Одночасні виклики для одного ключа мають використовувати один Promise.
 * При rejection прибирай запис лише якщо він ще відповідає цьому Promise.
 *
 * Що перевірити:
 * Повторне читання, конкурентні виклики, різні ключі, rejected Promise і повторна спроба,
 *   invalidate, clear, лічильник factory.
 */

class AsyncMemoizer59<TKey, TValue> {
  private readonly storage = new Map<TKey, Promise<TValue>>();

  getOrCreate(
    key: TKey,
    factory: (key: TKey) => Promise<TValue>,
  ): Promise<TValue> {
    const existing = this.storage.get(key);

    if (existing) {
      return existing;
    }

    const promise = factory(key);
    this.storage.set(key, promise);

    promise.catch(() => {
      if (this.storage.get(key) === promise) {
        this.storage.delete(key);
      }
    });

    return promise;
  }

  invalidate(key: TKey): boolean {
    return this.storage.delete(key);
  }

  clear(): void {
    this.storage.clear();
  }
}

function delay<T>(ms: number, fn: () => T | Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      Promise.resolve().then(fn).then(resolve, reject);
    }, ms);
  });
}

// 1. Повторне читання та лічильник factory
{
  const memo = new AsyncMemoizer59<string, number>();
  let calls = 0;

  const factory = async (key: string) => {
    calls += 1;
    return key.length * 10;
  };

  const first = await memo.getOrCreate("abc", factory);
  const second = await memo.getOrCreate("abc", factory);

  assert.equal(first, 30);
  assert.equal(second, 30);
  assert.equal(calls, 1);
}

// 2. Конкурентні виклики для одного ключа використовують один Promise
{
  const memo = new AsyncMemoizer59<string, string>();
  let calls = 0;

  const factory = (key: string) =>
    delay(20, () => {
      calls += 1;
      return `value:${key}`;
    });

  const p1 = memo.getOrCreate("k1", factory);
  const p2 = memo.getOrCreate("k1", factory);

  assert.strictEqual(p1, p2);

  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(r1, "value:k1");
  assert.equal(r2, "value:k1");
  assert.equal(calls, 1);
}

// 3. Різні ключі викликають factory окремо
{
  const memo = new AsyncMemoizer59<string, number>();
  let calls = 0;

  const factory = async (key: string) => {
    calls += 1;
    return key === "a" ? 1 : 2;
  };

  const a = await memo.getOrCreate("a", factory);
  const b = await memo.getOrCreate("b", factory);

  assert.equal(a, 1);
  assert.equal(b, 2);
  assert.equal(calls, 2);
}

// 4. Rejected Promise прибирається і дозволяє повторну спробу
{
  const memo = new AsyncMemoizer59<string, string>();
  let attempts = 0;

  const flakyFactory = async (key: string) => {
    attempts += 1;
    if (attempts === 1) {
      throw new Error(`boom for ${key}`);
    }
    return `recovered:${key}`;
  };

  await assert.rejects(
    () => memo.getOrCreate("item", flakyFactory),
    /boom for item/,
  );

  // Повторний виклик після помилки має викликати factory знову
  const recovered = await memo.getOrCreate("item", flakyFactory);
  assert.equal(recovered, "recovered:item");
  assert.equal(attempts, 2);
}

// 5. При rejection запис видаляється лише якщо він ще відповідає цьому Promise
{
  const memo = new AsyncMemoizer59<string, string>();
  let rejectFirst!: (err: unknown) => void;

  const firstPromise = new Promise<string>((_, reject) => {
    rejectFirst = reject;
  });

  const p1 = memo.getOrCreate("same-key", () => firstPromise);

  // Інвалідуємо та запускаємо новий проміс для того самого ключа
  assert.equal(memo.invalidate("same-key"), true);
  const p2 = memo.getOrCreate("same-key", async () => "fresh-value");

  // Тепер старий проміс p1 падає — він НЕ повинен видалити p2
  rejectFirst(new Error("stale error"));
  await assert.rejects(() => p1, /stale error/);

  const valueFromP2 = await p2;
  assert.equal(valueFromP2, "fresh-value");

  // p2 усе ще в кеші, тому factory для нього не викликається повторно
  let extraCalls = 0;
  const cachedAfterStaleReject = await memo.getOrCreate(
    "same-key",
    async () => {
      extraCalls += 1;
      return "should-not-run";
    },
  );
  assert.equal(cachedAfterStaleReject, "fresh-value");
  assert.equal(extraCalls, 0);
}

// 6. invalidate та clear
{
  const memo = new AsyncMemoizer59<string, number>();
  let seq = 0;
  const factory = async () => ++seq;

  assert.equal(memo.invalidate("missing"), false);

  assert.equal(await memo.getOrCreate("x", factory), 1);
  assert.equal(await memo.getOrCreate("y", factory), 2);
  assert.equal(seq, 2);

  // Інвалідуємо лише "x"
  assert.equal(memo.invalidate("x"), true);
  assert.equal(memo.invalidate("x"), false);

  assert.equal(await memo.getOrCreate("y", factory), 2); // ще закешовано
  assert.equal(await memo.getOrCreate("x", factory), 3); // перераховано

  // Очищаємо все
  memo.clear();
  assert.equal(await memo.getOrCreate("x", factory), 4);
  assert.equal(await memo.getOrCreate("y", factory), 5);
}

// #endregion

// #region 60. EventJournal — точне звуження типу події
/*
 * class EventJournal60<TEvent extends {type:string}>
 *
 * Методи append, getAll, clear та
 *   findByType<K extends TEvent['type']>(type:K): Extract<TEvent,{type:K}>[].
 * Створи ParcelScanned60 (barcode, scannedAt) і ParcelDelivered60 (barcode, recipientName).
 *
 * Note: Утиліта Extract<Union, Member> залишає з об'єднання типів лише ті варіанти, які підходять під { type: K }.
 *
 * Що перевірити:
 * Додавання, пошук кожного виду, відсутні події, clear, захист внутрішнього масиву.
 * Перевір, що результат пошуку має конкретний тип події.
 */

class EventJournal60<TEvent extends { type: string }> {
  private events: TEvent[] = [];

  append(event: TEvent): void {
    this.events.push(event);
  }

  getAll(): TEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
  }

  findByType<K extends TEvent["type"]>(
    type: K,
  ): Extract<TEvent, { type: K }>[] {
    return this.events.filter(
      (event): event is Extract<TEvent, { type: K }> => event.type === type,
    );
  }
}

type ParcelScanned60 = {
  type: "parcel_scanned";
  barcode: string;
  scannedAt: Date;
};

type ParcelDelivered60 = {
  type: "parcel_delivered";
  barcode: string;
  recipientName: string;
};

type ParcelEvent60 = ParcelScanned60 | ParcelDelivered60;

const eventJournal = new EventJournal60<ParcelEvent60>();

const parcelScanned: ParcelScanned60 = {
  type: "parcel_scanned",
  barcode: "123",
  scannedAt: new Date(),
};

const parcelDelivered: ParcelDelivered60 = {
  type: "parcel_delivered",
  barcode: "456",
  recipientName: "Name",
};

// 1.  Додавання
eventJournal.append(parcelScanned);
eventJournal.append(parcelDelivered);

assert.equal(eventJournal.getAll().length, 2);

// 2. пошук кожного виду
assert.deepEqual(eventJournal.findByType("parcel_scanned").length, 1);
assert.deepEqual(eventJournal.findByType("parcel_delivered").length, 1);

// 3. clear
eventJournal.clear();
assert.equal(eventJournal.getAll().length, 0);

// 4. відсутні події
// Error: Argument of type '"test"' is not assignable to parameter of type '"parcel_scanned" | "parcel_delivered"'.
// assert.deepEqual(eventJournal.findByType("test").length, 1);
assert.equal(eventJournal.findByType("parcel_delivered").length, 0);

// #endregion
