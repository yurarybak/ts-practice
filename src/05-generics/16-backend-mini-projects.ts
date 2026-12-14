import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 16 — Backend Mini Projects

// #region 76. ReliableQueue — Generic черга
/*
 * class ReliableQueue76<TJob extends {id:string}>
 *
 * Методи enqueue(job), peek(), size(), processNext(handler:(job:TJob)=>Promise<boolean>).
 * Дублікати ID в черзі заборонені.
 * При true видаляй перше завдання, при false залишай;
 * при rejection зберігай завдання і передавай помилку.
 * Порожня черга → false.
 * Створи EmailDispatchJob76.
 *
 * Що перевірити:
 * FIFO, дубль ID, success/failure, rejected Promise, порожня черга, кількість завдань.
 * Конкурентні processNext не потрібні.
 */

class ReliableQueue76<TJob extends { id: string }> {
  private queue: TJob[] = [];

  enqueue(job: TJob) {
    const isExistJob = this.queue.some((queueJob) => queueJob.id === job.id);

    if (isExistJob) {
      throw new Error(`Job with id: ${job.id} already exists`);
    }

    this.queue.push(job);
  }

  peek(): TJob | undefined {
    return this.queue[0];
  }

  size(): number {
    return this.queue.length;
  }

  async processNext(handler: (job: TJob) => Promise<boolean>) {
    if (!this.size()) return false;

    const firstJob = this.peek();
    if (firstJob === undefined) return false;

    const isHandled = await handler(firstJob);
    if (isHandled) this.queue.shift();
    return isHandled;
  }
}

type EmailDispatchJob76 = {
  id: string;
  to: string;
  subject: string;
  body: string;
};

const emailQueue76 = new ReliableQueue76<EmailDispatchJob76>();

const welcomeJob76: EmailDispatchJob76 = {
  id: "email-1",
  to: "anna@example.com",
  subject: "Welcome",
  body: "Hello, Anna!",
};
const invoiceJob76: EmailDispatchJob76 = {
  id: "email-2",
  to: "ivan@example.com",
  subject: "Invoice",
  body: "Your invoice is ready",
};
const reminderJob76: EmailDispatchJob76 = {
  id: "email-3",
  to: "olha@example.com",
  subject: "Reminder",
  body: "Do not forget your order",
};

// Empty queue: false, handler is not called
let handlerCalls76 = 0;
const countingHandler76 = async (_job: EmailDispatchJob76) => {
  handlerCalls76++;
  return true;
};

assert.equal(emailQueue76.size(), 0);
assert.equal(emailQueue76.peek(), undefined);
assert.equal(await emailQueue76.processNext(countingHandler76), false);
assert.equal(handlerCalls76, 0);

// Enqueue and size
emailQueue76.enqueue(welcomeJob76);
emailQueue76.enqueue(invoiceJob76);
emailQueue76.enqueue(reminderJob76);
assert.equal(emailQueue76.size(), 3);

// Duplicate ID is rejected, size does not change
assert.throws(
  () => emailQueue76.enqueue({ ...welcomeJob76, subject: "Duplicate" }),
  Error,
);
assert.equal(emailQueue76.size(), 3);

// FIFO: peek returns the first job without removing it
assert.deepEqual(emailQueue76.peek(), welcomeJob76);
assert.equal(emailQueue76.size(), 3);

// Failure (false): job stays first
assert.equal(await emailQueue76.processNext(async () => false), false);
assert.equal(emailQueue76.size(), 3);
assert.deepEqual(emailQueue76.peek(), welcomeJob76);

// Rejected Promise: error is passed through, job stays first
await assert.rejects(
  emailQueue76.processNext(async () => {
    throw new Error("SMTP unavailable");
  }),
  { message: "SMTP unavailable" },
);
assert.equal(emailQueue76.size(), 3);
assert.deepEqual(emailQueue76.peek(), welcomeJob76);

// Success (true): first job is removed, the next one becomes first
const processedIds76: string[] = [];
const recordingHandler76 = async (job: EmailDispatchJob76) => {
  processedIds76.push(job.id);
  return true;
};

assert.equal(await emailQueue76.processNext(recordingHandler76), true);
assert.equal(emailQueue76.size(), 2);
assert.deepEqual(emailQueue76.peek(), invoiceJob76);

