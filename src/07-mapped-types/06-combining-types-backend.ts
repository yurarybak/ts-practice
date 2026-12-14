import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 6 — Комбінування типів у backend

// #region 26. EventsMap — повідомлення з типізованими payload
/*
 * Record, Generics, keyof
 *
 * 1. Початкові типи / дані
 * type ProcessEvents26 = {
 *   'job.started': { jobId: string };
 *   'job.finished': { jobId: string; durationMs: number };
 *   'job.failed': { jobId: string; reason: string };
 * };
 *
 * 2. Що оголосити й реалізувати
 * type EventHandlerMap26<TEvents extends object> = {
 *   [K in keyof TEvents]: (
 *     payload: TEvents[K]
 *   ) => void | Promise<void>;
 * };
 * const EVENT_HANDLERS_26: EventHandlerMap26<ProcessEvents26> = ...;
 * async function dispatchProcessEvent26<K extends keyof ProcessEvents26>(
 *   event: K,
 *   payload: ProcessEvents26[K]
 * ): Promise<void>;
 *
 * 3. Правила роботи
 * Створи три handler, які додають у спільний log рядки started:<jobId>,
 *   finished:<jobId>:<durationMs>, failed:<jobId>:<reason>.
 * dispatch викликає потрібний handler, чекає завершення (await).
 * Словник обробників має бути повним.
 * Важливо: payload прив'язаний до конкретного event-ключа.
 *
 * 4. Приклад результату
 * await dispatchProcessEvent26('job.finished',{jobId:'j1',durationMs:25})
 * → log містить 'finished:j1:25'
 *
 * 5. Обов’язкові перевірки
 * Усі 3 події, async-виклик, точний порядок логів, compile-time неправильний payload
 *   і невідомий event, відсутній handler у mapped type.
 */

type ProcessEvents26 = {
  "job.started": { jobId: string };
  "job.finished": { jobId: string; durationMs: number };
  "job.failed": { jobId: string; reason: string };
};

type EventHandlerMap26<TEvents extends object> = {
  [K in keyof TEvents]: (payload: TEvents[K]) => void | Promise<void>;
};

// Shared log that all handlers write to
const processLog26: string[] = [];

const EVENT_HANDLERS_26: EventHandlerMap26<ProcessEvents26> = {
  "job.started": (payload) => {
    processLog26.push(`started:${payload.jobId}`);
  },
  // An async handler: allowed by `void | Promise<void>`, dispatch must await it
  "job.finished": async (payload) => {
    // A real delay (macrotask), so a missing await in dispatch is noticeable
    await new Promise((resolve) => setTimeout(resolve, 0));
    processLog26.push(`finished:${payload.jobId}:${payload.durationMs}`);
  },
  "job.failed": (payload) => {
    processLog26.push(`failed:${payload.jobId}:${payload.reason}`);
  },
};

async function dispatchProcessEvent26<K extends keyof ProcessEvents26>(
  event: K,
  payload: ProcessEvents26[K],
): Promise<void> {
  await EVENT_HANDLERS_26[event](payload);
}

// All 3 events, async call, exact log order
{
  processLog26.length = 0;

  const pending = dispatchProcessEvent26("job.started", { jobId: "j1" });
  assert.ok(pending instanceof Promise);
  await pending;

  await dispatchProcessEvent26("job.finished", { jobId: "j1", durationMs: 25 });
  // The async handler must be finished right after await dispatch
  assert.deepEqual(processLog26, ["started:j1", "finished:j1:25"]);

  await dispatchProcessEvent26("job.failed", { jobId: "j2", reason: "TIMEOUT" });
  assert.deepEqual(processLog26, [
    "started:j1",
    "finished:j1:25",
    "failed:j2:TIMEOUT",
  ]);
}

