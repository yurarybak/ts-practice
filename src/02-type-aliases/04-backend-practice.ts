import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 16. Generic Pagination
/*
 * Створи type PaginationMeta з page, limit, total, totalPages і type PaginatedResponse<T> із items: T[] та meta: PaginationMeta.
 * Реалізуй paginate<T>(items: T[], page: number, limit: number): PaginatedResponse<T>.
 *
 * Що перевірити:
 * Протестуй на Customer[] і Product[].
 * Забороняй дробові, нульові, від'ємні значення, NaN та Infinity.
 * Для порожнього масиву totalPages = 0.
 */

type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type PaginatedResponse<T> = {
  items: T[];
  meta: PaginationMeta;
};

function paginate<T>(
  items: T[],
  page: number,
  limit: number,
): PaginatedResponse<T> {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a positive integer starting from 1");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Limit must be a positive integer starting from 1");
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const end = start + limit;
  const data = items.slice(start, end);
  const totalPages = Math.ceil(total / limit);

  const meta = {
    page,
    limit,
    total,
    totalPages,
  };
  return {
    items: data,
    meta,
  };
}

type Customer = {
  id: string;
  name: string;
  email: string;
};

type Product = {
  id: string;
  name: string;
  price: number;
};

const customers: Customer[] = [
  {
    id: "1",
    name: "John",
    email: "test@test.com",
  },
  {
    id: "2",
    name: "Jane",
    email: "test2@test.com",
  },
];

const products: Product[] = [
  {
    id: "1",
    name: "Product1",
    price: 10,
  },
  {
    id: "2",
    name: "Product2",
    price: 20,
  },
];

assert.deepEqual(
  paginate(customers, 1, 1),
  {
    items: [customers[0]],
    meta: { page: 1, limit: 1, total: 2, totalPages: 2 },
  },
  "first page of customers",
);

assert.deepEqual(
  paginate(products, 2, 1),
  {
    items: [products[1]],
    meta: { page: 2, limit: 1, total: 2, totalPages: 2 },
  },
  "second page of products",
);

assert.deepEqual(
  paginate<Product>([], 1, 10).meta.totalPages,
  0,
  "empty array has 0 pages",
);

for (const invalid of [1.5, 0, -1, NaN, Infinity]) {
  assert.throws(() => paginate(products, invalid, 1), Error, `page = ${invalid}`);
  assert.throws(() => paginate(products, 1, invalid), Error, `limit = ${invalid}`);
}

// #endregion

// #region 17. Callback Type Alias
/*
 * Створи type User з id, name, age.
 * Створи type UserPredicate = (user: User) => boolean.
 * Напиши filterUsers(users: User[], predicate: UserPredicate): User[].
 * Зроби два фільтри: користувачі від 18 років і користувачі з іменем, що починається на 'A'.
 *
 * Що перевірити:
 * Використай масив із п'яти користувачів.
 */

type User = {
  id: string;
  name: string;
  age: number;
};

type UserPredicate = (user: User) => boolean;

function filterUsers(users: User[], predicate: UserPredicate): User[] {
  return users.filter(predicate);
}

function filterAge(user: User): boolean {
  return user.age >= 18;
}

function filterName(user: User): boolean {
  return user.name.startsWith("A");
}

const users: User[] = [
  {
    id: "1",
    name: "Aaaa",
    age: 20,
  },
  {
    id: "2",
    name: "BBBB",
    age: 17,
  },
  {
    id: "3",
    name: "CCCCCC",
    age: 22,
  },
  {
    id: "4",
    name: "DDDD",
    age: 12,
  },
  {
    id: "5",
    name: "EEEEE",
    age: 10,
  },
];

// Comparing ids keeps the expected value short and the failure diff readable.
assert.deepEqual(
  filterUsers(users, filterAge).map((user) => user.id),
  ["1", "3"],
  "users aged 18+",
);
assert.deepEqual(
  filterUsers(users, filterName).map((user) => user.id),
  ["1"],
  "users whose name starts with 'A'",
);

// #endregion

// #region 18. Generic Result Type
/*
 * Створи type SuccessResult<T> з success: true, data: T та type ErrorResult з success: false, error: string.
 * Оголоси type Result<T> = SuccessResult<T> | ErrorResult.
 * Напиши unwrapResult<T>(result: Result<T>): T, яка повертає data або кидає Error.
 *
 * Що перевірити:
 * Успішний результат із користувачем, із масивом товарів та помилковий результат. Без any і as.
 */

type SuccessResult<T> = {
  success: true;
  data: T;
};

type ErrorResult = {
  success: false;
  error: string;
};

type Result<T> = SuccessResult<T> | ErrorResult;

function unwrapResult<T>(result: Result<T>): T {
  if (!result.success) {
    throw new Error(result.error);
  }
  return result.data;
}