// FIFO: remaining jobs are processed in insertion order
assert.equal(await emailQueue76.processNext(recordingHandler76), true);
assert.equal(await emailQueue76.processNext(recordingHandler76), true);
assert.deepEqual(processedIds76, ["email-1", "email-2", "email-3"]);
assert.equal(emailQueue76.size(), 0);

// Queue is empty again
assert.equal(await emailQueue76.processNext(countingHandler76), false);
assert.equal(handlerCalls76, 0);

// An ID can be enqueued again after the job has left the queue
emailQueue76.enqueue(welcomeJob76);
assert.equal(emailQueue76.size(), 1);

// #endregion

// #region 77. ResultPipeline — асинхронна композиція
/*
 * class ResultPipeline77<TInput,TOutput>
 *
 * Конструктор отримує transform:(input:TInput)=>Promise<TOutput>.
 * Реалізуй then<TNext>(mapper:(value:TOutput)=>TNext|Promise<TNext>):ResultPipeline77<TInput,TNext>
 *   і run(input):Promise<TOutput>.
 * Початковий pipeline не змінюй.
 * DeliveryRequest77→DeliveryQuote77→string.
 *
 * Що перевірити:
 * Успішні перетворення, виведення TNext, незалежність оригіналу, async mapper, rejected Promise,
 *   несумісний mapper на рівні TS.
 */

type DeliveryRequest77 = {
  fromCity: string;
  toCity: string;
  weightKg: number;
  distanceKm: number;
};

type DeliveryQuote77 = {
  priceUah: number;
  estimatedDays: number;
};

class ResultPipeline77<TInput, TOutput> {
  private readonly transform: (input: TInput) => Promise<TOutput>;

  constructor(transform: (input: TInput) => Promise<TOutput>) {
    this.transform = transform;
  }

  then<TNext>(
    mapper: (value: TOutput) => TNext | Promise<TNext>,
  ): ResultPipeline77<TInput, TNext> {
    return new ResultPipeline77<TInput, TNext>(async (input: TInput) => {
      const currentValue = await this.transform(input);
      return await mapper(currentValue);
    });
  }

  async run(input: TInput): Promise<TOutput> {
    return await this.transform(input);
  }
}

let quoteCalls77 = 0;
const quotePipeline77 = new ResultPipeline77<DeliveryRequest77, DeliveryQuote77>(
  async (request) => {
    quoteCalls77++;
    if (request.weightKg <= 0 || request.distanceKm <= 0) {
      throw new Error("Weight and distance must be positive");
    }
    return {
      priceUah: 50 + request.weightKg * 10 + request.distanceKm * 2,
      estimatedDays: Math.ceil(request.distanceKm / 300),
    };
  },
);

const kyivToLviv77: DeliveryRequest77 = {
  fromCity: "Kyiv",
  toCity: "Lviv",
  weightKg: 2,
  distanceKm: 540,
};

// Successful transformations: DeliveryRequest77 → DeliveryQuote77 → string
const textPipeline77 = quotePipeline77.then(
  (quote) => `${quote.priceUah} UAH, ${quote.estimatedDays} days`,
);
assert.deepEqual(await quotePipeline77.run(kyivToLviv77), { priceUah: 1150, estimatedDays: 2 });
assert.equal(await textPipeline77.run(kyivToLviv77), "1150 UAH, 2 days");

// TNext is inferred from the mapper: then() returns ResultPipeline77<DeliveryRequest77, string>
const typedTextPipeline77: ResultPipeline77<DeliveryRequest77, string> = textPipeline77;
// @ts-expect-error - textPipeline77 outputs string, not DeliveryQuote77
const wrongTypedPipeline77: ResultPipeline77<DeliveryRequest77, DeliveryQuote77> = textPipeline77;

// then() is lazy: it builds a new pipeline and runs nothing
const callsBeforeThen77 = quoteCalls77;
const daysPipeline77 = quotePipeline77.then((quote) => quote.estimatedDays);
assert.equal(quoteCalls77, callsBeforeThen77);

// The original pipeline is not changed, branches are independent
assert.notEqual(textPipeline77, quotePipeline77);
assert.equal(await daysPipeline77.run(kyivToLviv77), 2);
assert.equal(await textPipeline77.run(kyivToLviv77), "1150 UAH, 2 days");
assert.deepEqual(await quotePipeline77.run(kyivToLviv77), { priceUah: 1150, estimatedDays: 2 });

