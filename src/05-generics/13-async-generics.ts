import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 13 — Async Generics

// #region 61. mapInBatches — пакетна async-обробка
/*
 * mapInBatches61<TInput, TOutput>(items: readonly TInput[], batchSize:number,
 *   mapper:(item:TInput,index:number)=>Promise<TOutput>): Promise<TOutput[]>
 *
 * Обробляй елементи пакетами через Promise.all, але новий пакет починай лише після попереднього.
 * Порядок результатів зберігай.
 * batchSize — додатне ціле число.
 *
 * Що перевірити:
 * 7 елементів із batchSize=3, порожній масив, інший тип результату, rejection, 0, 1.5, NaN.
 * Лічильник активних операцій не повинен перевищувати batchSize.
 */

async function mapInBatches61<TInput, TOutput>(
  items: readonly TInput[],
  batchSize: number,
  mapper: (item: TInput, index: number) => Promise<TOutput>,
): Promise<TOutput[]> {
  if (!Number.isInteger(batchSize) || batchSize <= 0) {
    throw new Error("Incorrect batchSize");
  }

  const result: TOutput[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const chunkItems = items.slice(i, i + batchSize);

    const promises = chunkItems.map((item, offset) => mapper(item, i + offset));

    const chunkResult = await Promise.all(promises);

    result.push(...chunkResult);
  }

  return result;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let active = 0;
let maxActive = 0;
const res = await mapInBatches61(
  [10, 20, 30, 40, 50, 60, 70],
  3,
  async (x, i) => {
    active++;
    maxActive = Math.max(maxActive, active);
    await delay(5);
    active--;
    return `${i}:${x}`;
  },
);
assert.deepEqual(res, ["0:10", "1:20", "2:30", "3:40", "4:50", "5:60", "6:70"]);
assert.equal(maxActive, 3);

assert.deepEqual(await mapInBatches61([], 2, async (x: number) => x), []);
await assert.rejects(
  mapInBatches61([1], 2, async () => {
    throw new Error("boom");
  }),
  /boom/,
);
for (const bad of [0, 1.5, NaN]) {
  await assert.rejects(
    mapInBatches61([1], bad, async (x) => x),
    /Incorrect batchSize/,
  );
}

// #endregion

// #region 62. firstSuccessful — перший успішний Promise
/*
 * firstSuccessful62<T>(operations: readonly (() => Promise<T>)[]): Promise<T>
 *
 * Виконуй операції послідовно.
 * При успіху зупиняйся.
 * Якщо всі неуспішні — передай останню помилку; якщо операцій немає — кинь Error.
 *
 * Що перевірити:
 * Перша успішна, третя успішна, усі невдалі, порожній список, лічильник для перевірки,
 *   що після успіху нічого не запускається.
 */

async function firstSuccessful62<T>(
  operations: readonly (() => Promise<T>)[],
): Promise<T> {
  if (!operations.length) {
    throw new Error("Empty operations");
  }

  let lastError: unknown;

  for (const operation of operations) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}

const ok =
  <T>(v: T) =>
  async () =>
    v;
const fail = (msg: string) => async (): Promise<never> => {
  throw new Error(msg);
};

assert.equal(await firstSuccessful62([ok(1), ok(2)]), 1);
assert.equal(await firstSuccessful62([fail("a"), fail("b"), ok("c")]), "c");
await assert.rejects(
  firstSuccessful62([fail("a"), fail("b"), fail("last")]),
  /last/,
);
await assert.rejects(firstSuccessful62([]), /Empty operations/);

let calls = 0;
const counted =
  <T>(op: () => Promise<T>) =>
  () => {
    calls++;
    return op();
  };
await firstSuccessful62([
  counted(fail("x")),
  counted(ok(1)),
  counted(ok(2)),
  counted(ok(3)),
]);
assert.equal(calls, 2);

// #endregion

// #region 63. retryAndTransform — retry + mapper
/*
 * retryAndTransform63<TInput,TOutput>(operation:()=>Promise<TInput>,
 *   mapper:(value:TInput)=>TOutput, maxAttempts:number): Promise<TOutput>
 *
 * Повторюй лише operation при помилці.
 * Після її успіху викликай mapper один раз.
 * Помилка mapper не повинна спричиняти retry.
 * maxAttempts — додатне ціле число, включає першу спробу.
 *
 * Що перевірити:
 * Успіх одразу, успіх із третьої, всі невдачі, throw з mapper, невалідний maxAttempts,
 *   лічильники обох функцій.
 */

async function retryAndTransform63<TInput, TOutput>(
  operation: () => Promise<TInput>,
  mapper: (value: TInput) => TOutput,
  maxAttempts: number,
): Promise<TOutput> {
  if (!Number.isInteger(maxAttempts) || maxAttempts <= 0) {
    throw new Error("Incorrect maxAttempts");
  }

  let lastError: unknown;
  for (let index = 1; index <= maxAttempts; index++) {
    let value: TInput;
    try {
      value = await operation();
    } catch (error) {
      lastError = error;
      continue;
    }

    return mapper(value);
  }

  throw lastError;
}

function createFlaky63<T>(failures: number, value: T) {
  const stats = { calls: 0 };
  const operation = async (): Promise<T> => {
    stats.calls++;
    if (stats.calls <= failures) throw new Error(`fail #${stats.calls}`);
    return value;
  };
  return { operation, stats };
}

function createMapper63<TIn, TOut>(fn: (value: TIn) => TOut) {
  const stats = { calls: 0 };
  const mapper = (value: TIn): TOut => {
    stats.calls++;
    return fn(value);
  };
  return { mapper, stats };
}

// 1. Success on the first attempt
{
  const op = createFlaky63(0, 21);
  const map = createMapper63((n: number) => n * 2);
  assert.equal(await retryAndTransform63(op.operation, map.mapper, 3), 42);
  assert.equal(op.stats.calls, 1);
  assert.equal(map.stats.calls, 1);
}

// 2. Success on the third attempt, output type differs from input type
{
  const op = createFlaky63(2, "hello");
  const map = createMapper63((s: string) => s.length);
  const result: number = await retryAndTransform63(op.operation, map.mapper, 3);
  assert.equal(result, 5);
  assert.equal(op.stats.calls, 3);
  assert.equal(map.stats.calls, 1);
}

// 3. All attempts fail: the last error is propagated, mapper is never called
{
  const op = createFlaky63(10, 1);
  const map = createMapper63((n: number) => n);
  await assert.rejects(
    retryAndTransform63(op.operation, map.mapper, 3),
    /fail #3/,
  );
  assert.equal(op.stats.calls, 3);
  assert.equal(map.stats.calls, 0);
}

// 4. Mapper throws: no retry, the original error is propagated
{
  const op = createFlaky63(0, 1);
  const map = createMapper63((_: number): string => {
    throw new Error("bad mapping");
  });
  await assert.rejects(
    retryAndTransform63(op.operation, map.mapper, 3),
    /bad mapping/,
  );
  assert.equal(op.stats.calls, 1);
  assert.equal(map.stats.calls, 1);
}

// 5. Mapper throws after one failed attempt: operation is not retried again
{
  const op = createFlaky63(1, 1);
  const map = createMapper63((_: number): string => {
    throw new Error("bad mapping");
  });
  await assert.rejects(
    retryAndTransform63(op.operation, map.mapper, 5),
    /bad mapping/,
  );
  assert.equal(op.stats.calls, 2);
  assert.equal(map.stats.calls, 1);
}

// 6. maxAttempts = 1 means exactly one attempt
{
  const op = createFlaky63(1, 1);
  await assert.rejects(
    retryAndTransform63(op.operation, (n) => n, 1),
    /fail #1/,
  );
  assert.equal(op.stats.calls, 1);
}

// 7. Non-Error rejection value is propagated as is
await assert.rejects(
  retryAndTransform63(
    async () => {
      throw "FAILED";
    },
    (n: number) => n,
    2,
  ),
  (error) => error === "FAILED",
);

// 8. Invalid maxAttempts: rejects before calling operation
for (const bad of [0, -1, 1.5, NaN, Infinity]) {
  const op = createFlaky63(0, 1);
  await assert.rejects(
    retryAndTransform63(op.operation, (n) => n, bad),
    /Incorrect maxAttempts/,
  );
  assert.equal(op.stats.calls, 0);
}

// 9. Compile-time: mapper parameter must match the operation result
await retryAndTransform63(
  // @ts-expect-error - mapper expects string, but operation resolves number
  async () => 1,
  (s: string) => s.toUpperCase(),
  1,
).catch(() => {});

// #endregion

// #region 64. recoverAsync — резервна операція
/*
 * recoverAsync64<T>(primary:()=>Promise<T>, recover:(error:unknown)=>Promise<T>): Promise<T>
 *
 * При успішному primary поверни його результат.
 * При помилці викликай recover із цією помилкою.
 * Якщо recover теж відхиляється, передавай останню помилку далі.
 *
 * Що перевірити:
 * Успішний primary, new Error, throw 'FAILED', помилка в recover, результат string і number,
 *   відсутність зайвих викликів.
 */

async function recoverAsync64<T>(
  primary: () => Promise<T>,
  recover: (error: unknown) => Promise<T>,
): Promise<T> {
  try {
    return await primary();
  } catch (error) {
    return await recover(error);
  }
}

// Successful primary: returns its value, recover is not called
{
  let primaryCalls = 0;
  let recoverCalls = 0;
  const result = await recoverAsync64(
    async () => {
      primaryCalls++;
      return "primary";
    },
    async () => {
      recoverCalls++;
      return "fallback";
    },
  );
  assert.equal(result, "primary");
  assert.equal(primaryCalls, 1);
  assert.equal(recoverCalls, 0);
}

// primary rejects with new Error: recover receives the same error object
{
  const primaryError = new Error("primary failed");
  let received: unknown;
  let recoverCalls = 0;
  const result = await recoverAsync64(
    async () => {
      throw primaryError;
    },
    async (error) => {
      recoverCalls++;
      received = error;
      return "fallback";
    },
  );
  assert.equal(result, "fallback");
  assert.equal(received, primaryError);
  assert.equal(recoverCalls, 1);
}

// primary throws a string: recover receives the string as is
{
  let received: unknown;
  const result = await recoverAsync64(
    async () => {
      throw "FAILED";
    },
    async (error) => {
      received = error;
      return "recovered";
    },
  );
  assert.equal(result, "recovered");
  assert.equal(received, "FAILED");
}

// recover rejects too: the last error (from recover) is propagated
{
  const recoverError = new Error("recover failed");
  let primaryCalls = 0;
  let recoverCalls = 0;
  await assert.rejects(
    recoverAsync64(
      async () => {
        primaryCalls++;
        throw new Error("primary failed");
      },
      async () => {
        recoverCalls++;
        throw recoverError;
      },
    ),
    (error) => error === recoverError,
  );
  assert.equal(primaryCalls, 1);
  assert.equal(recoverCalls, 1);
}

// Result type: number
{
  const result = await recoverAsync64(
    async () => {
      throw new Error("no number");
    },
    async () => 42,
  );
  assert.equal(result, 42);
  const typed: number = result;
  // @ts-expect-error - result is number, not string
  const wrong: string = result;
  void typed;
  void wrong;
}

// Result type: string
{
  const result = await recoverAsync64(
    async () => "ok",
    async () => "fallback",
  );
  assert.equal(result, "ok");
  const typed: string = result;
  // @ts-expect-error - result is string, not number
  const wrong: number = result;
  void typed;
  void wrong;
}

// #endregion

// #region 65. firstValidated — перші валідні дані
/*
 * firstValidated65<T>(providers: readonly (()=>Promise<unknown>)[],
 *   guard:(value:unknown)=>value is T): Promise<T>
 *
 * Послідовно викликай провайдерів і перевіряй результат guard.
 * При неправильних даних або rejected Promise переходь до наступного.
 * Створи ExchangeQuote65 (currency, rate, source), де rate додатне скінченне число.
 *
 * Що перевірити:
 * Перший валідний, другий валідний після першого невалідного, rejection→успіх, усі невалідні,
 *   порожній список.
 * Провайдери після успіху не запускаються.
 */

async function firstValidated65<T>(
  providers: readonly (() => Promise<unknown>)[],
  guard: (value: unknown) => value is T,
): Promise<T> {
  let lastError: unknown;

  for (const provider of providers) {
    try {
      const value = await provider();
      if (!guard(value)) {
        continue;
      }

      return value;
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error("No provider returned valid data", { cause: lastError });
}

type ExchangeQuote65 = {
  currency: string;
  rate: number;
  source: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExchangeQuote65(value: unknown): value is ExchangeQuote65 {
  return (
    isObject(value) &&
    typeof value.currency === "string" &&
    typeof value.rate === "number" &&
    typeof value.source === "string" &&
    value.rate > 0 &&
    Number.isFinite(value.rate)
  );
}

const usdQuote65: ExchangeQuote65 = { currency: "USD", rate: 41.5, source: "nbu" };
const eurQuote65: ExchangeQuote65 = { currency: "EUR", rate: 44.2, source: "ecb" };

// Guard: valid quote passes, invalid shapes and rates are rejected
assert.equal(isExchangeQuote65(usdQuote65), true);
assert.equal(isExchangeQuote65(null), false);
assert.equal(isExchangeQuote65([usdQuote65]), false);
assert.equal(isExchangeQuote65({ currency: "USD", rate: 41.5 }), false);
assert.equal(isExchangeQuote65({ ...usdQuote65, rate: "41.5" }), false);
assert.equal(isExchangeQuote65({ ...usdQuote65, rate: 0 }), false);
assert.equal(isExchangeQuote65({ ...usdQuote65, rate: -1 }), false);
assert.equal(isExchangeQuote65({ ...usdQuote65, rate: NaN }), false);
assert.equal(isExchangeQuote65({ ...usdQuote65, rate: Infinity }), false);

// First provider valid: the rest are not started
{
  const calls: string[] = [];
  const result = await firstValidated65(
    [
      async () => {
        calls.push("first");
        return usdQuote65;
      },
      async () => {
        calls.push("second");
        return eurQuote65;
      },
    ],
    isExchangeQuote65,
  );
  assert.deepEqual(result, usdQuote65);
  assert.deepEqual(calls, ["first"]);

  // result is narrowed to ExchangeQuote65
  const currency: string = result.currency;
  // @ts-expect-error - result is ExchangeQuote65, it has no 'amount' property
  result.amount;
  void currency;
}

// Second provider valid after invalid first: third is not started
{
  const calls: string[] = [];
  const result = await firstValidated65(
    [
      async () => {
        calls.push("first");
        return { currency: "USD", rate: -5, source: "broken" };
      },
      async () => {
        calls.push("second");
        return eurQuote65;
      },
      async () => {
        calls.push("third");
        return usdQuote65;
      },
    ],
    isExchangeQuote65,
  );
  assert.deepEqual(result, eurQuote65);
  assert.deepEqual(calls, ["first", "second"]);
}

// Rejection then success
{
  const calls: string[] = [];
  const result = await firstValidated65(
    [
      async () => {
        calls.push("first");
        throw new Error("network down");
      },
      async () => {
        calls.push("second");
        return usdQuote65;
      },
    ],
    isExchangeQuote65,
  );
  assert.deepEqual(result, usdQuote65);
  assert.deepEqual(calls, ["first", "second"]);
}

// Providers run sequentially, not in parallel
{
  const events: string[] = [];
  await firstValidated65(
    [
      async () => {
        events.push("first:start");
        await new Promise((resolve) => setTimeout(resolve, 10));
        events.push("first:end");
        return null;
      },
      async () => {
        events.push("second:start");
        return usdQuote65;
      },
    ],
    isExchangeQuote65,
  );
  assert.deepEqual(events, ["first:start", "first:end", "second:start"]);
}

// All invalid (no rejections): every provider is tried, then an Error is thrown
{
  const calls: string[] = [];
  await assert.rejects(
    firstValidated65(
      [
        async () => {
          calls.push("first");
          return { currency: "USD" };
        },
        async () => {
          calls.push("second");
          return "41.5";
        },
      ],
      isExchangeQuote65,
    ),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal(error.message, "No provider returned valid data");
      assert.equal(error.cause, undefined);
      return true;
    },
  );
  assert.deepEqual(calls, ["first", "second"]);
}

// All failing with a rejection: the last rejection is kept as cause
{
  const lastFailure = new Error("timeout");
  await assert.rejects(
    firstValidated65(
      [
        async () => {
          throw new Error("network down");
        },
        async () => ({ currency: "USD", rate: Infinity, source: "x" }),
        async () => {
          throw lastFailure;
        },
      ],
      isExchangeQuote65,
    ),
    (error) => {
      assert.ok(error instanceof Error);
      assert.equal(error.cause, lastFailure);
      return true;
    },
  );
}

// Empty list: rejects with an Error
await assert.rejects(firstValidated65([], isExchangeQuote65), {
  message: "No provider returned valid data",
});

// #endregion
