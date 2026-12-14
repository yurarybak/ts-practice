import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 36. Generic EventLog<TEvent>
/*
 * Створи type BaseEvent = { type: string; timestamp: Date }.
 * Реалізуй class EventLog<TEvent extends BaseEvent>, який зберігає події у приватному масиві.
 * Методи: append(event: TEvent): void, getAll(): readonly TEvent[],
 *   findByType(type: TEvent['type']): TEvent[] та clear(): void.
 * Повернення getAll не повинно дозволяти змінювати внутрішню колекцію.
 *
 * Що перевірити:
 * Створи Union подій UserCreated та UserDeleted з різними полями.
 * Перевір append, пошук за типом, відсутній тип події, clear та захист внутрішнього масиву
 *   від мутації.
 */

type BaseEvent = {
  type: string;
  timestamp: Date;
};

class EventLog<TEvent extends BaseEvent> {
  private eventStorage: TEvent[] = [];

  append(event: TEvent): void {
    this.eventStorage.push(event);
  }

  getAll(): readonly TEvent[] {
    return [...this.eventStorage];
  }

  findByType(type: TEvent["type"]): TEvent[] {
    return this.eventStorage.filter((event) => event.type === type);
  }

  clear(): void {
    this.eventStorage = [];
  }
}

type User = {
  id: string;
  name: string;
};

type UserCreated = {
  type: "user.created";
  timestamp: Date;
  user: User;
  email: string;
};

type UserDeleted = {
  type: "user.deleted";
  timestamp: Date;
  user: User;
  reason?: string;
};

type UserEvent = UserCreated | UserDeleted;

const log = new EventLog<UserEvent>();

const createdEvent: UserCreated = {
  type: "user.created",
  timestamp: new Date("2026-01-10T10:00:00.000Z"),
  user: { id: "u-1", name: "Alice" },
  email: "alice@example.com",
};

const deletedEvent: UserDeleted = {
  type: "user.deleted",
  timestamp: new Date("2026-01-10T12:00:00.000Z"),
  user: { id: "u-1", name: "Alice" },
  reason: "account_closed",
};

log.append(createdEvent);
log.append(deletedEvent);

assert.deepEqual(log.getAll(), [createdEvent, deletedEvent]);

// Пошук за конкретним типом події
const createdOnly = log.findByType("user.created");
assert.deepEqual(createdOnly, [createdEvent]);

const deletedOnly = log.findByType("user.deleted");
assert.deepEqual(deletedOnly, [deletedEvent]);

// Очищення логу
log.clear();
assert.deepEqual(log.getAll(), []);
assert.deepEqual(log.findByType("user.created"), []);

// #endregion

// #region 37. Generic EntityStore<T>
/*
 * Створи class EntityStore<T extends {readonly id: string}> на основі Map.
 * Методи: insert(entity:T): void, update(id:string, changes: Partial<Omit<T, 'id'>>): T | null,
 *   findById(id:string): T | null та findAll(): T[].
 * Insert повинен відхиляти повторний id.
 * Update повертає нову сутність, не змінюючи попередню.
 *
 * Що перевірити:
 * User і Product у різних Store.
 * Перевір insert, дубль ID, часткове оновлення, відсутній ID та правильну кількість записів.
 * TypeScript не повинен дозволяти оновлювати readonly id через changes.
 */

class EntityStore<T extends { readonly id: string }> {
  private storage = new Map<string, T>();

  insert(entity: T): void {
    if (this.storage.has(entity.id)) {
      throw new Error(`Entity with id: ${entity.id} already exists`);
    }

    this.storage.set(entity.id, entity);
  }

  update(id: string, changes: Partial<Omit<T, "id">>): T | null {
    const existing = this.storage.get(id);
    if (!existing) {
      return null;
    }

    const updated: T = {
      ...existing,
      ...changes,
      id: existing.id,
    };

    this.storage.set(id, updated);

    return updated;
  }

  findById(id: string): T | null {
    return this.storage.get(id) || null;
  }

  findAll(): T[] {
    return Array.from(this.storage.values());
  }
}

type User1 = {
  id: string;
  name: string;
  email: string;
};

type Product = {
  id: string;
  name: string;
  price: number;
};

const userStore = new EntityStore<User1>();
const productStore = new EntityStore<Product>();

const user: User1 = {
  id: "1",
  name: "Name_1",
  email: "test@test.com",
};

const product: Product = {
  id: "1",
  name: "Product name",
  price: 120,
};

userStore.insert(user);
productStore.insert(product);

const users: User1[] = userStore.findAll();
const products: Product[] = productStore.findAll();

// Кількість записів
assert.equal(users.length, 1);
assert.equal(products.length, 1);

// Відсутній ID
assert.equal(userStore.findById("2"), null);
assert.equal(productStore.findById("2"), null);
assert.equal(userStore.update("2", { name: "Missing" }), null);