// Async mapper: the next step gets the resolved value, not a Promise
const summaryPipeline77 = textPipeline77.then(async (text) => `Quote: ${text}`);
const summaryLengthPipeline77 = summaryPipeline77.then((summary) => summary.length);
const summary77: string = await summaryPipeline77.run(kyivToLviv77);
assert.equal(summary77, "Quote: 1150 UAH, 2 days");
assert.equal(await summaryLengthPipeline77.run(kyivToLviv77), summary77.length);

// Rejected Promise from the transform reaches run()
await assert.rejects(textPipeline77.run({ ...kyivToLviv77, weightKg: 0 }), {
  message: "Weight and distance must be positive",
});

// Rejected Promise from a mapper stops the chain: later mappers are not called
let afterFailureCalls77 = 0;
const limitedPipeline77 = quotePipeline77
  .then(async (quote) => {
    if (quote.priceUah > 1000) throw new Error("Quote exceeds limit");
    return quote;
  })
  .then((quote) => {
    afterFailureCalls77++;
    return quote.priceUah;
  });
await assert.rejects(limitedPipeline77.run(kyivToLviv77), { message: "Quote exceeds limit" });
assert.equal(afterFailureCalls77, 0);

// Incompatible mapper is a compile-time error
// @ts-expect-error - mapper expects string, but quotePipeline77 outputs DeliveryQuote77
quotePipeline77.then((text: string) => text.toUpperCase());
// @ts-expect-error - textPipeline77 outputs string, which has no priceUah
textPipeline77.then((text) => text.priceUah);

// #endregion

// #region 78. SchemaRegistry — реєстр валідаторів
/*
 * class SchemaRegistry78<TDefinitions extends object>
 *
 * Створи SchemaGuards78<TDefinitions> з guard на кожне поле.
 * У constructor передавай guards.
 * Метод parse<K extends keyof TDefinitions>(type:K,payload:unknown):TDefinitions[K] перевіряє
 *   структуру й кидає Error при невідповідності.
 * QueueMessages78: report.generated і payment.refunded.
 *
 * Що перевірити:
 * Дві правильні події, некоректний amount, відсутній reportId, null, неправильний ключ події
 *   та конкретний тип повернення.
 */

type SchemaGuards78<TDefinitions> = {
  [K in keyof TDefinitions]: {
    [F in keyof TDefinitions[K]]-?: (value: unknown) => value is TDefinitions[K][F];
  };
};

class SchemaRegistry78<TDefinitions extends object> {
  private readonly guards: SchemaGuards78<TDefinitions>;

  constructor(guards: SchemaGuards78<TDefinitions>) {
    this.guards = guards;
  }

  parse<K extends keyof TDefinitions>(type: K, payload: unknown): TDefinitions[K] {
    if (!Object.hasOwn(this.guards, type)) {
      throw new Error(`Unknown message type: ${String(type)}`);
    }
    if (typeof payload !== "object" || payload === null) {
      throw new Error(`Payload for ${String(type)} must be an object`);
    }

    const fieldGuards: Record<string, (value: unknown) => boolean> = this.guards[type];
    const record = payload as Record<string, unknown>;

    for (const [field, guard] of Object.entries(fieldGuards)) {
      if (!guard(record[field])) {
        throw new Error(`Invalid field "${field}" in ${String(type)}`);
      }
    }

    // Every field passed its guard, so the payload matches TDefinitions[K]
    return payload as TDefinitions[K];
  }
}

type QueueMessages78 = {
  "report.generated": {
    reportId: string;
    format: "pdf" | "csv";
    rowCount: number;
  };
  "payment.refunded": {
    paymentId: string;
    amount: number;
    currency: "UAH" | "USD" | "EUR";
  };
};

const isNonEmptyString78 = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "";

const isRowCount78 = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

const isPositiveAmount78 = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const isReportFormat78 = (value: unknown): value is "pdf" | "csv" =>
  value === "pdf" || value === "csv";

const isCurrency78 = (value: unknown): value is "UAH" | "USD" | "EUR" =>
  value === "UAH" || value === "USD" || value === "EUR";