// Compile-time: wrong payload, unknown event (never called)
const wrongDispatch26 = async () => {
  // @ts-expect-error - job.finished requires durationMs
  await dispatchProcessEvent26("job.finished", { jobId: "j1" });
  // @ts-expect-error - reason belongs to job.failed, not job.started
  await dispatchProcessEvent26("job.started", { jobId: "j1", reason: "x" });
  // @ts-expect-error - job.paused is not a known event
  await dispatchProcessEvent26("job.paused", { jobId: "j1" });
};
void wrongDispatch26;

// Compile-time: a missing handler in the mapped type
// @ts-expect-error - job.failed handler is missing
const missingHandler26: EventHandlerMap26<ProcessEvents26> = {
  "job.started": () => {},
  "job.finished": () => {},
};
void missingHandler26;

// #endregion

// #region 27. FilterValueKeys — ключі заданого типу
/*
 * Mapped + Conditional Types
 *
 * 1. Початкові типи / дані
 * type ReportRow27 = {
 *   reportId: string;
 *   title: string;
 *   amount: number;
 *   month: number;
 *   approved: boolean;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type KeysOfValue27<T, TValue> = {
 *   [K in keyof T]: T[K] extends TValue ? K : never;
 * }[keyof T];
 *
 * type NumericReportKey27 = KeysOfValue27<ReportRow27, number>;
 * function readNumericReport27(
 *   row: ReportRow27,
 *   key: NumericReportKey27
 * ): number;
 *
 * 3. Правила роботи
 * NumericReportKey27 має бути 'amount' | 'month'.
 * Функція повертає row[key] без перетворення.
 * Окремо визнач тип StringReportKey27 через KeysOfValue27<ReportRow27,string>.
 * Збережи generic utility.
 * У цій вправі optional-полів немає — не потрібно розв'язувати проблему undefined.
 *
 * 4. Приклад результату
 * readNumericReport27({reportId:'r1',title:'T',amount:120,month:7,approved:true}, 'amount') → 120
 *
 * 5. Обов’язкові перевірки
 * Обидва числові ключі, StringReportKey27,
 *   TypeScript-заборона approved/title як NumericReportKey27, тип результату number.
 */

type ReportRow27 = {
  reportId: string;
  title: string;
  amount: number;
  month: number;
  approved: boolean;
};

type KeysOfValue27<T, TValue> = {
  [K in keyof T]: T[K] extends TValue ? K : never;
}[keyof T];

type NumericReportKey27 = KeysOfValue27<ReportRow27, number>;
type StringReportKey27 = KeysOfValue27<ReportRow27, string>;

function readNumericReport27(
  row: ReportRow27,
  key: NumericReportKey27,
): number {
  return row[key];
}

assert.equal(
  readNumericReport27(
    { reportId: "r1", title: "T", amount: 120, month: 7, approved: true },
    "amount",
  ),
  120,
);

// Both numeric keys, result type is number
{
  const row: ReportRow27 = {
    reportId: "r1",
    title: "T",
    amount: 120,
    month: 7,
    approved: true,
  };

  const amount: number = readNumericReport27(row, "amount");
  const month: number = readNumericReport27(row, "month");
  assert.equal(amount, 120);
  assert.equal(month, 7);
}

// Compile-time: NumericReportKey27 is 'amount' | 'month'
const numericKeys27: NumericReportKey27[] = ["amount", "month"];
// @ts-expect-error - approved is a boolean
const approvedKey27: NumericReportKey27 = "approved";
// @ts-expect-error - title is a string
const titleKey27: NumericReportKey27 = "title";
void numericKeys27;
void approvedKey27;
void titleKey27;

// Compile-time: StringReportKey27 is 'reportId' | 'title'
const stringKeys27: StringReportKey27[] = ["reportId", "title"];
// @ts-expect-error - amount is a number
const amountAsString27: StringReportKey27 = "amount";
void stringKeys27;
void amountAsString27;

// #endregion

