// Рівень 4 — Backend та Senior-практика

import assert from "node:assert/strict";
import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 17. Generic Repository Interface
/*
 * Створи interface Identifiable з readonly id: string.
 * Оголоси Repository<T extends Identifiable> з методами findById(id: string): Promise<T | null>,
 *   findAll(): Promise<T[]>, save(entity: T): Promise<void>.
 * Створи UserEntity extends Identifiable та ProductEntity extends Identifiable.
 * Оголоси змінні типів Repository<UserEntity> і Repository<ProductEntity> без реалізації.
 */

interface Identifiable {
  readonly id: string;
}

interface Repository<T extends Identifiable> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
}

interface UserEntity extends Identifiable {
  email: string;
  name: string;
  isActive: boolean;
  role: "admin" | "user";
}

interface ProductEntity extends Identifiable {
  name: string;
  price: number;
}

// Declared only: the implementation comes in exercise 19.
let userRepository: Repository<UserEntity> | undefined;
let productRepository: Repository<ProductEntity> | undefined;

assert.equal(userRepository, undefined);
assert.equal(productRepository, undefined);

// @ts-expect-error - Repository requires an entity with a readonly id
type InvalidRepository = Repository<{ name: string }>;

// #endregion

// #region 18. Сумісність методів та контрактів
/*
 * Створи interface PaymentGateway з pay(amount: number): Promise<string> та
 *   refund(transactionId: string): Promise<boolean>.
 * Реалізуй StripeGateway і MockGateway, а також функцію
 *   processPayment(gateway: PaymentGateway, amount: number).
 * Покажи, що функції байдуже, яку реалізацію їй передали.
 * Для amount <= 0 кидай Error.
 */

interface PaymentGateway {
  pay(amount: number): Promise<string>;
  refund(transactionId: string): Promise<boolean>;
}

class StripeGateway implements PaymentGateway {
  async pay(amount: number): Promise<string> {
    return `stripe_txn_${amount}`;
  }

  async refund(transactionId: string): Promise<boolean> {
    return transactionId.startsWith("stripe_txn_");
  }
}

class MockGateway implements PaymentGateway {
  async pay(amount: number): Promise<string> {
    return `mock_txn_${amount}`;
  }

  async refund(transactionId: string): Promise<boolean> {
    return transactionId.startsWith("mock_txn_");
  }
}

async function processPayment(
  gateway: PaymentGateway,
  amount: number,
): Promise<string> {
  if (amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }
  return gateway.pay(amount);
}

const stripeGateway = new StripeGateway();
const mockGateway = new MockGateway();

// The same function works with any implementation of the contract.
assert.equal(await processPayment(stripeGateway, 100), "stripe_txn_100");
assert.equal(await processPayment(mockGateway, 50), "mock_txn_50");
assert.equal(await stripeGateway.refund("stripe_txn_100"), true);
assert.equal(await mockGateway.refund("stripe_txn_100"), false);

await assert.rejects(processPayment(stripeGateway, -10), {
  message: "Amount must be greater than zero.",
});
await assert.rejects(processPayment(mockGateway, 0), {
  message: "Amount must be greater than zero.",
});

// A structurally compatible object literal is accepted as well.
const inlineGateway: PaymentGateway = {
  pay: async (amount) => `inline_txn_${amount}`,
  refund: async () => true,
};
assert.equal(await processPayment(inlineGateway, 1), "inline_txn_1");

// @ts-expect-error - an object without refund() is not a PaymentGateway
const incompleteGateway: PaymentGateway = { pay: async () => "txn" };

// #endregion

// #region 19. InMemoryRepository
/*
 * Використай Repository<T extends Identifiable> із задачі 17.
 * Реалізуй class InMemoryRepository<T extends Identifiable> implements Repository<T>, що зберігає
 *   об'єкти у Map<string, T>.
 * findById повертає null, якщо запису немає;
 * save вставляє або оновлює за id;
 * findAll повертає масив.
 * Протестуй з UserEntity.
 */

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

const user1: UserEntity = {
  id: "1",
  email: "user1@example.com",
  name: "User 1",
  isActive: true,
  role: "user",
};

const user2: UserEntity = {
  id: "2",
  email: "user2@example.com",
  name: "User 2",
  isActive: true,
  role: "admin",
};

const userRepo = new InMemoryRepository<UserEntity>();
await userRepo.save(user1);
await userRepo.save(user2);

assert.deepEqual(await userRepo.findById("1"), user1);
assert.equal(await userRepo.findById("missing"), null);
assert.deepEqual(await userRepo.findAll(), [user1, user2]);

// save() with an existing id updates the record instead of adding a new one.
await userRepo.save({ ...user2, name: "User 2 (renamed)" });
assert.equal((await userRepo.findAll()).length, 2);
assert.equal((await userRepo.findById("2"))?.name, "User 2 (renamed)");

const productRepo = new InMemoryRepository<ProductEntity>();
await productRepo.save({ id: "p-1", name: "Keyboard", price: 50 });
assert.deepEqual(await productRepo.findAll(), [{ id: "p-1", name: "Keyboard", price: 50 }]);

// @ts-expect-error - a product is not a UserEntity
const saveProductAsUser = () => userRepo.save({ id: "p-2", name: "Mouse", price: 20 });

// #endregion

// #region 20. Мініпроєкт: User Management Service
/*
 * Побудуй UserService, який через конструктор отримує Repository<UserEntity> із задачі 17.
 * UserEntity має id, email, name, isActive, role: 'admin' | 'user'.
 * Реалізуй async getUser(id): Promise<UserEntity | null>, getActiveUsers(): Promise<UserEntity[]>,
 *   deactivateUser(id): Promise<boolean>.
 * Останній метод повертає false, якщо користувача немає;
 * інакше змінює isActive на false, зберігає через repository.save() і повертає true.
 * Протестуй з InMemoryRepository та поясни перевагу контракту перед залежністю від конкретного
 *   класу.
 */

class UserService {
  constructor(private readonly repository: Repository<UserEntity>) {}

  async getUser(id: string): Promise<UserEntity | null> {
    return this.repository.findById(id);
  }

  async getActiveUsers(): Promise<UserEntity[]> {
    const allUsers = await this.repository.findAll();
    return allUsers.filter((user) => user.isActive);
  }

  async deactivateUser(id: string): Promise<boolean> {
    const user = await this.repository.findById(id);
    if (!user) {
      return false;
    }

    await this.repository.save({
      ...user,
      isActive: false,
    });

    return true;
  }
}

const serviceRepo = new InMemoryRepository<UserEntity>();
await serviceRepo.save(user1);
await serviceRepo.save(user2);
const userService = new UserService(serviceRepo);

assert.deepEqual(await userService.getUser("1"), user1);
assert.equal(await userService.getUser("missing"), null);
assert.deepEqual(
  (await userService.getActiveUsers()).map((user) => user.id),
  ["1", "2"],
);

assert.equal(await userService.deactivateUser("1"), true);
assert.equal(await userService.deactivateUser("missing"), false);
assert.equal((await userService.getUser("1"))?.isActive, false);
assert.deepEqual(
  (await userService.getActiveUsers()).map((user) => user.id),
  ["2"],
);

// The original object is not mutated: the service saves a new copy.
assert.equal(user1.isActive, true);

/*
 * Why depend on the Repository contract instead of InMemoryRepository:
 * UserService only knows the three methods of Repository<UserEntity>. The same service works
 * with an in-memory store in tests and with a database-backed repository in production, and
 * swapping one for the other needs no change in UserService. Tests also don't need a real
 * database: any object with the right shape can be passed to the constructor.
 */

// #endregion