const queueGuards78: SchemaGuards78<QueueMessages78> = {
  "report.generated": {
    reportId: isNonEmptyString78,
    format: isReportFormat78,
    rowCount: isRowCount78,
  },
  "payment.refunded": {
    paymentId: isNonEmptyString78,
    amount: isPositiveAmount78,
    currency: isCurrency78,
  },
};

const messageRegistry78 = new SchemaRegistry78<QueueMessages78>(queueGuards78);

// Guards are typed per field: a too wide guard does not fit
const wrongGuards78: SchemaGuards78<QueueMessages78> = {
  "report.generated": {
    reportId: isNonEmptyString78,
    // @ts-expect-error - format needs a guard for "pdf" | "csv", not for any string
    format: isNonEmptyString78,
    rowCount: isRowCount78,
  },
  "payment.refunded": queueGuards78["payment.refunded"],
};

// Two valid events
const report78 = messageRegistry78.parse("report.generated", {
  reportId: "rep-42",
  format: "csv",
  rowCount: 1200,
});
assert.deepEqual(report78, { reportId: "rep-42", format: "csv", rowCount: 1200 });

const refund78 = messageRegistry78.parse("payment.refunded", {
  paymentId: "pay-7",
  amount: 249.5,
  currency: "UAH",
});
assert.deepEqual(refund78, { paymentId: "pay-7", amount: 249.5, currency: "UAH" });

// The return type depends on the key
const reportRows78: number = report78.rowCount;
const refundCurrency78: "UAH" | "USD" | "EUR" = refund78.currency;
assert.equal(reportRows78, 1200);
assert.equal(refundCurrency78, "UAH");
// @ts-expect-error - report.generated has no amount field
report78.amount;
// @ts-expect-error - payment.refunded has no reportId field
refund78.reportId;

// Invalid amount: negative, zero, string, NaN
for (const amount of [-10, 0, "249.5", Number.NaN]) {
  assert.throws(
    () => messageRegistry78.parse("payment.refunded", { paymentId: "pay-7", amount, currency: "UAH" }),
    { message: 'Invalid field "amount" in payment.refunded' },
  );
}

// Missing reportId
assert.throws(
  () => messageRegistry78.parse("report.generated", { format: "pdf", rowCount: 10 }),
  { message: 'Invalid field "reportId" in report.generated' },
);

// null payload
assert.throws(() => messageRegistry78.parse("payment.refunded", null), {
  message: "Payload for payment.refunded must be an object",
});

// Wrong event key: compile-time error and runtime Error
assert.throws(
  // @ts-expect-error - "order.created" is not a key of QueueMessages78
  () => messageRegistry78.parse("order.created", { orderId: "ord-1" }),
  { message: "Unknown message type: order.created" },
);
assert.throws(
  // @ts-expect-error - "toString" is not a key of QueueMessages78
  () => messageRegistry78.parse("toString", {}),
  { message: "Unknown message type: toString" },
);

// #endregion

// #region 79. batchProcess — незалежні результати
/*
 * batchProcess79<TInput,TOutput>(payload:unknown, guard:(value:unknown)=>value is TInput,
 *   handler:(item:TInput)=>Promise<TOutput>):Promise<BatchItemResult79<TOutput>[]>
 *
 * BatchItemResult79<T> — Union success із index/data або failure із index/error.
 * Якщо payload не масив — Error.
 * Некоректний елемент → INVALID_ITEM;
 * rejected handler → PROCESSING_FAILED;
 * інші елементи продовжують оброблятися.
 * SupplierFeed79: sku, stock;
 * NormalizedStock79: productCode, available.
 *
 * Що перевірити:
 * Успішні, неправильний sku, негативний stock, stock=0, rejected handler, змішані, [], null.
 * Порядок результатів зберігай.
 */

type BatchErrorCode79 = "INVALID_ITEM" | "PROCESSING_FAILED";

type BatchItemResult79<T> =
  | { status: "success"; index: number; data: T }
  | { status: "failure"; index: number; error: BatchErrorCode79 };