// Дубль ID відхиляється
assert.throws(
  () =>
    userStore.insert({
      id: "1",
      name: "Name_1",
      email: "test1@test.com",
    }),
  Error,
);

// Часткове оновлення та збереження попереднього об'єкта
const updatedUser = userStore.update("1", { name: "Updated Name_1" });
assert.deepEqual(updatedUser, {
  id: "1",
  name: "Updated Name_1",
  email: "test@test.com",
});
assert.notStrictEqual(updatedUser, user);
assert.deepEqual(user, {
  id: "1",
  name: "Name_1",
  email: "test@test.com",
});
assert.deepEqual(userStore.findById("1"), updatedUser);

const updatedProduct = productStore.update("1", {
  name: "Updated Product name",
});
assert.deepEqual(updatedProduct, {
  id: "1",
  name: "Updated Product name",
  price: 120,
});
assert.notStrictEqual(updatedProduct, product);
assert.deepEqual(product, {
  id: "1",
  name: "Product name",
  price: 120,
});

// Заборона оновлювати id через changes
// @ts-expect-error Property 'id' does not exist on type 'Partial<Omit<User1, "id">>'.
userStore.update("1", { id: "2" });

// #endregion

// #region 38. groupBy<T, K>()
/*
 * Реалізуй groupBy<T, K extends PropertyKey>(items: readonly T[],
 *   keySelector: (item: T) => K): Map<K, T[]>.
 * Групуй елементи за значенням, яке повертає keySelector.
 * Не змінюй вхідний масив.
 *
 * Що перевірити:
 * Згрупуй товари за category, користувачів за role і числа за парністю.
 * Перевір порядок усередині груп, порожній масив та відсутній ключ у Map.
 */

function groupBy<T, K extends PropertyKey>(
  items: readonly T[],
  keySelector: (item: T) => K,
): Map<K, T[]> {
  const storage = new Map<K, T[]>();

  items.forEach((item) => {
    const key = keySelector(item);
    const group = storage.get(key);

    if (group) {
      group.push(item);
    } else {
      storage.set(key, [item]);
    }
  });

  return storage;
}

type ProductCategory = {
  id: string;
  title: string;
  category: string;
};

type UserRole = {
  id: string;
  name: string;
  role: "admin" | "manager" | "guest";
};

// 1. Товари за category + порядок усередині груп
const productsWithCategory: ProductCategory[] = [
  { id: "p-1", title: "Laptop", category: "electronics" },
  { id: "p-2", title: "Book", category: "books" },
  { id: "p-3", title: "Phone", category: "electronics" },
];
const productsSnapshot = structuredClone(productsWithCategory);

const groupedProducts = groupBy(productsWithCategory, (p) => p.category);

assert.ok(groupedProducts instanceof Map);
assert.deepEqual(groupedProducts.get("electronics"), [
  { id: "p-1", title: "Laptop", category: "electronics" },
  { id: "p-3", title: "Phone", category: "electronics" },
]);
assert.deepEqual(groupedProducts.get("books"), [
  { id: "p-2", title: "Book", category: "books" },
]);
assert.deepEqual(productsWithCategory, productsSnapshot);

// 2. Користувачі за role + порядок усередині груп
const usersWithRole: UserRole[] = [
  { id: "1", name: "Name_1", role: "admin" },
  { id: "2", name: "Name_2", role: "manager" },
  { id: "3", name: "Name_3", role: "admin" },
];
const usersSnapshot = structuredClone(usersWithRole);

const groupedUsers = groupBy(usersWithRole, (u) => u.role);

assert.deepEqual(groupedUsers.get("admin"), [
  { id: "1", name: "Name_1", role: "admin" },
  { id: "3", name: "Name_3", role: "admin" },
]);
assert.deepEqual(groupedUsers.get("manager"), [
  { id: "2", name: "Name_2", role: "manager" },
]);
assert.deepEqual(usersWithRole, usersSnapshot);

// 3. Числа за парністю + порядок усередині груп
const numbers = [5, 2, 8, 1, 4, 3];
const numbersSnapshot = [...numbers];

const groupedByParity = groupBy(numbers, (n) => (n % 2 === 0 ? "even" : "odd"));

assert.deepEqual(groupedByParity.get("even"), [2, 8, 4]);
assert.deepEqual(groupedByParity.get("odd"), [5, 1, 3]);
assert.deepEqual(numbers, numbersSnapshot);

// 4. Порожній масив
const emptyResult = groupBy<number, "even" | "odd">([], (n) =>
  n % 2 === 0 ? "even" : "odd",
);

assert.ok(emptyResult instanceof Map);
assert.equal(emptyResult.size, 0);
assert.deepEqual(Array.from(emptyResult.entries()), []);