const usersResult: Result<User[]> = {
  success: true,
  data: users,
};

const productsResult: Result<Product[]> = {
  success: true,
  data: products,
};

const failedProductsResult: Result<Product[]> = {
  success: false,
  error: "Failed to fetch products",
};

assert.deepEqual(unwrapResult(usersResult), users, "success with users");
assert.deepEqual(unwrapResult(productsResult), products, "success with products");

// assert.throws replaces try/catch + console.error: it fails if nothing is thrown,
// and checks the error message at the same time.
assert.throws(
  () => unwrapResult(failedProductsResult),
  { message: "Failed to fetch products" },
  "error result throws its message",
);

// #endregion

// #region 19. Generic Repository Contract
/*
 * Створи type Identifiable з readonly id: string.
 * Створи type Repository<T extends Identifiable> з методами findById(id: string): Promise<T | null>, findAll(): Promise<T[]>, save(entity: T): Promise<void>.
 * Реалізуй InMemoryRepository<T> на базі Map, який відповідає цьому контракту.
 *
 * Що перевірити:
 * Протестуй на UserEntity та ProductEntity. Перевір, що Repository<string> спричиняє помилку типізації.
 */

type Identifiable = {
  readonly id: string;
};

type Repository<T extends Identifiable> = {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
};

class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private storage: Map<string, T> = new Map();

  async findById(id: string): Promise<T | null> {
    return this.storage.get(id) ?? null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.storage.values());
  }

  async save(entity: T): Promise<void> {
    this.storage.set(entity.id, entity);
  }
}

// @ts-expect-error - Error: Type 'string' does not satisfy the constraint 'Identifiable'.
let repo: Repository<string>;

const user1Entity: User = {
  id: "1",
  name: "Alice",
  age: 20,
};

const user2Entity: User = {
  id: "2",
  name: "John",
  age: 33,
};

const userRepository = new InMemoryRepository<User>();

await userRepository.save(user1Entity);
await userRepository.save(user2Entity);

assert.deepEqual(
  await userRepository.findAll(),
  [user1Entity, user2Entity],
  "all users",
);
assert.deepEqual(await userRepository.findById("1"), user1Entity, "user by id");
assert.equal(await userRepository.findById("999"), null, "missing user is null");

const product1Entity: Product = {
  id: "1",
  name: "Product1",
  price: 10,
};

const product2Entity: Product = {
  id: "2",
  name: "Product2",
  price: 20,
};

const productRepository = new InMemoryRepository<Product>();

await productRepository.save(product1Entity);
await productRepository.save(product2Entity);

assert.deepEqual(
  await productRepository.findAll(),
  [product1Entity, product2Entity],
  "all products",
);
assert.deepEqual(
  await productRepository.findById("1"),
  product1Entity,
  "product by id",
);

// #endregion

// #region 20. Мініпроєкт: User Management
/*
 * Створи type UserStatus = 'active' | 'blocked', type UserEntity з readonly id, name, email, status.
 * Створи UserService, який отримує Repository<UserEntity> з попередньої задачі.
 * Реалізуй getUser(id), getActiveUsers(), blockUser(id).
 * blockUser повертає false, якщо користувача немає, інакше зберігає нову версію користувача зі статусом blocked та повертає true.
 *
 * Що перевірити:
 * Два користувачі, отримання активних, блокування, повторне отримання, відсутній ID. Перевір через assert, а не лише console.log.
 */

type UserStatus = "active" | "blocked";
type UserEntity = {
  readonly id: string;
  name: string;
  email: string;
  status: UserStatus;
};

class UserService {
  constructor(private readonly repository: Repository<UserEntity>) {}

  async getUser(id: string): Promise<UserEntity | null> {
    return this.repository.findById(id);
  }

  async getActiveUsers(): Promise<UserEntity[]> {
    const users = await this.repository.findAll();
    return users.filter((user) => user.status === "active");
  }

  async blockUser(id: string): Promise<boolean> {
    const user = await this.repository.findById(id);

    if (!user) {
      return false;
    }

    const userData: UserEntity = {
      ...user,
      status: "blocked",
    };

    await this.repository.save(userData);

    return true;
  }
}

const repository = new InMemoryRepository<UserEntity>();
const service = new UserService(repository);

await repository.save({
  id: "1",
  name: "Alice",
  email: "alice@example.com",
  status: "active",
});

await repository.save({
  id: "2",
  name: "Bob",
  email: "bob@example.com",
  status: "active",
});

const activeBefore = await service.getActiveUsers();
assert.equal(activeBefore.length, 2);

const blocked = await service.blockUser("1");
assert.equal(blocked, true);

const user = await service.getUser("1");
assert.equal(user?.status, "blocked");

const activeAfter = await service.getActiveUsers();
assert.equal(activeAfter.length, 1);

const missing = await service.blockUser("999");
assert.equal(missing, false);

// #endregion
