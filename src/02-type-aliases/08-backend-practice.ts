import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend

// #region 36. Generic Repository Contract
/*
 * Створи type Identifiable з readonly id: string та type Repository<T extends Identifiable> з findById(id: string): Promise<T | null>, findAll(): Promise<T[]>, save(entity: T): Promise<void>.
 * Створи type CustomerEntity та ProductEntity на основі Identifiable через intersection (&).
 *
 * Що перевірити:
 * Оголоси CustomerRepository = Repository<CustomerEntity> та ProductRepository = Repository<ProductEntity>.
 * Перевір помилку Repository<number>.
 */

type Identifiable = {
  readonly id: string;
};

type Repository<T extends Identifiable> = {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
};

type CustomerEntity = Identifiable & {
  name: string;
  email: string;
};

type ProductEntity = Identifiable & {
  name: string;
  price: number;
  isAvailable: boolean;
};

type CustomerRepository = Repository<CustomerEntity>;
type ProductRepository = Repository<ProductEntity>;

// @ts-expect-error - Error: Type 'number' does not satisfy the constraint 'Identifiable'.
type InvalidRepository = Repository<number>;

// #endregion

// #region 37. InMemoryRepository<T>
/*
 * Реалізуй class InMemoryRepository<T extends Identifiable> implements Repository<T> з попередньої задачі.
 * Використовуй Map<string, T>.
 * Методи повинні виконувати описаний контракт.
 * У save() запис з однаковим id повинен оновлювати попереднє значення.
 *
 * Що перевірити:
 * Два CustomerEntity, пошук за ID, відсутній ID, оновлення одного клієнта та перевірка кінцевого списку.
 * Обов'язково використовуй await.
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

const customerRepository = new InMemoryRepository<CustomerEntity>();

const customer1: CustomerEntity = {
  id: "1",
  name: "John",
  email: "test1@test.com",
};
const customer2: CustomerEntity = {
  id: "2",
  name: "Jane",
  email: "test2@test.com",
};

await customerRepository.save(customer1);
await customerRepository.save(customer2);

console.log("customer1", await customerRepository.findById("1"));
console.log("customer2", await customerRepository.findById("2"));

console.log("all customers", await customerRepository.findAll());

// #endregion

// #region 38. Notification Providers
/*
 * Створи type NotificationProvider з send(recipient: string, message: string): Promise<boolean> та getProviderName(): string.
 * Реалізуй EmailProvider і SmsProvider.
 * Створи notifyUser(provider: NotificationProvider, recipient: string, message: string): Promise<boolean>, що перевіряє непорожні аргументи та передає виклик провайдеру.
 *
 * Що перевірити:
 * Перевір обох провайдерів, порожній recipient, порожній message і результат false від провайдера.
 */

type NotificationProvider = {
  send(recipient: string, message: string): Promise<boolean>;
  getProviderName(): string;
};

class EmailProvider implements NotificationProvider {
  async send(recipient: string, message: string): Promise<boolean> {
    if (!recipient) {
      return false;
    }
    console.log(`recipient: ${recipient}, message: ${message}`);
    return true;
  }

  getProviderName(): string {
    return "EmailProvider";
  }
}

class SmsProvider implements NotificationProvider {
  async send(recipient: string, message: string): Promise<boolean> {
    if (!recipient) {
      return false;
    }
    console.log(`recipient: ${recipient}, message: ${message}`);
    return true;
  }

  getProviderName(): string {
    return "SmsProvider";
  }
}

async function notifyUser(
  provider: NotificationProvider,
  recipient: string,
  message: string,
): Promise<boolean> {
  if (!recipient.trim() || !message.trim()) {
    return false;
  }

  return await provider.send(recipient, message);
}

const emailProvider = new EmailProvider();
const smsProvider = new SmsProvider();

await notifyUser(emailProvider, "test@test.com", "test message_1");
await notifyUser(smsProvider, "test2@test.com", "test message_2");
await notifyUser(smsProvider, "", "");

// #endregion