// 5. Відсутній ключ у Map
assert.equal(groupedUsers.has("guest"), false);
assert.equal(groupedUsers.get("guest"), undefined);
assert.equal(groupedProducts.has("missing"), false);
assert.equal(groupedProducts.get("missing"), undefined);

// #endregion

// #region 39. withRetry<T>()
/*
 * Створи async withRetry<T>(operation: () => Promise<T>, maxAttempts: number): Promise<T>.
 * Якщо operation завершується помилкою, повторюй її до maxAttempts разів загалом, включно
 *   з першим викликом.
 * Якщо всі спроби неуспішні — передай останню помилку далі.
 * maxAttempts має бути додатним цілим числом.
 * Без затримок між спробами.
 *
 * Що перевірити:
 * Успіх із першої спроби;
 * успіх із третьої;
 * усі спроби невдалі;
 * maxAttempts=0, 1.5, NaN, Infinity.
 * Перевір кількість викликів mock-функції та await assert.rejects().
 */

async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts: number,
): Promise<T> {
  if (
    typeof maxAttempts !== "number" ||
    maxAttempts <= 0 ||
    !Number.isInteger(maxAttempts) ||
    !Number.isFinite(maxAttempts)
  ) {
    throw new Error("Incorrect maxAttempts");
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }
    }
  }

  throw new Error("Unreachable");
}

async function runTests(): Promise<void> {
  // 1. Успіх із першої спроби
  {
    let calls = 0;
    const operation = async (): Promise<string> => {
      calls++;
      return "ok";
    };

    const result = await withRetry(operation, 3);
    assert.equal(result, "ok");
    assert.equal(calls, 1);
  }

  // 2. Успіх із третьої спроби
  {
    let calls = 0;
    const operation = async (): Promise<number> => {
      calls++;
      if (calls < 3) {
        throw new Error(`fail #${calls}`);
      }
      return 42;
    };

    const result = await withRetry(operation, 5);
    assert.equal(result, 42);
    assert.equal(calls, 3);
  }

  // 3. Усі спроби невдалі -> передається остання помилка
  {
    let calls = 0;
    const operation = async (): Promise<string> => {
      calls++;
      throw new Error(`attempt ${calls} failed`);
    };

    await assert.rejects(
      () => withRetry(operation, 3),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.equal(error.message, "attempt 3 failed");
        return true;
      },
    );
    assert.equal(calls, 3);
  }

  // 4. Невалідні значення maxAttempts: 0, 1.5, NaN, Infinity
  for (const invalidAttempts of [
    0,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    let calls = 0;
    const operation = async (): Promise<void> => {
      calls++;
    };

    await assert.rejects(() => withRetry(operation, invalidAttempts), {
      name: "Error",
      message: "Incorrect maxAttempts",
    });
    assert.equal(calls, 0);
  }

  console.log("All withRetry assertions passed!");
}

runTests();

// #endregion

// #region 40. Мініпроєкт — Generic Import Processor
/*
 * Створи Generic-клас ImportProcessor<TInput, TOutput>.
 * У constructor передавай guard: (value:unknown) => value is TInput
 *   та mapper: (item:TInput) => Promise<TOutput>.
 * Метод process(payload:unknown): Promise<ImportResult<TOutput>> повинен приймати лише масив,
 *   у якому кожен елемент проходить guard.
 * Для валідних даних виконуй mapper через Promise.all().
 * ImportResult<T> — Discriminated Union: success:true, data:T[]
 *   або success:false, error:'INVALID_INPUT' | 'PROCESSING_ERROR'.
 * При невалідному масиві не викликай mapper.
 * При rejected mapper повертай PROCESSING_ERROR.
 *
 * Що перевірити:
 * Створи окремі процесори User → UserDto та Product → ProductSummary.
 * Перевір два успішні імпорти, порожній масив, null, масив із некоректним елементом,
 *   відсутні поля та rejected mapper.
 * Використовуй assert.deepEqual, await і лічильник викликів mapper для невалідних даних.
 */

type SuccessResult<T> = {
  success: true;
  data: T[];
};

type FailureResult = {
  success: false;
  error: "INVALID_INPUT" | "PROCESSING_ERROR";
};

type ImportResult<T> = SuccessResult<T> | FailureResult;

class ImportProcessor<TInput, TOutput> {
  constructor(
    private readonly guard: (value: unknown) => value is TInput,
    private readonly mapper: (item: TInput) => Promise<TOutput>,
  ) {}