// #region 28. AsyncResult — контракт успіху/помилки
/*
 * Conditional Types, Awaited, ReturnType
 *
 * 1. Початкові типи / дані
 * type SyncTaskResult28 = { id: string; done: boolean };
 * async function loadTask28(id: string): Promise<SyncTaskResult28 | null> {
 *   return id === 'task-1' ? {id,done:true} : null;
 * }
 *
 * 2. Що оголосити й реалізувати
 * type LoadedTask28 = NonNullable<Awaited<ReturnType<typeof loadTask28>>>;
 * type ResponseEnvelope28<T> =
 *   T extends null
 *     ? { ok: false; code: 'NOT_FOUND' }
 *     : { ok: true; data: T };
 *
 * type TaskSuccess28 = ResponseEnvelope28<LoadedTask28>;
 * async function getTaskEnvelope28(
 *   id: string
 * ): Promise<TaskSuccess28 | {ok:false;code:'NOT_FOUND'}>;
 *
 * 3. Правила роботи
 * Виклич loadTask28.
 * Якщо повернувся null — {ok:false,code:'NOT_FOUND'}, інакше — {ok:true,data:task}.
 * TaskSuccess28 має представляти лише успіх.
 * Навмисно не намагайся застосувати ResponseEnvelope28 до Promise: спершу Awaited.
 * У runtime перевіряй null явно.
 *
 * 4. Приклад результату
 * getTaskEnvelope28('task-1') → {ok:true,data:{id:'task-1',done:true}}
 * getTaskEnvelope28('missing') → {ok:false,code:'NOT_FOUND'}
 *
 * 5. Обов’язкові перевірки
 * Успіх/невдача, discriminated union narrowing, @ts-expect-error для code в TaskSuccess28,
 *   Promise під await.
 */

type SyncTaskResult28 = { id: string; done: boolean };
async function loadTask28(id: string): Promise<SyncTaskResult28 | null> {
  return id === "task-1" ? { id, done: true } : null;
}

type LoadedTask28 = NonNullable<Awaited<ReturnType<typeof loadTask28>>>;
type ResponseEnvelope28<T> = T extends null
  ? { ok: false; code: "NOT_FOUND" }
  : { ok: true; data: T };

type TaskSuccess28 = ResponseEnvelope28<LoadedTask28>;

async function getTaskEnvelope28(
  id: string,
): Promise<TaskSuccess28 | { ok: false; code: "NOT_FOUND" }> {
  const task = await loadTask28(id);

  if (!task) {
    return {
      ok: false,
      code: "NOT_FOUND",
    };
  }

  return {
    ok: true,
    data: task,
  };
}

// Promise under await
{
  const pending = getTaskEnvelope28("task-1");
  assert.ok(pending instanceof Promise);
  await pending;
}

// Success and failure, discriminated union narrowing
{
  const success = await getTaskEnvelope28("task-1");
  assert.deepEqual(success, { ok: true, data: { id: "task-1", done: true } });

  const missing = await getTaskEnvelope28("missing");
  assert.deepEqual(missing, { ok: false, code: "NOT_FOUND" });

  const result = await getTaskEnvelope28("task-1");
  if (result.ok) {
    const done: boolean = result.data.done; // data exists only when ok: true
    assert.equal(done, true);
  } else {
    assert.fail("task-1 should be found");
  }
}

// Compile-time: TaskSuccess28 represents only success
const successNoCode28 = (value: TaskSuccess28) =>
  // @ts-expect-error - code exists only in the NOT_FOUND branch
  value.code;
void successNoCode28;

// #endregion