// #region 39. User Management Service
/*
 * Створи type UserStatus = 'active' | 'blocked'.
 * Створи type UserEntity з readonly id, name, email, status: UserStatus.
 * Створи UserService, що отримує Repository<UserEntity>.
 * Реалізуй getUser(id): Promise<UserEntity | null>, getActiveUsers(): Promise<UserEntity[]> та blockUser(id): Promise<boolean>.
 * Використовуй новий об'єкт при зміні статусу.
 *
 * Що перевірити:
 * Збережи трьох користувачів, заблокуй одного, перевір статуси та випадок відсутнього ID.
 * Тести напиши через assert.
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
    return this.repository.findById(id) ?? null;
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

const customerRepo = new InMemoryRepository<UserEntity>();

const user1: UserEntity = {
  id: "1",
  email: "test1@test.com",
  name: "John",
  status: "active",
};
const user2: UserEntity = {
  id: "2",
  email: "test2@test.com",
  name: "Jane",
  status: "active",
};
const user3: UserEntity = {
  id: "3",
  email: "test3@test.com",
  name: "Jane_3",
  status: "active",
};

await customerRepo.save(user1);
await customerRepo.save(user2);
await customerRepo.save(user3);

const userService = new UserService(customerRepo);

const activeBefore = await userService.getActiveUsers();
assert.equal(activeBefore.length, 3);

const blocked = await userService.blockUser("1");
assert.equal(blocked, true);

const user = await userService.getUser("1");
assert.equal(user?.status, "blocked");

const activeAfter = await userService.getActiveUsers();
assert.equal(activeAfter.length, 2);

const missing = await userService.blockUser("999");
assert.equal(missing, false);

// #endregion

// #region 40. Мініпроєкт: Product Service
/*
 * Створи ProductService, що отримує Repository<ProductEntity>.
 * ProductEntity має id, name, price, isAvailable.
 * Реалізуй getProduct(id), getAvailableProducts(), updateProductPrice(id, newPrice): Promise<boolean>.
 * Під час оновлення перевіряй, що ціна додатна, скінченна й що продукт існує.
 * Створюй новий об'єкт через spread перед save().
 *
 * Що перевірити:
 * Протестуй на трьох продуктах: оновлення ціни, недоступний товар, відсутній ID, price=0 та Infinity. Використай assert і await.
 */

class ProductService {
  constructor(private readonly repository: Repository<ProductEntity>) {}

  async getProduct(id: string): Promise<ProductEntity | null> {
    return (await this.repository.findById(id)) ?? null;
  }

  async getAvailableProducts(): Promise<ProductEntity[]> {
    const products = await this.repository.findAll();

    return products.filter((product) => product.isAvailable);
  }

  async updateProductPrice(id: string, newPrice: number): Promise<boolean> {
    if (newPrice <= 0 || !Number.isFinite(newPrice)) {
      console.log("price should be positive number");
      return false;
    }

    const product = await this.repository.findById(id);

    if (!product) {
      return false;
    }

    const newProduct: ProductEntity = {
      ...product,
      price: newPrice,
    };

    await this.repository.save(newProduct);

    return true;
  }
}

const product1: ProductEntity = {
  id: "1",
  name: "Product_1",
  price: 12,
  isAvailable: true,
};
const product2: ProductEntity = {
  id: "2",
  name: "Product_2",
  price: 120,
  isAvailable: true,
};
const product3: ProductEntity = {
  id: "3",
  name: "Product_3",
  price: 34,
  isAvailable: false,
};

const productRepo = new InMemoryRepository<ProductEntity>();

await productRepo.save(product1);
await productRepo.save(product2);
await productRepo.save(product3);

const productService = new ProductService(productRepo);

const availableBefore = await productService.getAvailableProducts();
assert.equal(availableBefore.length, 2);

const updated = await productService.updateProductPrice("1", 33);
assert.equal(updated, true);

const missingProduct = await productService.updateProductPrice("999", 33);
assert.equal(missingProduct, false);

const zeroPrice = await productService.updateProductPrice("1", 0);
assert.equal(zeroPrice, false);

const infinityPrice = await productService.updateProductPrice("1", Infinity);
assert.equal(infinityPrice, false);

assert.equal((await productService.getProduct("1"))?.price, 33);

// #endregion