async function batchProcess79<TInput, TOutput>(
  payload: unknown,
  guard: (value: unknown) => value is TInput,
  handler: (item: TInput) => Promise<TOutput>,
): Promise<BatchItemResult79<TOutput>[]> {
  if (!Array.isArray(payload)) {
    throw new Error("Payload must be an array");
  }

  // Promise.all keeps the input order, and every item catches its own error,
  // so one failure does not stop the other items
  return Promise.all(
    payload.map(async (item: unknown, index): Promise<BatchItemResult79<TOutput>> => {
      if (!guard(item)) {
        return { status: "failure", index, error: "INVALID_ITEM" };
      }

      try {
        const data = await handler(item);
        return { status: "success", index, data };
      } catch {
        return { status: "failure", index, error: "PROCESSING_FAILED" };
      }
    }),
  );
}

type SupplierFeed79 = {
  sku: string;
  stock: number;
};

type NormalizedStock79 = {
  productCode: string;
  available: number;
};

const isSupplierFeed79 = (value: unknown): value is SupplierFeed79 => {
  if (typeof value !== "object" || value === null) return false;

  const { sku, stock } = value as Record<string, unknown>;
  return (
    typeof sku === "string" &&
    /^[a-z]{3}-\d{3}$/i.test(sku) &&
    typeof stock === "number" &&
    Number.isInteger(stock) &&
    stock >= 0
  );
};

const delay79 = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let normalizeCalls79 = 0;
const normalizeStock79 = async (item: SupplierFeed79): Promise<NormalizedStock79> => {
  normalizeCalls79++;
  // Bigger stock takes longer, so results finish out of order
  await delay79(Math.min(item.stock, 30));

  const productCode = item.sku.toUpperCase();
  if (productCode === "ERR-500") {
    throw new Error("Warehouse API timeout");
  }
  return { productCode, available: item.stock };
};

// Successful items: the slow first item still comes first
assert.deepEqual(
  await batchProcess79(
    [
      { sku: "abc-001", stock: 30 },
      { sku: "XYZ-777", stock: 5 },
    ],
    isSupplierFeed79,
    normalizeStock79,
  ),
  [
    { status: "success", index: 0, data: { productCode: "ABC-001", available: 30 } },
    { status: "success", index: 1, data: { productCode: "XYZ-777", available: 5 } },
  ],
);

// Invalid sku and negative stock: INVALID_ITEM, handler is not called
normalizeCalls79 = 0;
assert.deepEqual(
  await batchProcess79(
    [
      { sku: "abc", stock: 1 },
      { sku: 123, stock: 1 },
      { stock: 1 },
      { sku: "ABC-002", stock: -5 },
      { sku: "ABC-003", stock: 1.5 },
    ],
    isSupplierFeed79,
    normalizeStock79,
  ),
  [
    { status: "failure", index: 0, error: "INVALID_ITEM" },
    { status: "failure", index: 1, error: "INVALID_ITEM" },
    { status: "failure", index: 2, error: "INVALID_ITEM" },
    { status: "failure", index: 3, error: "INVALID_ITEM" },
    { status: "failure", index: 4, error: "INVALID_ITEM" },
  ],
);
assert.equal(normalizeCalls79, 0);

// stock = 0 is a valid value
assert.deepEqual(
  await batchProcess79([{ sku: "ZRO-000", stock: 0 }], isSupplierFeed79, normalizeStock79),
  [{ status: "success", index: 0, data: { productCode: "ZRO-000", available: 0 } }],
);

// Rejected handler: PROCESSING_FAILED
assert.deepEqual(
  await batchProcess79([{ sku: "err-500", stock: 3 }], isSupplierFeed79, normalizeStock79),
  [{ status: "failure", index: 0, error: "PROCESSING_FAILED" }],
);

// Mixed: every item gets its own result, in input order
normalizeCalls79 = 0;
const mixedResults79 = await batchProcess79(
  [
    { sku: "AAA-100", stock: 20 },
    { sku: "bad sku", stock: 4 },
    { sku: "ERR-500", stock: 1 },
    { sku: "BBB-200", stock: 0 },
    null,
  ],
  isSupplierFeed79,
  normalizeStock79,
);
assert.deepEqual(mixedResults79, [
  { status: "success", index: 0, data: { productCode: "AAA-100", available: 20 } },
  { status: "failure", index: 1, error: "INVALID_ITEM" },
  { status: "failure", index: 2, error: "PROCESSING_FAILED" },
  { status: "success", index: 3, data: { productCode: "BBB-200", available: 0 } },
  { status: "failure", index: 4, error: "INVALID_ITEM" },
]);
assert.equal(normalizeCalls79, 3);

