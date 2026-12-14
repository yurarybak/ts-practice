import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 16. Generic Store<K, V>
/*
 * Створи class Store<K, V>, що використовує Map<K, V>.
 * Реалізуй set(key: K, value: V): void, get(key: K): V | undefined, has(key: K): boolean, delete(key: K): boolean і getAll(): V[].
 *
 * Що перевірити:
 * Створи Store<string, User> і Store<number, Product>.
 * Перевір додавання, читання, видалення, відсутній ключ та перезапис значення.
 */

type User = {
  id: string;
  name: string;
  age: number;
};

type Product = {
  id: string;
  price: number;
  isAvailable: boolean;
};

class Store<K, V> {
  private storage: Map<K, V> = new Map();

  set(key: K, value: V): void {
    this.storage.set(key, value);
  }

  get(key: K): V | undefined {
    return this.storage.get(key);
  }

  has(key: K): boolean {
    return this.storage.has(key);
  }

  delete(key: K): boolean {
    return this.storage.delete(key);
  }

  getAll(): V[] {
    return Array.from(this.storage.values());
  }
}

const userStorage = new Store<string, User>();

userStorage.set("user_1", {
  id: "1",
  name: "Name:1",
  age: 20,
});

assert.deepEqual(userStorage.get("user_1"), {
  id: "1",
  name: "Name:1",
  age: 20,
});

assert.equal(userStorage.delete("user_1"), true);
assert.deepEqual(userStorage.getAll(), []);
assert.equal(userStorage.has("user_1"), false);

const productStorage = new Store<number, Product>();

productStorage.set(1, {
  id: "1",
  price: 1200,
  isAvailable: true,
});

assert.deepEqual(productStorage.get(1), {
  id: "1",
  price: 1200,
  isAvailable: true,
});

assert.equal(productStorage.delete(1), true);
assert.deepEqual(productStorage.getAll(), []);
assert.equal(productStorage.has(1), false);

// #endregion

// #region 17. Generic Repository<TEntity>
/*
 * Створи Identifiable з readonly id: string, Repository<TEntity extends Identifiable> з асинхронними findById, findAll, save, delete.
 * Реалізуй InMemoryRepository<TEntity> через Map.
 * Повернення delete — Promise<boolean>.
 *
 * Що перевірити:
 * Окремі репозиторії користувачів і товарів.
 * Перевір save, оновлення за однаковим ID, відсутній ID, видалення та повторне видалення.
 */

type Identifiable = {
  readonly id: string;
};

type Repository<TEntity extends Identifiable> = {
  findById(id: string): Promise<TEntity | null>;
  findAll(): Promise<TEntity[]>;
  save(entity: TEntity): Promise<void>;
  delete(id: string): Promise<boolean>;
};

class InMemoryRepository<
  TEntity extends Identifiable,
> implements Repository<TEntity> {
  private storage: Map<string, TEntity> = new Map();

  async findById(id: string): Promise<TEntity | null> {
    return this.storage.get(id) ?? null;
  }

  async findAll(): Promise<TEntity[]> {
    return Array.from(this.storage.values());
  }

  async save(entity: TEntity): Promise<void> {
    this.storage.set(entity.id, entity);
  }

  async delete(id: string): Promise<boolean> {
    return this.storage.delete(id);
  }
}

// --- 1. Репозиторій користувачів ---
const userRepo: Repository<User> = new InMemoryRepository<User>();

// Початковий стан та відсутній ID
assert.deepEqual(await userRepo.findAll(), []);
assert.equal(await userRepo.findById("missing-user"), null);

const user1: User = { id: "u-1", name: "Alice", age: 25 };
const user2: User = { id: "u-2", name: "Bob", age: 30 };

// save
await userRepo.save(user1);
await userRepo.save(user2);
assert.deepEqual(await userRepo.findById("u-1"), user1);
assert.deepEqual(await userRepo.findAll(), [user1, user2]);

// Оновлення за однаковим ID
const updatedUser1: User = { id: "u-1", name: "Alice Updated", age: 26 };
await userRepo.save(updatedUser1);
assert.deepEqual(await userRepo.findById("u-1"), updatedUser1);
assert.equal((await userRepo.findAll()).length, 2);

// Видалення та повторне видалення
assert.equal(await userRepo.delete("u-1"), true);
assert.equal(await userRepo.findById("u-1"), null);
assert.equal(await userRepo.delete("u-1"), false);
assert.deepEqual(await userRepo.findAll(), [user2]);

// --- 2. Окремий репозиторій товарів ---
const productRepo: Repository<Product> = new InMemoryRepository<Product>();

const product1: Product = { id: "p-1", isAvailable: true, price: 120 };
const product2: Product = { id: "p-2", isAvailable: true, price: 60 };

await productRepo.save(product1);
await productRepo.save(product2);
assert.deepEqual(await productRepo.findAll(), [product1, product2]);

