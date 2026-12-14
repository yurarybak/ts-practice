import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 36. Generic Pagination
/*
 * Створи PaginationMeta із page, limit, total та PaginatedResult<T> із data: T[] і meta: PaginationMeta.
 * Напиши paginate<T>(items: T[], page: number, limit: number): PaginatedResult<T>.
 * Перевір, що page і limit — додатні цілі числа, і використовуй slice() для вибірки.
 *
 * Що перевірити:
 * Протестуй на Customer[] та Product[]. Для page=2, limit=2 із п'яти елементів результат повинен містити третій і четвертий.
 * Перевір 0, 1.5 і NaN.
 */

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

function paginate<T>(
  items: T[],
  page: number,
  limit: number,
): PaginatedResult<T> {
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

  return {
    data,
    meta: {
      total,
      limit,
      page,
    },
  };
}

interface Customer {
  id: number;
  name: string;
  email: string;
}

const customers: Customer[] = [
  { id: 1, name: "Alice", email: "alice@example.com" },
  { id: 2, name: "Bob", email: "bob@example.com" },
  { id: 3, name: "Charlie", email: "charlie@example.com" },
  { id: 4, name: "Roy", email: "roy@example.com" },
  { id: 5, name: "Josh", email: "josh@example.com" },
];

interface Product {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

const products: Product[] = [
  { productId: "p1", name: "Mouse1", quantity: 1, price: 1200 },
  { productId: "p2", name: "Mouse2", quantity: 2, price: 25 },
  { productId: "p3", name: "Mouse3", quantity: 3, price: 25 },
  { productId: "p4", name: "Mouse4", quantity: 4, price: 25 },
  { productId: "p5", name: "Mouse5", quantity: 5, price: 25 },
];

const paginatedCustomers = paginate(customers, 2, 2);
const paginatedProducts = paginate(products, 2, 2);

console.log("paginatedCustomers", paginatedCustomers);
console.log("paginatedProducts", paginatedProducts);

// #endregion

// #region 37. Generic Repository
/*
 * Створи interface Entity з readonly id: string.
 * Оголоси interface Repository<T extends Entity> із методами findById(id: string): Promise<T | null>, findAll(): Promise<T[]>, create(entity: T): Promise<void>.
 * Створи CustomerEntity extends Entity та OrderEntity extends Entity.
 * Оголоси типи репозиторіїв для обох сутностей.
 *
 * Що перевірити:
 * Переконайся, що Repository<string> спричиняє помилку через Generic Constraint. Не потрібно реалізовувати класи.
 */

interface Entity {
  readonly id: string;
}

interface Repository<T extends Entity> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(entity: T): Promise<void>;
}

interface CustomerEntity extends Entity {
  name: string;
  email: string;
  isActive: boolean;
}

interface OrderEntity extends Entity {
  name: string;
  quantity: number;
  price: number;
}

// @ts-expect-error
type UserRepository = Repository<string>;

// #endregion

// #region 38. Payment Service Contract
/*
 * Створи interface PaymentProvider з методами pay(amount: number): Promise<string> і getProviderName(): string.
 * Реалізуй CardPaymentProvider та CashPaymentProvider. Обидва повинні повертати власні ідентифікатори транзакцій.
 * Напиши processPayment(provider: PaymentProvider, amount: number): Promise<string>.
 * Для amount <= 0 або не скінченних значень кидай Error.
 *
 * Що перевірити:
 * Перевір обидві реалізації, успішні платежі та помилку для від'ємної суми.
 */

interface PaymentProvider {
  pay(amount: number): Promise<string>;
  getProviderName(): string;
}

class CardPaymentProvider implements PaymentProvider {
  async pay(amount: number): Promise<string> {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a finite positive number");
    }

    return "transaction CardPaymentProvider";
  }

  getProviderName() {
    return "Provider name from CardPaymentProvider";
  }
}

class CashPaymentProvider implements PaymentProvider {
  async pay(amount: number): Promise<string> {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a finite positive number");
    }

    return "transaction CashPaymentProvider";
  }

  getProviderName() {
    return "Provider name from CashPaymentProvider";
  }
}