// The status narrows the union: data exists only on success
const productCodes79 = mixedResults79.flatMap((result) =>
  result.status === "success" ? [result.data.productCode] : [],
);
assert.deepEqual(productCodes79, ["AAA-100", "BBB-200"]);

// Empty array: empty result
assert.deepEqual(await batchProcess79([], isSupplierFeed79, normalizeStock79), []);

// Not an array: Error
await assert.rejects(batchProcess79(null, isSupplierFeed79, normalizeStock79), {
  message: "Payload must be an array",
});
await assert.rejects(batchProcess79({ sku: "ABC-001", stock: 1 }, isSupplierFeed79, normalizeStock79), {
  message: "Payload must be an array",
});

// #endregion

// #region 80. Мініпроєкт — Generic Job Orchestrator
/*
 * class JobOrchestrator80<TJob extends {id:string},TResult>
 *
 * Constructor: guard, execute:(job:TJob)=>Promise<TResult>, concurrency:number.
 * runMany(payload:unknown):Promise<JobRunResult80<TResult>>.
 * JobRunResult80: success із results[{jobId,value}] або failure reason
 *   INVALID_INPUT / DUPLICATE_ID / PROCESSING_ERROR.
 * Валідовуй весь payload і повторні ID ДО виконання.
 * Запускай Promise.all пакетами по concurrency, дотримуйся порядку, пустий масив → успіх.
 * Створи EmailCampaignJob80/EmailCampaignResult80 і ReportGenerationJob80/ReportGenerationResult80.
 *
 * Що перевірити:
 * Два процесори, concurrency=2, [], null, погане поле, порожній ID, дубль ID, rejected execute,
 *   неправильна concurrency, порядок результатів, лічильники викликів і максимальної
 *   паралельності.
 */

type JobFailureReason80 = "INVALID_INPUT" | "DUPLICATE_ID" | "PROCESSING_ERROR";

type JobOutput80<TResult> = {
  jobId: string;
  value: TResult;
};

type JobRunResult80<TResult> =
  | { status: "success"; results: JobOutput80<TResult>[] }
  | { status: "failure"; reason: JobFailureReason80 };

class JobOrchestrator80<TJob extends { id: string }, TResult> {
  private readonly guard: (value: unknown) => value is TJob;
  private readonly execute: (job: TJob) => Promise<TResult>;
  private readonly concurrency: number;

  constructor(
    guard: (value: unknown) => value is TJob,
    execute: (job: TJob) => Promise<TResult>,
    concurrency: number,
  ) {
    if (!Number.isInteger(concurrency) || concurrency < 1) {
      throw new Error(`Concurrency must be a positive integer, got ${concurrency}`);
    }

    this.guard = guard;
    this.execute = execute;
    this.concurrency = concurrency;
  }

  async runMany(payload: unknown): Promise<JobRunResult80<TResult>> {
    // 1. Validate the whole payload before running anything
    if (!Array.isArray(payload)) {
      return { status: "failure", reason: "INVALID_INPUT" };
    }

    const jobs: TJob[] = [];
    for (const item of payload as unknown[]) {
      if (!this.guard(item) || item.id.trim() === "") {
        return { status: "failure", reason: "INVALID_INPUT" };
      }
      jobs.push(item);
    }

    // 2. Reject repeated IDs before running anything
    const seenIds = new Set<string>();
    for (const job of jobs) {
      if (seenIds.has(job.id)) {
        return { status: "failure", reason: "DUPLICATE_ID" };
      }
      seenIds.add(job.id);
    }

    // 3. Run in batches of `concurrency`; the next batch starts after the previous one
    const results: JobOutput80<TResult>[] = [];
    for (let start = 0; start < jobs.length; start += this.concurrency) {
      const batch = jobs.slice(start, start + this.concurrency);

      try {
        const batchResults = await Promise.all(
          batch.map(async (job) => ({ jobId: job.id, value: await this.execute(job) })),
        );
        results.push(...batchResults);
      } catch {
        return { status: "failure", reason: "PROCESSING_ERROR" };
      }
    }

    return { status: "success", results };
  }
}

