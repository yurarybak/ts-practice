import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 36. Notification Dispatcher

// #endregion

// #region 37. File Import Events
/*
 * Створи ImportStarted із status: 'started', importId, fileName;
 * ImportCompleted із status: 'completed', importId, recordsProcessed: number;
 * ImportFailed із status: 'failed', importId, errorMessage: string.
 * Створи ImportEvent як Union і formatImportEvent(event: ImportEvent): string.
 *
 * Що перевірити:
 * Перевір усі статуси.
 * Для completed кількість записів повинна бути невід'ємним цілим числом — у разі порушення кидай Error.
 * Використай exhaustive switch.
 */

type ImportStarted = {
  status: "started";
  importId: string;
  fileName: string;
};

type ImportCompleted = {
  status: "completed";
  importId: string;
  recordsProcessed: number;
};

type ImportFailed = {
  status: "failed";
  importId: string;
  errorMessage: string;
};

type ImportEvent = ImportStarted | ImportCompleted | ImportFailed;

function exhaustiveCheck(value: never, message = "Unexpected value"): never {
  throw new Error(`${message}: ${JSON.stringify(value)}`);
}

function formatImportEvent(event: ImportEvent): string {
  switch (event.status) {
    case "started": {
      return `importId: ${event.importId}, fileName: ${event.fileName}`;
    }
    case "completed": {
      if (
        !Number.isInteger(event.recordsProcessed) ||
        event.recordsProcessed < 0
      ) {
        throw new Error("recordsProcessed must be a non-negative integer");
      }
      return `importId: ${event.importId}, recordsProcessed: ${event.recordsProcessed}`;
    }
    case "failed": {
      return `importId: ${event.importId}, errorMessage: ${event.errorMessage}`;
    }
    default: {
      return exhaustiveCheck(event);
    }
  }
}

const importStarted: ImportEvent = {
  status: "started",
  importId: "1",
  fileName: "test.txt",
};

const importCompleted: ImportEvent = {
  status: "completed",
  importId: "2",
  recordsProcessed: 45,
};

const importFailed: ImportEvent = {
  status: "failed",
  importId: "3",
  errorMessage: "some error",
};

console.log("formatImportEvent started", formatImportEvent(importStarted));
console.log("formatImportEvent completed", formatImportEvent(importCompleted));
console.log("formatImportEvent failed", formatImportEvent(importFailed));

// #endregion

// #region 38. Generic Repository та Composite Types
/*
 * Створи Identifiable з readonly id: string і Timestamped із createdAt: Date.
 * Оголоси type BaseEntity = Identifiable & Timestamped.
 * Створи Generic Repository<T extends BaseEntity> із findById, findAll, save.
 * Реалізуй InMemoryRepository<T> на Map.
 * Створи CustomerEntity та ProductEntity через Intersection з BaseEntity.
 *
 * Що перевірити:
 * Окремі репозиторії, два записи, пошук відсутнього ID та оновлення запису за тим самим ID.
 * Використай assert та await.
 */

type Identifiable = {
  readonly id: string;
};

type Timestamped = {
  createdAt: Date;
};

type BaseEntity = Identifiable & Timestamped;

type Repository<T extends BaseEntity> = {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
};

class InMemoryRepository<T extends BaseEntity> implements Repository<T> {
  private storage: Map<string, T> = new Map();

  async findById(id: string): Promise<T | null> {
    return this.storage.get(id) || null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.storage.values());
  }

  async save(entity: T): Promise<void> {
    this.storage.set(entity.id, entity);
  }
}

type CustomerEntity = BaseEntity & {
  name: string;
  email: string;
};

type ProductEntity = BaseEntity & {
  name: string;
  price: number;
};

async function runRepoTests() {
  const customerRepo = new InMemoryRepository<CustomerEntity>();

  const customer1: CustomerEntity = {
    id: "1",
    createdAt: new Date(),
    name: "Customer_1",
    email: "test1@test.com",
  };

  const customer2: CustomerEntity = {
    id: "2",
    createdAt: new Date(),
    name: "Customer_2",
    email: "test2@test.com",
  };

  await customerRepo.save(customer1);
  await customerRepo.save(customer2);

  const customers = await customerRepo.findAll();

  assert.equal(customers.length, 2);

  const customer = await customerRepo.findById("1");

  assert.deepEqual(customer, customer1);

  const productRepo = new InMemoryRepository<ProductEntity>();

  const product1: ProductEntity = {
    id: "1",
    createdAt: new Date(),
    name: "Customer_1",
    price: 10,
  };

  const product2: ProductEntity = {
    id: "2",
    createdAt: new Date(),
    name: "Customer_2",
    price: 12,
  };

  await productRepo.save(product1);
  await productRepo.save(product2);

  const products = await productRepo.findAll();

  assert.equal(products.length, 2);

  const product = await productRepo.findById("1");

  assert.deepEqual(product, product1);

  await productRepo.save({
    ...product1,
    price: 99,
  });

  const updated = await productRepo.findById("1");

  assert.equal(updated?.price, 99);
  assert.equal((await productRepo.findAll()).length, 2);
}

runRepoTests();

// #endregion

// #region 39. Payment Request Processor
/*
 * Створи CardRequest з method: 'card', orderId, amount, cardLast4 та CashRequest з method: 'cash', orderId, amount.
 * Створи PaymentRequest як Union.
 * Створи PaymentResult як Union зі status: 'success' і transactionId або status: 'error' і message.
 * Реалізуй async processPayment(request: PaymentRequest): Promise<PaymentResult>.
 * Для некоректної суми повертай error, для успіху — transactionId із префіксом методу.
 *
 * Що перевірити:
 * Успішний card, успішний cash, amount=0, NaN, Infinity і від'ємна сума. Перевір результат через assert.
 */