// #region 29. PermissionSnapshot — типізовані налаштування ролей
/*
 * Record, Readonly, Partial
 *
 * 1. Початкові типи / дані
 * type SupportRole29 = 'admin' | 'operator' | 'reader';
 * type SupportAction29 = 'view' | 'reply' | 'archive';
 *
 * 2. Що оголосити й реалізувати
 * type SupportMatrix29 = Readonly<Record<
 *   SupportRole29,
 *   Readonly<Record<SupportAction29, boolean>>
 * >>;
 * type SupportOverrides29 = Partial<Record<
 *   SupportRole29,
 *   Partial<Record<SupportAction29, boolean>>
 * >>;
 * function applySupportOverrides29(
 *   defaults: SupportMatrix29,
 *   overrides: SupportOverrides29
 * ): SupportMatrix29;
 *
 * 3. Правила роботи
 * Створи приклад defaults: admin має всі дозволи, operator view/reply, reader тільки view.
 * Overrides містять часткові зміни конкретних ролей і прав.
 * Поверни нову матрицю;
 * не змінюй вкладені об'єкти defaults.
 * У результаті кожна роль повинна мати всі три boolean-поля.
 * Значення false важливе, не використовуй truthy-перевірку.
 *
 * 4. Приклад результату
 * overrides={operator:{reply:false}}
 * → оператор втратив reply, всі інші дозволи незмінні
 *
 * 5. Обов’язкові перевірки
 * Порожні overrides, false/true, лише одна роль, незмінність вкладених defaults,
 *   compile-time невідомі роль і дозвіл.
 */

type SupportRole29 = "admin" | "operator" | "reader";
type SupportAction29 = "view" | "reply" | "archive";

type SupportMatrix29 = Readonly<
  Record<SupportRole29, Readonly<Record<SupportAction29, boolean>>>
>;
type SupportOverrides29 = Partial<
  Record<SupportRole29, Partial<Record<SupportAction29, boolean>>>
>;

const SUPPORT_DEFAULTS_29: SupportMatrix29 = {
  admin: { view: true, reply: true, archive: true },
  operator: { view: true, reply: true, archive: false },
  reader: { view: true, reply: false, archive: false },
};

function applySupportOverrides29(
  defaults: SupportMatrix29,
  overrides: SupportOverrides29,
): SupportMatrix29 {
  return {
    admin: {
      ...defaults.admin,
      ...overrides.admin,
    },
    operator: {
      ...defaults.operator,
      ...overrides.operator,
    },
    reader: {
      ...defaults.reader,
      ...overrides.reader,
    },
  };
}

function makeDefaults29(): SupportMatrix29 {
  return {
    admin: { view: true, reply: true, archive: true },
    operator: { view: true, reply: true, archive: false },
    reader: { view: true, reply: false, archive: false },
  };
}

// Empty overrides: same values, new matrix
{
  const result = applySupportOverrides29(SUPPORT_DEFAULTS_29, {});
  assert.deepEqual(result, makeDefaults29());
  assert.notEqual(result, SUPPORT_DEFAULTS_29);
}

// Only one role, false (example from the task)
{
  const result = applySupportOverrides29(SUPPORT_DEFAULTS_29, {
    operator: { reply: false },
  });
  assert.deepEqual(result, {
    ...makeDefaults29(),
    operator: { view: true, reply: false, archive: false },
  });
}

// true and false together
{
  const result = applySupportOverrides29(SUPPORT_DEFAULTS_29, {
    reader: { reply: true, archive: true },
    admin: { archive: false },
  });
  assert.deepEqual(result.reader, { view: true, reply: true, archive: true });
  assert.deepEqual(result.admin, { view: true, reply: true, archive: false });
}

// Nested defaults are not mutated
{
  const defaults = makeDefaults29();
  const operatorBefore = defaults.operator;
  const result = applySupportOverrides29(defaults, {
    operator: { reply: false, archive: true },
  });

  assert.deepEqual(defaults, makeDefaults29());
  assert.equal(defaults.operator, operatorBefore);
  assert.notEqual(result.operator, defaults.operator);
}