type EmailCampaignJob80 = {
  id: string;
  campaignName: string;
  recipients: string[];
};

type EmailCampaignResult80 = {
  campaignName: string;
  sentCount: number;
};

type ReportGenerationJob80 = {
  id: string;
  reportType: "sales" | "inventory";
  periodDays: number;
};

type ReportGenerationResult80 = {
  fileName: string;
  generatedForDays: number;
};

const isRecord80 = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isEmailCampaignJob80 = (value: unknown): value is EmailCampaignJob80 =>
  isRecord80(value) &&
  typeof value.id === "string" &&
  typeof value.campaignName === "string" &&
  value.campaignName.trim() !== "" &&
  Array.isArray(value.recipients) &&
  value.recipients.every((email: unknown) => typeof email === "string" && email.includes("@"));

const isReportGenerationJob80 = (value: unknown): value is ReportGenerationJob80 =>
  isRecord80(value) &&
  typeof value.id === "string" &&
  (value.reportType === "sales" || value.reportType === "inventory") &&
  typeof value.periodDays === "number" &&
  Number.isInteger(value.periodDays) &&
  value.periodDays > 0 &&
  value.periodDays <= 366;

const delay80 = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const sendEmailCampaign80 = async (job: EmailCampaignJob80): Promise<EmailCampaignResult80> => {
  // More recipients take longer, so jobs inside a batch finish out of order
  await delay80(job.recipients.length * 10);
  if (job.campaignName === "broken-template") {
    throw new Error("Template rendering failed");
  }
  return { campaignName: job.campaignName, sentCount: job.recipients.length };
};

const generateReport80 = async (job: ReportGenerationJob80): Promise<ReportGenerationResult80> => {
  await delay80(job.periodDays % 7);
  return { fileName: `${job.reportType}-${job.periodDays}d.csv`, generatedForDays: job.periodDays };
};

type ExecutionStats80 = {
  calls: number;
  active: number;
  maxActive: number;
};

// Wraps execute and counts calls and the maximum number of jobs running at once
function trackExecution80<TJob, TResult>(execute: (job: TJob) => Promise<TResult>) {
  const stats: ExecutionStats80 = { calls: 0, active: 0, maxActive: 0 };

  const tracked = async (job: TJob): Promise<TResult> => {
    stats.calls++;
    stats.active++;
    stats.maxActive = Math.max(stats.maxActive, stats.active);
    try {
      return await execute(job);
    } finally {
      stats.active--;
    }
  };

  return { execute: tracked, stats };
}

function createEmailOrchestrator80(concurrency: number) {
  const tracker = trackExecution80(sendEmailCampaign80);
  const orchestrator = new JobOrchestrator80(isEmailCampaignJob80, tracker.execute, concurrency);
  return { orchestrator, stats: tracker.stats };
}

const emailJobs80: EmailCampaignJob80[] = [
  {
    id: "cmp-1",
    campaignName: "black-friday",
    recipients: ["a@example.com", "b@example.com", "c@example.com"],
  },
  { id: "cmp-2", campaignName: "newsletter", recipients: ["d@example.com"] },
  { id: "cmp-3", campaignName: "reactivation", recipients: ["e@example.com", "f@example.com"] },
  { id: "cmp-4", campaignName: "survey", recipients: ["g@example.com"] },
  { id: "cmp-5", campaignName: "welcome", recipients: ["h@example.com", "i@example.com"] },
];

// Processor 1: email campaigns, concurrency = 2
{
  const { orchestrator, stats } = createEmailOrchestrator80(2);
  const result = await orchestrator.runMany(emailJobs80);

  if (result.status !== "success") assert.fail(`Expected success, got ${result.reason}`);
  assert.deepEqual(
    result.results.map((output) => output.jobId),
    ["cmp-1", "cmp-2", "cmp-3", "cmp-4", "cmp-5"],
  );
  const firstCampaign: EmailCampaignResult80 = result.results[0].value;
  assert.deepEqual(firstCampaign, { campaignName: "black-friday", sentCount: 3 });
  assert.equal(stats.calls, 5);
  assert.equal(stats.maxActive, 2);
}