// Оновлення товару за тим самим ID
const updatedProduct1: Product = {
  id: "p-1",
  isAvailable: true,
  price: 150,
};
await productRepo.save(updatedProduct1);
assert.deepEqual(await productRepo.findById("p-1"), updatedProduct1);

// Відсутній ID
assert.equal(await productRepo.findById("non-existent"), null);

// Видалення та повторне видалення
assert.equal(await productRepo.delete("p-2"), true);
assert.equal(await productRepo.delete("p-2"), false);
assert.deepEqual(await productRepo.findAll(), [updatedProduct1]);

// #endregion

// #region 18. Generic API Response Validator
/*
 * Створи ApiResponse<T> як Discriminated Union: success=true з data:T або success=false з error:string.
 * Напиши isApiResponse<T>(value: unknown, dataGuard: (value: unknown) => value is T): value is ApiResponse<T>.
 * Для перевірки структури використовуй Type Guards, а не as.
 *
 * Що перевірити:
 * ApiResponse<User>, ApiResponse<User[]>, валідна помилка, неправильний data, відсутній error та null.
 */

type SuccessResponse<T> = {
  success: true;
  data: T;
};

type FailureResponse = {
  success: false;
  error: string;
};

type ApiResponse<T> = SuccessResponse<T> | FailureResponse;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function isApiResponse<T>(
  value: unknown,
  dataGuard: (value: unknown) => value is T,
): value is ApiResponse<T> {
  if (!isObject(value)) return false;

  if (value.success === false && typeof value.error === "string") {
    return true;
  }

  return value.success === true && dataGuard(value.data);
}

function isValidUser(value: unknown): value is User {
  if (!isObject(value)) return false;

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.age === "number" &&
    Number.isFinite(value.age) &&
    value.age >= 0
  );
}

function isValidUsers<User>(value: unknown): value is User {
  if (!Array.isArray(value)) return false;

  return value.every((item) => isValidUser(item));
}

const userApiRes: ApiResponse<User> = {
  success: true,
  data: {
    id: "1",
    age: 20,
    name: "Name_1",
  },
};

assert.equal(isApiResponse<User>(userApiRes, isValidUser), true);

const usersApiRes: ApiResponse<User[]> = {
  success: true,
  data: [
    {
      id: "1",
      age: 20,
      name: "Name_1",
    },
    {
      id: "2",
      age: 30,
      name: "Name_2",
    },
  ],
};

assert.equal(isApiResponse<User[]>(usersApiRes, isValidUsers), true);

const failureApiRes: FailureResponse = {
  success: false,
  error: "Some error",
};

assert.equal(isApiResponse<User>(failureApiRes, isValidUser), true);
assert.equal(isApiResponse<User>({ id: "incorrect" }, isValidUser), false);
assert.equal(isApiResponse<User>({ success: false }, isValidUser), false);
assert.equal(isApiResponse<User>(null, isValidUser), false);

// #endregion

// #region 19. Generic Async Fetch + Validation
/*
 * Реалізуй async fetchAndValidate<T>(fetcher: () => Promise<unknown>, guard: (value: unknown) => value is T): Promise<T>.
 * Виклич fetcher, перевір дані через guard, у разі невідповідності кинь Error.
 * Не використовуй реальні HTTP-запити — тестуй через mock fetcher.
 *
 * Що перевірити:
 * Валідний User, валідний Product, неправильні дані, Promise rejection.
 * Використовуй assert.rejects та await.
 */

async function fetchAndValidate<T>(
  fetcher: () => Promise<unknown>,
  guard: (value: unknown) => value is T,
): Promise<T> {
  const res = await fetcher();

  if (!guard(res)) {
    throw new Error("Not valid response");
  }

  return res;
}

function isValidProduct(value: unknown): value is Product {
  if (!isObject(value)) return false;

  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.isAvailable === "boolean" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price > 0
  );
}

// 1. Валідний User
const expectedUser: User = { id: "u-1", name: "Alice", age: 25 };
const validUser = await fetchAndValidate(async () => expectedUser, isValidUser);
assert.deepEqual(validUser, expectedUser);

// 2. Валідний Product
const expectedProduct: Product = { id: "p-1", isAvailable: true, price: 1200 };
const validProduct = await fetchAndValidate(
  async () => expectedProduct,
  isValidProduct,
);
assert.deepEqual(validProduct, expectedProduct);

// 3. Неправильні дані (невідповідність guard -> Error)
await assert.rejects(
  () =>
    fetchAndValidate(
      async () => ({ id: "u-2", name: "Bob", age: "not-a-number" }),
      isValidUser,
    ),
  Error,
);

await assert.rejects(
  () => fetchAndValidate(async () => null, isValidProduct),
  Error,
);

// 4. Promise rejection з боку fetcher
await assert.rejects(
  () =>
    fetchAndValidate(async () => {
      throw new Error("Network failure");
    }, isValidUser),
  Error,
);