// Compile-time: unknown role and permission
const unknownRole29: SupportOverrides29 = {
  // @ts-expect-error - 'owner' is not a SupportRole29
  owner: { view: true },
};
const unknownPermission29: SupportOverrides29 = {
  // @ts-expect-error - 'delete' is not a SupportAction29
  operator: { delete: true },
};
void unknownRole29;
void unknownPermission29;

// #endregion

// #region 30. LifecycleEventNames — key remapping та імена handler
/*
 * Template Literals, Key Remapping
 *
 * 1. Початкові типи / дані
 * type LifecyclePayload30 = {
 *   started: { runId: string };
 *   stopped: { runId: string; code: number };
 *   failed: { runId: string; error: string };
 * };
 *
 * 2. Що оголосити й реалізувати
 * type LifecycleHandlers30<T> = {
 *   [K in keyof T as K extends string
 *     ? `on${Capitalize<K>}` : never]: (
 *     value: T[K]
 *   ) => void;
 * };
 * type RunHandlers30 = LifecycleHandlers30<LifecyclePayload30>;
 * function buildRunHandlers30(log: string[]): RunHandlers30;
 *
 * 3. Правила роботи
 * buildRunHandlers30 створює onStarted, onStopped, onFailed.
 * Кожен додає логи: started:<runId>, stopped:<runId>:<code>, failed:<runId>:<error>.
 * Поля payload мають бути строго типізовані.
 * Саму назву handler отримуємо через key remapping, runtime-функція може бути явно прописана.
 *
 * 4. Приклад результату
 * handlers.onStopped({runId:'r1',code:0})
 * → log=['stopped:r1:0']
 *
 * 5. Обов’язкові перевірки
 * Усі три handler, compile-time некоректні payload, неправильне ім'я onFinished, повнота ключів.
 */
type LifecyclePayload30 = {
  started: { runId: string };
  stopped: { runId: string; code: number };
  failed: { runId: string; error: string };
};

type LifecycleHandlers30<T> = {
  [K in keyof T as K extends string ? `on${Capitalize<K>}` : never]: (
    value: T[K],
  ) => void;
};

type RunHandlers30 = LifecycleHandlers30<LifecyclePayload30>;

function buildRunHandlers30(log: string[]): RunHandlers30 {
  return {
    onStarted: (value) => log.push(`started:${value.runId}`),
    onStopped: (value) => log.push(`stopped:${value.runId}:${value.code}`),
    onFailed: (value) => log.push(`failed:${value.runId}:${value.error}`),
  };
}

// All three handlers
{
  const log: string[] = [];
  const handlers = buildRunHandlers30(log);

  handlers.onStopped({ runId: "r1", code: 0 });
  assert.deepEqual(log, ["stopped:r1:0"]);

  handlers.onStarted({ runId: "r2" });
  handlers.onFailed({ runId: "r2", error: "OOM" });
  assert.deepEqual(log, ["stopped:r1:0", "started:r2", "failed:r2:OOM"]);
}

// Key completeness: exactly onStarted, onStopped, onFailed
{
  const handlers = buildRunHandlers30([]);
  assert.deepEqual(Object.keys(handlers).sort(), [
    "onFailed",
    "onStarted",
    "onStopped",
  ]);
}
// @ts-expect-error - onFailed is missing
const missingHandler30: RunHandlers30 = {
  onStarted: () => {},
  onStopped: () => {},
};
void missingHandler30;

// Compile-time: incorrect payloads, wrong name onFinished (never called)
const wrongHandlers30 = (handlers: RunHandlers30) => {
  // @ts-expect-error - code must be a number
  handlers.onStopped({ runId: "r1", code: "0" });
  // @ts-expect-error - onFailed requires error
  handlers.onFailed({ runId: "r1" });
  // @ts-expect-error - code is not part of the started payload
  handlers.onStarted({ runId: "r1", code: 0 });
  // @ts-expect-error - there is no 'finished' event, so no onFinished
  handlers.onFinished({ runId: "r1" });
};
void wrongHandlers30;

// #endregion