// Processor 2: reports, concurrency = 3
{
  const tracker = trackExecution80(generateReport80);
  const reportOrchestrator = new JobOrchestrator80(isReportGenerationJob80, tracker.execute, 3);
  const reportJobs: ReportGenerationJob80[] = [
    { id: "rep-1", reportType: "sales", periodDays: 30 },
    { id: "rep-2", reportType: "inventory", periodDays: 7 },
    { id: "rep-3", reportType: "sales", periodDays: 90 },
    { id: "rep-4", reportType: "inventory", periodDays: 1 },
  ];
  const result = await reportOrchestrator.runMany(reportJobs);

  assert.deepEqual(result, {
    status: "success",
    results: [
      { jobId: "rep-1", value: { fileName: "sales-30d.csv", generatedForDays: 30 } },
      { jobId: "rep-2", value: { fileName: "inventory-7d.csv", generatedForDays: 7 } },
      { jobId: "rep-3", value: { fileName: "sales-90d.csv", generatedForDays: 90 } },
      { jobId: "rep-4", value: { fileName: "inventory-1d.csv", generatedForDays: 1 } },
    ],
  });
  if (result.status === "success") {
    const reportValue: ReportGenerationResult80 = result.results[0].value;
    // @ts-expect-error - report results have no sentCount
    reportValue.sentCount;
  }
  assert.equal(tracker.stats.calls, 4);
  assert.equal(tracker.stats.maxActive, 3);
}

// Empty array: success with no results
{
  const { orchestrator, stats } = createEmailOrchestrator80(2);
  assert.deepEqual(await orchestrator.runMany([]), { status: "success", results: [] });
  assert.equal(stats.calls, 0);
}

// Invalid input: nothing is executed, even the valid jobs before the bad one
{
  const { orchestrator, stats } = createEmailOrchestrator80(2);
  const invalidInput = { status: "failure", reason: "INVALID_INPUT" };

  // null and a non-array object
  assert.deepEqual(await orchestrator.runMany(null), invalidInput);
  assert.deepEqual(await orchestrator.runMany({ jobs: emailJobs80 }), invalidInput);
  // Bad field: recipients is a string
  assert.deepEqual(
    await orchestrator.runMany([emailJobs80[0], { ...emailJobs80[1], recipients: "d@example.com" }]),
    invalidInput,
  );
  // Empty ID
  assert.deepEqual(
    await orchestrator.runMany([emailJobs80[0], { ...emailJobs80[1], id: "  " }]),
    invalidInput,
  );
  assert.equal(stats.calls, 0);
}

// Duplicate ID: checked before execution
{
  const { orchestrator, stats } = createEmailOrchestrator80(2);
  assert.deepEqual(
    await orchestrator.runMany([emailJobs80[0], emailJobs80[1], { ...emailJobs80[2], id: "cmp-1" }]),
    { status: "failure", reason: "DUPLICATE_ID" },
  );
  assert.equal(stats.calls, 0);
}

// Rejected execute: PROCESSING_ERROR, later batches do not start
{
  const { orchestrator, stats } = createEmailOrchestrator80(2);
  const brokenJob: EmailCampaignJob80 = {
    id: "cmp-broken",
    campaignName: "broken-template",
    recipients: ["x@example.com"],
  };
  assert.deepEqual(
    await orchestrator.runMany([emailJobs80[0], brokenJob, emailJobs80[2], emailJobs80[3]]),
    { status: "failure", reason: "PROCESSING_ERROR" },
  );
  assert.equal(stats.calls, 2);
}

// Invalid concurrency
for (const concurrency of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
  assert.throws(() => new JobOrchestrator80(isEmailCampaignJob80, sendEmailCampaign80, concurrency), {
    message: `Concurrency must be a positive integer, got ${concurrency}`,
  });
}

// concurrency = 1 runs jobs one by one
{
  const { orchestrator, stats } = createEmailOrchestrator80(1);
  const result = await orchestrator.runMany(emailJobs80.slice(0, 3));
  assert.equal(result.status, "success");
  assert.equal(stats.calls, 3);
  assert.equal(stats.maxActive, 1);
}

// Compile-time checks
// @ts-expect-error - TJob must have id: string
type NoIdOrchestrator80 = JobOrchestrator80<{ name: string }, number>;
// @ts-expect-error - the guard and execute must work with the same job type
new JobOrchestrator80(isEmailCampaignJob80, generateReport80, 2);

// #endregion