const cardPaymentProvider = new CardPaymentProvider();
const cashPaymentProvider = new CashPaymentProvider();

async function processPayment(
  provider: PaymentProvider,
  amount: number,
): Promise<string> {
  return provider.pay(amount);
}

await processPayment(cardPaymentProvider, 10);
await processPayment(cashPaymentProvider, 5);

// #endregion

// #region 39. InMemoryRepository
/*
 * Використай Repository<T extends Entity> із задачі 37.
 * Реалізуй class InMemoryRepository<T extends Entity> implements Repository<T> на основі Map<string, T>.
 * findById повертає null для відсутнього id, findAll — усі сутності, create — додає сутність у Map.
 *
 * Що перевірити:
 * Протестуй з CustomerEntity: додай двох клієнтів, отримай одного за id, усіх клієнтів та перевір неіснуючий id.
 */

class InMemoryRepository<T extends Entity> implements Repository<T> {
  private storage: Map<string, T> = new Map();

  async findById(id: string): Promise<T | null> {
    return this.storage.get(id) || null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.storage.values());
  }

  async create(entity: T): Promise<void> {
    this.storage.set(entity.id, entity);
  }
}

const inMemoryRepository = new InMemoryRepository<CustomerEntity>();

const customerEntity1: CustomerEntity = {
  id: "1",
  name: "Alice",
  email: "alice@example.com",
  isActive: true,
};

const customerEntity2: CustomerEntity = {
  id: "2",
  name: "Alice",
  email: "alice2@example.com",
  isActive: true,
};

inMemoryRepository.create(customerEntity1);
inMemoryRepository.create(customerEntity2);

const customerEntities = await inMemoryRepository.findAll();
const customerEntity1Data = await inMemoryRepository.findById(
  customerEntity1.id,
);
const missingCustomerEntityData = await inMemoryRepository.findById("33");

console.log("customerEntities", customerEntities);
console.log("customerEntity1Data", customerEntity1Data);
console.log("missingCustomerEntityData", missingCustomerEntityData);

// #endregion

// #region 40. Customer Service
/*
 * Створи CustomerService, який у конструкторі отримує Repository<CustomerEntity>.
 * CustomerEntity має readonly id: string, name: string, email: string, isActive: boolean.
 * Реалізуй getCustomer(id): Promise<CustomerEntity | null>, getActiveCustomers(): Promise<CustomerEntity[]> та createCustomer(customer: CustomerEntity): Promise<void>.
 * У createCustomer перевір, чи вже існує id, і якщо існує — кидай Error.
 *
 * Що перевірити:
 * Використай InMemoryRepository. Створи двох клієнтів, отримай список активних, знайди клієнта за id та перевір помилку дублювання id.
 */

class CustomerService {
  constructor(private readonly repository: Repository<CustomerEntity>) {}

  async getCustomer(id: string): Promise<CustomerEntity | null> {
    return this.repository.findById(id);
  }

  async getActiveCustomers(): Promise<CustomerEntity[]> {
    const customers = await this.repository.findAll();

    return customers.filter((customer) => customer.isActive);
  }
  async createCustomer(customer: CustomerEntity): Promise<void> {
    const customerData = await this.getCustomer(customer.id);
    if (customerData) {
      throw new Error("Customer already exists");
    }

    return this.repository.create(customer);
  }
}

const customerService = new CustomerService(inMemoryRepository);

const customerEntity3: CustomerEntity = {
  id: "3",
  name: "Alice3",
  email: "alice3@example.com",
  isActive: true,
};

const customerEntity4: CustomerEntity = {
  id: "4",
  name: "Alice4",
  email: "alice4@example.com",
  isActive: true,
};

await customerService.createCustomer(customerEntity3);
await customerService.createCustomer(customerEntity4);

const customerData4 = await customerService.getCustomer(customerEntity4.id);

const activeCustomers = await customerService.getActiveCustomers();

console.log("customerData4", customerData4);
console.log("activeCustomers", activeCustomers);

// #endregion