  async process(payload: unknown): Promise<ImportResult<TOutput>> {
    if (!Array.isArray(payload)) {
      return {
        success: false,
        error: "INVALID_INPUT",
      };
    }

    let items: TInput[] = [];

    for (const item of payload) {
      if (!this.guard(item)) {
        return {
          success: false,
          error: "INVALID_INPUT",
        };
      }
      items.push(item);
    }

    const promises = items.map((item) => this.mapper(item));

    try {
      const data = await Promise.all(promises);

      return {
        success: true,
        data,
      };
    } catch (err) {
      return {
        success: false,
        error: "PROCESSING_ERROR",
      };
    }
  }
}

// --- Типи та type guards для тестових процесорів ---

type UserDto = {
  id: string;
  label: string;
};

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string"
  );
}

type ProductSummary = {
  name: string;
  priceLabel: string;
};

function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.price === "number"
  );
}

// --- Тести ---

async function runTests1(): Promise<void> {
  // 1. Успішний імпорт User -> UserDto
  {
    let mapperCalls = 0;
    const userProcessor = new ImportProcessor<User, UserDto>(
      isUser,
      async (user) => {
        mapperCalls++;
        return {
          id: user.id,
          label: `${user.name}`,
        };
      },
    );

    const result = await userProcessor.process([
      { id: 1, name: "Olena", email: "olena@example.com" },
      { id: 2, name: "Max", email: "max@example.com" },
    ]);

    assert.deepEqual(result, {
      success: true,
      data: [
        { id: 1, label: "Olena <olena@example.com>" },
        { id: 2, label: "Max <max@example.com>" },
      ],
    });
    assert.equal(mapperCalls, 2);
  }

  // 2. Успішний імпорт Product -> ProductSummary
  {
    let mapperCalls = 0;
    const productProcessor = new ImportProcessor<Product, ProductSummary>(
      isProduct,
      async (product) => {
        mapperCalls++;
        return {
          name: product.name,
          priceLabel: `$${product.price.toFixed(2)}`,
        };
      },
    );

    const result = await productProcessor.process([
      { sku: "BK-1", title: "TypeScript Handbook", price: 30 },
      { sku: "KB-2", title: "Mechanical Keyboard", price: 120.5 },
    ]);

    assert.deepEqual(result, {
      success: true,
      data: [
        { sku: "BK-1", priceLabel: "$30.00" },
        { sku: "KB-2", priceLabel: "$120.50" },
      ],
    });
    assert.equal(mapperCalls, 2);
  }

  // 3. Порожній масив
  {
    let mapperCalls = 0;
    const userProcessor = new ImportProcessor<User, UserDto>(
      isUser,
      async (u) => {
        mapperCalls++;
        return { id: u.id, label: u.name };
      },
    );

    const result = await userProcessor.process([]);

    assert.deepEqual(result, {
      success: true,
      data: [],
    });
    assert.equal(mapperCalls, 0);
  }

  // 4. null замість масиву
  {
    let mapperCalls = 0;
    const userProcessor = new ImportProcessor<User, UserDto>(
      isUser,
      async (u) => {
        mapperCalls++;
        return { id: u.id, label: u.name };
      },
    );

    const result = await userProcessor.process(null);

    assert.deepEqual(result, {
      success: false,
      error: "INVALID_INPUT",
    });
    assert.equal(mapperCalls, 0);
  }

  // 5. Масив із некоректним елементом
  {
    let mapperCalls = 0;
    const userProcessor = new ImportProcessor<User, UserDto>(
      isUser,
      async (u) => {
        mapperCalls++;
        return { id: u.id, label: u.name };
      },
    );

    const result = await userProcessor.process([
      { id: 1, name: "Olena", email: "olena@example.com" },
      "not-a-user",
    ]);

    assert.deepEqual(result, {
      success: false,
      error: "INVALID_INPUT",
    });
    assert.equal(mapperCalls, 0);
  }

  // 6. Об'єкт із відсутніми полями
  {
    let mapperCalls = 0;
    const productProcessor = new ImportProcessor<Product, ProductSummary>(
      isProduct,
      async (p) => {
        mapperCalls++;
        return { name: p.name, priceLabel: `${p.price}` };
      },
    );

    const result = await productProcessor.process([
      { sku: "BK-1", title: "Book without price" },
    ]);

    assert.deepEqual(result, {
      success: false,
      error: "INVALID_INPUT",
    });
    assert.equal(mapperCalls, 0);
  }

  // 7. Rejected mapper -> PROCESSING_ERROR
  {
    let mapperCalls = 0;
    const userProcessor = new ImportProcessor<User, UserDto>(
      isUser,
      async () => {
        mapperCalls++;
        throw new Error("DB connection failed");
      },
    );

    const result = await userProcessor.process([
      { id: 1, name: "Olena", email: "olena@example.com" },
    ]);

    assert.deepEqual(result, {
      success: false,
      error: "PROCESSING_ERROR",
    });
    assert.equal(mapperCalls, 1);
  }

  console.log("All ImportProcessor assertions passed!");
}

runTests();

// #endregion