type CardRequest = {
  method: "card";
  orderId: string;
  amount: number;
  cardLast4: string;
};

type CashRequest = {
  method: "cash";
  orderId: string;
  amount: number;
};

type PaymentRequest = CardRequest | CashRequest;

type PaymentSuccess = {
  status: "success";
  transactionId: string;
};

type PaymentFailure = {
  status: "error";
  message: string;
};

type PaymentResult = PaymentSuccess | PaymentFailure;

async function processPayment(request: PaymentRequest): Promise<PaymentResult> {
  if (request.amount <= 0 || !Number.isFinite(request.amount)) {
    return {
      status: "error",
      message: "amount is not correct",
    };
  }

  // process payment

  return {
    status: "success",
    transactionId: `transaction_${request.method}_${request.orderId}`,
  };
}

async function runProcessPaymentTests() {
  const paymentSuccess: PaymentRequest = {
    method: "card",
    orderId: "1",
    amount: 10,
    cardLast4: "1234",
  };

  const payment1 = await processPayment(paymentSuccess);

  assert.deepEqual(payment1, {
    status: "success",
    transactionId: `transaction_card_1`,
  });

  const payment2 = await processPayment({
    method: "card",
    orderId: "2",
    amount: 0,
    cardLast4: "1234",
  });

  assert.deepEqual(payment2, {
    status: "error",
    message: "amount is not correct",
  });

  const payment3 = await processPayment({
    method: "card",
    orderId: "3",
    amount: NaN,
    cardLast4: "1234",
  });

  assert.deepEqual(payment3, {
    status: "error",
    message: "amount is not correct",
  });

  const payment4 = await processPayment({
    method: "cash",
    orderId: "4",
    amount: -10,
  });

  //  NaN, Infinity і від'ємна сума

  assert.deepEqual(payment4, {
    status: "error",
    message: "amount is not correct",
  });

  const payment5 = await processPayment({
    method: "cash",
    orderId: "5",
    amount: Infinity,
  });

  assert.deepEqual(payment5, {
    status: "error",
    message: "amount is not correct",
  });
}

runProcessPaymentTests();

// #endregion

// #region 40. Мініпроєкт — Background Job Processor
/*
 * Створи EmailJob із type: 'email', id, recipient, message;
 * ExportJob із type: 'export', id, format: 'csv' | 'xlsx';
 * CleanupJob із type: 'cleanup', id, daysOlderThan: number.
 * Створи Job як Union.
 * Створи JobResult як Union із status: 'completed', jobId або status: 'failed', jobId, error.
 * Реалізуй class JobProcessor із async process(job: Job): Promise<JobResult>, який обробляє кожен тип завдання.
 * Некоректні дані повинні повертати failed.
 *
 * Що перевірити:
 * Успіх кожного типу, порожній email, невід'ємна валідація daysOlderThan, перевірка status та jobId через assert.
 * Використай exhaustive switch.
 */

type EmailJob = {
  type: "email";
  id: string;
  recipient: string;
  message: string;
};

type ExportJob = {
  type: "export";
  id: string;
  format: "csv" | "xlsx";
};

type CleanupJob = {
  type: "cleanup";
  id: string;
  daysOlderThan: number;
};

type Job = EmailJob | ExportJob | CleanupJob;

type JobCompleted = {
  status: "completed";
  jobId: string;
};

type JobFailed = {
  status: "failed";
  jobId: string;
  error: string;
};

type JobResult = JobCompleted | JobFailed;

class JobProcessor {
  async process(job: Job): Promise<JobResult> {
    switch (job.type) {
      case "email": {
        if (!job.recipient.trim() || !job.message.trim()) {
          return {
            status: "failed",
            jobId: job.id,
            error: "Invalid recipient or message",
          };
        }

        return {
          status: "completed",
          jobId: job.id,
        };
      }
      case "export": {
        return {
          status: "completed",
          jobId: job.id,
        };
      }
      case "cleanup": {
        if (!Number.isInteger(job.daysOlderThan) || job.daysOlderThan < 0) {
          return {
            status: "failed",
            jobId: job.id,
            error: "Invalid daysOlderThan",
          };
        }
        return {
          status: "completed",
          jobId: job.id,
        };
      }
      default: {
        return exhaustiveCheck(job);
      }
    }
  }
}

async function runJobProcessorTests() {
  const jobProcessor = new JobProcessor();

  const process1 = await jobProcessor.process({
    type: "email",
    id: "1",
    recipient: "test@test.com",
    message: "test",
  });
  assert.deepEqual(process1, {
    status: "completed",
    jobId: "1",
  });

  const process2 = await jobProcessor.process({
    type: "export",
    id: "2",
    format: "csv",
  });
  assert.deepEqual(process2, {
    status: "completed",
    jobId: "2",
  });

  const process3 = await jobProcessor.process({
    type: "cleanup",
    id: "3",
    daysOlderThan: 1,
  });
  assert.deepEqual(process3, {
    status: "completed",
    jobId: "3",
  });

  const process4 = await jobProcessor.process({
    type: "cleanup",
    id: "4",
    daysOlderThan: -1,
  });
  assert.deepEqual(process4, {
    status: "failed",
    jobId: "4",
    error: "Invalid daysOlderThan",
  });

  const process5 = await jobProcessor.process({
    type: "email",
    id: "5",
    recipient: "",
    message: "",
  });
  assert.deepEqual(process5, {
    status: "failed",
    jobId: "5",
    error: "Invalid recipient or message",
  });
}

runJobProcessorTests();

// #endregion