// #endregion

// #region 20. Мініпроєкт — Generic Entity Service
/*
 * Створи універсальний EntityService<TEntity extends Identifiable>, що отримує Repository<TEntity> через constructor.
 * Реалізуй getById(id): Promise<Result<TEntity>>, getAll(): Promise<TEntity[]> та save(entity): Promise<void>.
 * Result<TEntity> — Discriminated Union зі success=true і data або success=false і error.
 * Створи UserEntity та ProductEntity, два окремі сервіси на основі однієї Generic-реалізації.
 *
 * Що перевірити:
 * Для двох сутностей перевір збереження, отримання, відсутній ID, оновлення даних і незалежність репозиторіїв.
 * Напиши повноцінні assert-тести з await.
 */

type SuccessResult<TEntity> = {
  success: true;
  data: TEntity;
};

type FailureResult = {
  success: false;
  error: string;
};

type Result<TEntity> = SuccessResult<TEntity> | FailureResult;

class EntityService<TEntity extends Identifiable> {
  constructor(private readonly repository: Repository<TEntity>) {}

  async getById(id: string): Promise<Result<TEntity>> {
    const entity = await this.repository.findById(id);
    if (!entity) {
      return {
        success: false,
        error: "Entity was not found",
      };
    }

    return {
      success: true,
      data: entity,
    };
  }

  async getAll(): Promise<TEntity[]> {
    return this.repository.findAll();
  }

  async save(entity: TEntity): Promise<void> {
    await this.repository.save(entity);
  }
}

type UserEntity = {
  id: string;
  name: string;
  age: number;
};

type ProductEntity = {
  id: string;
  name: string;
  isAvailable: boolean;
};

const userRepository: Repository<UserEntity> =
  new InMemoryRepository<UserEntity>();
const productRepository: Repository<ProductEntity> =
  new InMemoryRepository<ProductEntity>();

const userService = new EntityService<UserEntity>(userRepository);
const productService = new EntityService<ProductEntity>(productRepository);

// 1. Відсутній ID для обох сервісів
assert.deepEqual(await userService.getById("missing-user"), {
  success: false,
  error: "Entity was not found",
});
assert.deepEqual(await productService.getById("missing-product"), {
  success: false,
  error: "Entity was not found",
});
assert.deepEqual(await userService.getAll(), []);
assert.deepEqual(await productService.getAll(), []);

// 2. Збереження та отримання UserEntity
const user_1: UserEntity = { id: "u-1", name: "Alice", age: 25 };
const user_2: UserEntity = { id: "u-2", name: "Bob", age: 30 };

await userService.save(user_1);
await userService.save(user_2);

assert.deepEqual(await userService.getById("u-1"), {
  success: true,
  data: user_1,
});
assert.deepEqual(await userService.getAll(), [user_1, user_2]);

// 3. Збереження та отримання ProductEntity
const product_1: ProductEntity = {
  id: "p-1",
  name: "Laptop",
  isAvailable: true,
};
const product_2: ProductEntity = {
  id: "p-2",
  name: "Mouse",
  isAvailable: false,
};

await productService.save(product_1);
await productService.save(product_2);

assert.deepEqual(await productService.getById("p-1"), {
  success: true,
  data: product_1,
});
assert.deepEqual(await productService.getAll(), [product_1, product_2]);

// 4. Оновлення даних за тим самим ID
const updatedUser_1: UserEntity = { id: "u-1", name: "Alice Smith", age: 26 };
await userService.save(updatedUser_1);

assert.deepEqual(await userService.getById("u-1"), {
  success: true,
  data: updatedUser_1,
});
assert.equal((await userService.getAll()).length, 2);

const updatedProduct_1: ProductEntity = {
  id: "p-1",
  name: "Gaming Laptop",
  isAvailable: false,
};
await productService.save(updatedProduct_1);

assert.deepEqual(await productService.getById("p-1"), {
  success: true,
  data: updatedProduct_1,
});
assert.equal((await productService.getAll()).length, 2);

// 5. Незалежність репозиторіїв: однаковий ID "1" в обох сервісах не конфліктує
const sharedIdUser: UserEntity = { id: "1", name: "User One", age: 40 };
const sharedIdProduct: ProductEntity = {
  id: "1",
  name: "Product One",
  isAvailable: true,
};

await userService.save(sharedIdUser);
await productService.save(sharedIdProduct);

assert.deepEqual(await userService.getById("1"), {
  success: true,
  data: sharedIdUser,
});
assert.deepEqual(await productService.getById("1"), {
  success: true,
  data: sharedIdProduct,
});
assert.deepEqual(
  (await userService.getAll()).some((u) => u.name === "Product One"),
  false,
);
assert.deepEqual(
  (await productService.getAll()).some((p) => p.name === "User One"),
  false,
);

// #endregion
