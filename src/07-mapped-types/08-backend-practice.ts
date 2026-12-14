import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 8 — Backend-практика

// #region 36. UserDirectory — CRUD з публічним DTO
/*
 * Pick, Omit, Partial, Map
 *
 * 1. Початкові типи / дані
 * type DirectoryUser36 = {
 *   id: string;
 *   email: string;
 *   displayName: string;
 *   role: 'admin' | 'member';
 *   passwordHash: string;
 *   active: boolean;
 *   createdAt: Date;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type CreateDirectoryUser36 = Pick<DirectoryUser36, 'email' | 'displayName' | 'role'>;
 * type UpdateDirectoryUser36 = Partial<Pick<DirectoryUser36,'displayName' | 'role' | 'active'>>;
 * type PublicDirectoryUser36 = Omit<DirectoryUser36,'passwordHash'>;
 * class UserDirectory36 {
 *   create(dto:CreateDirectoryUser36):Promise<PublicDirectoryUser36>;
 *   update(id:string,patch:UpdateDirectoryUser36):Promise<PublicDirectoryUser36|null>;
 *   find(id:string):Promise<PublicDirectoryUser36|null>;
 *   listActive():Promise<PublicDirectoryUser36[]>;
 * }
 *
 * 3. Правила роботи
 * Зберігай користувачів у Map.
 * ID 'usr-1', 'usr-2', ...;
 * passwordHash встановлюй 'demo-hash' (лише для вправи), active=true, createdAt=new Date().
 * Update змінює тільки три дозволені поля;
 * поля з undefined пропускай.
 * Невідомий id повертає null.
 * Усі публічні методи повертають нові DTO без passwordHash.
 * Не змінюй id/createdAt навіть через сторонні поля runtime patch.
 *
 * 4. Приклад результату
 * create({email:'a@b.com',displayName:'Anna',role:'member'})
 * → {id:'usr-1',email:'a@b.com',displayName:'Anna',role:'member',active:true,createdAt:Date}
 * без passwordHash
 *
 * 5. Обов’язкові перевірки
 * Створення 2 користувачів, унікальні ID, find/update/missing, active filter, active=false,
 *   runtime зайвий id, JSON без hash, TypeScript-заборона полів у DTO.
 */

type DirectoryUser36 = {
  id: string;
  email: string;
  displayName: string;
  role: "admin" | "member";
  passwordHash: string;
  active: boolean;
  createdAt: Date;
};

type CreateDirectoryUser36 = Pick<
  DirectoryUser36,
  "email" | "displayName" | "role"
>;

type UpdateDirectoryUser36 = Partial<
  Pick<DirectoryUser36, "displayName" | "role" | "active">
>;
type PublicDirectoryUser36 = Omit<DirectoryUser36, "passwordHash">;

class UserDirectory36 {
  private users = new Map<string, DirectoryUser36>();
  private nextId = 1;

  private toPublicUser(user: DirectoryUser36): PublicDirectoryUser36 {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      active: user.active,
      createdAt: user.createdAt,
    };
  }

  async create(dto: CreateDirectoryUser36): Promise<PublicDirectoryUser36> {
    // Explicit fields: extra runtime keys from dto never reach the storage
    const user: DirectoryUser36 = {
      id: `usr-${this.nextId}`,
      email: dto.email,
      displayName: dto.displayName,
      role: dto.role,
      passwordHash: "demo-hash",
      active: true,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);

    this.nextId++;

    return this.toPublicUser(user);
  }

  async update(
    id: string,
    patch: UpdateDirectoryUser36,
  ): Promise<PublicDirectoryUser36 | null> {
    const user = this.users.get(id);

    if (!user) return null;

    const updatedUser = {
      ...user,
      displayName: patch.displayName ?? user.displayName,
      role: patch.role ?? user.role,
      active: patch.active ?? user.active,
    };

    this.users.set(id, updatedUser);

    return this.toPublicUser(updatedUser);
  }

  async find(id: string): Promise<PublicDirectoryUser36 | null> {
    const user = this.users.get(id);

    if (!user) return null;

    return this.toPublicUser(user);
  }

  async listActive(): Promise<PublicDirectoryUser36[]> {
    const users = Array.from(this.users.values());

    const activeUsers = users.filter((user) => {
      return user.active;
    });

    return activeUsers.map((user) => this.toPublicUser(user));
  }
}

// Create 2 users: unique IDs, no hash in JSON
{
  const directory = new UserDirectory36();
  const anna = await directory.create({
    email: "a@b.com",
    displayName: "Anna",
    role: "member",
  });
  const bob = await directory.create({
    email: "c@d.com",
    displayName: "Bob",
    role: "admin",
  });

  assert.equal(anna.id, "usr-1");
  assert.equal(bob.id, "usr-2");
  assert.equal(anna.active, true);
  assert.ok(anna.createdAt instanceof Date);
  assert.equal(Object.hasOwn(anna, "passwordHash"), false);
  assert.ok(!JSON.stringify([anna, bob]).includes("passwordHash"));
  assert.ok(!JSON.stringify([anna, bob]).includes("demo-hash"));
}

// find / update / missing id
{
  const directory = new UserDirectory36();
  await directory.create({ email: "a@b.com", displayName: "Anna", role: "member" });

  assert.equal((await directory.find("usr-1"))?.displayName, "Anna");
  assert.equal(await directory.find("usr-404"), null);

  const updated = await directory.update("usr-1", {
    displayName: "Anna K.",
    role: undefined, // undefined is skipped
  });
  assert.equal(updated?.displayName, "Anna K.");
  assert.equal(updated?.role, "member");
  assert.equal((await directory.find("usr-1"))?.displayName, "Anna K.");
  assert.equal(await directory.update("usr-404", { active: false }), null);
}

// active=false and the active filter
{
  const directory = new UserDirectory36();
  await directory.create({ email: "a@b.com", displayName: "Anna", role: "member" });
  await directory.create({ email: "c@d.com", displayName: "Bob", role: "admin" });

  const deactivated = await directory.update("usr-2", { active: false });
  assert.equal(deactivated?.active, false);

  const active = await directory.listActive();
  assert.deepEqual(
    active.map((user) => user.id),
    ["usr-1"],
  );
}

// A runtime extra id/createdAt in patch changes nothing
{
  const directory = new UserDirectory36();
  const created = await directory.create({
    email: "a@b.com",
    displayName: "Anna",
    role: "member",
  });
  const patchWithExtras = { displayName: "X", id: "hacked", createdAt: new Date(0) };
  const updated = await directory.update("usr-1", patchWithExtras);

  assert.equal(updated?.id, "usr-1");
  assert.equal(updated?.createdAt.getTime(), created.createdAt.getTime());
  assert.equal(await directory.find("hacked"), null);
}

// Compile-time: fields that are not allowed in the DTOs
const createWithId36: CreateDirectoryUser36 = {
  email: "a@b.com",
  displayName: "Anna",
  role: "member",
  // @ts-expect-error - id is generated, not part of CreateDirectoryUser36
  id: "usr-9",
};
// @ts-expect-error - email cannot be updated
const updateEmail36: UpdateDirectoryUser36 = { email: "x@y.com" };
// @ts-expect-error - passwordHash is omitted from the public DTO
const publicHash36 = (user: PublicDirectoryUser36) => user.passwordHash;
void createWithId36;
void updateEmail36;
void publicHash36;

// #endregion

// #region 37. JobScheduler — типізовані джоби та стани
/*
 * Record, Template Literal Types
 *
 * 1. Початкові типи / дані
 * type JobKind37 = 'report' | 'sync';
 * type JobState37 = 'queued' | 'running' | 'done' | 'failed';
 * type JobEvent37 = `${JobKind37}.${JobState37}`;
 * type SchedulerJob37 = {
 *   id:string;
 *   kind:JobKind37;
 *   state:JobState37;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type JobTransitions37 = Record<JobState37, readonly JobState37[]>;
 * const JOB_TRANSITIONS_37: JobTransitions37 = ...;
 * class JobScheduler37 {
 *   add(kind:JobKind37):SchedulerJob37;
 *   transition(id:string,next:JobState37):SchedulerJob37|null;
 *   get(id:string):SchedulerJob37|null;
 *   getEventName(job:SchedulerJob37):JobEvent37;
 * }
 *
 * 3. Правила роботи
 * ID 'job-1', 'job-2', ...;
 * початковий стан queued.
 * Дозволені переходи: queued→running;
 * running→done/failed;
 * done/failed термінальні.
 * Самоперехід заборонений.
 * transition кидає Error для забороненого переходу, повертає null для невідомого ID.
 * Не змінюй раніше повернуті об'єкти (повертай копії).
 * getEventName повертає '<kind>.<state>' і повинен бути коректно типізований.
 *
 * 4. Приклад результату
 * add('report') → {id:'job-1',kind:'report',state:'queued'}
 * transition('job-1','running') → state:'running'
 * getEventName(job) → 'report.running'
 *
 * 5. Обов’язкові перевірки
 * Два види робіт, 2–3 переходи, terminal states, заборона queued→done,
 *   незмінність старого об'єкта, невідомий ID, compile-time невалідний event.
 */

type JobKind37 = "report" | "sync";
type JobState37 = "queued" | "running" | "done" | "failed";
type JobEvent37 = `${JobKind37}.${JobState37}`;
type SchedulerJob37 = {
  id: string;
  kind: JobKind37;
  state: JobState37;
};

type JobTransitions37 = Record<JobState37, readonly JobState37[]>;

// Allowed next states; done/failed are terminal (empty list), no self-transitions
const JOB_TRANSITIONS_37: JobTransitions37 = {
  queued: ["running"],
  running: ["done", "failed"],
  done: [],
  failed: [],
};

class JobScheduler37 {
  private jobStorage = new Map<string, SchedulerJob37>();
  private nextId = 1;

  add(kind: JobKind37): SchedulerJob37 {
    const id = `job-${this.nextId}`;
    const job: SchedulerJob37 = {
      id,
      kind,
      state: "queued",
    };

    this.jobStorage.set(id, job);

    this.nextId++;

    // A copy: changing the returned object must not touch the storage
    return { ...job };
  }

  transition(id: string, next: JobState37): SchedulerJob37 | null {
    const job = this.jobStorage.get(id);

    if (!job) return null;

    const canTransition = JOB_TRANSITIONS_37[job.state].includes(next);
    if (!canTransition) {
      throw new Error("Cannot transition");
    }

    const updatedJob: SchedulerJob37 = {
      ...job,
      state: next,
    };

    this.jobStorage.set(job.id, updatedJob);

    return { ...updatedJob };
  }

  get(id: string): SchedulerJob37 | null {
    const job = this.jobStorage.get(id);
    return job ? { ...job } : null;
  }

  getEventName(job: SchedulerJob37): JobEvent37 {
    return `${job.kind}.${job.state}`;
  }
}

// Two job kinds, transitions, event names, old object unchanged
{
  const scheduler = new JobScheduler37();
  const report = scheduler.add("report");
  const sync = scheduler.add("sync");

  assert.deepEqual(report, { id: "job-1", kind: "report", state: "queued" });
  assert.deepEqual(sync, { id: "job-2", kind: "sync", state: "queued" });

  const running = scheduler.transition("job-1", "running");
  assert.equal(running?.state, "running");
  assert.equal(scheduler.getEventName(running!), "report.running");
  assert.equal(report.state, "queued"); // the old object is unchanged

  const done = scheduler.transition("job-1", "done");
  assert.equal(scheduler.getEventName(done!), "report.done");

  scheduler.transition("job-2", "running");
  const failed = scheduler.transition("job-2", "failed");
  assert.equal(scheduler.getEventName(failed!), "sync.failed");
}

// Forbidden transitions: queued→done, self-transition, terminal states
{
  const scheduler = new JobScheduler37();
  scheduler.add("report");

  assert.throws(() => scheduler.transition("job-1", "done"), Error);
  assert.throws(() => scheduler.transition("job-1", "queued"), Error);
  assert.equal(scheduler.get("job-1")?.state, "queued"); // nothing saved

  scheduler.transition("job-1", "running");
  scheduler.transition("job-1", "done");
  for (const next of ["queued", "running", "failed"] as const) {
    assert.throws(() => scheduler.transition("job-1", next), Error, next);
  }
}

// Unknown id
{
  const scheduler = new JobScheduler37();
  assert.equal(scheduler.transition("job-404", "running"), null);
  assert.equal(scheduler.get("job-404"), null);
}

// Compile-time: invalid event names
// @ts-expect-error - 'paused' is not a JobState37
const pausedEvent37: JobEvent37 = "report.paused";
// @ts-expect-error - 'email' is not a JobKind37
const emailEvent37: JobEvent37 = "email.done";
void pausedEvent37;
void emailEvent37;

// #endregion

// #region 38. MetricsService — типізовані вимірювання
/*
 * Mapped Types, Key Remapping, Partial
 *
 * 1. Початкові типи / дані
 * type RawMetrics38 = {
 *   petrol: number;
 *   diesel: number;
 *   gas: number;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type MetricChanges38<T> = {
 *   [K in keyof T]: {before:T[K];after:T[K];changed:boolean};
 * };
 * type MetricChangeHandlers38<T> = {
 *   [K in keyof T as K extends string
 *     ? `on${Capitalize<K>}Change` : never]: (value:T[K])=>void;
 * };
 * type MetricHandlers38 = MetricChangeHandlers38<RawMetrics38>;
 * function compareMetrics38(
 *   before:RawMetrics38,after:RawMetrics38
 * ):MetricChanges38<RawMetrics38>;
 * function notifyMetricChanges38(
 *   comparison:MetricChanges38<RawMetrics38>,
 *   handlers:MetricHandlers38
 * ):void;
 *
 * 3. Правила роботи
 * compareMetrics38 формує before/after/changed для всіх трьох значень, використовуючи Object.is.
 * notifyMetricChanges38 викликає onPetrolChange/onDieselChange/onGasChange
 *   ТІЛЬКИ для полів із changed=true;
 * передає нове значення.
 * Порядок: petrol, diesel, gas.
 * Вхідні об'єкти не змінюй.
 *
 * 4. Приклад результату
 * before={petrol:10,diesel:20,gas:5}
 * after ={petrol:12,diesel:20,gas:6}
 * → спрацьовують onPetrolChange(12), onGasChange(6)
 *
 * 5. Обов’язкові перевірки
 * Без змін, 1/2/3 зміни, порядок обробників, правильні типи параметрів, незмінність before/after.
 */

type RawMetrics38 = {
  petrol: number;
  diesel: number;
  gas: number;
};

type MetricChanges38<T> = {
  [K in keyof T]: {
    before: T[K];
    after: T[K];
    changed: boolean;
  };
};

type MetricChangeHandlers38<T> = {
  [K in keyof T as K extends string ? `on${Capitalize<K>}Change` : never]: (
    value: T[K],
  ) => void;
};
type MetricHandlers38 = MetricChangeHandlers38<RawMetrics38>;

function compareMetrics38(
  before: RawMetrics38,
  after: RawMetrics38,
): MetricChanges38<RawMetrics38> {
  return {
    petrol: {
      before: before.petrol,
      after: after.petrol,
      changed: !Object.is(after.petrol, before.petrol),
    },
    diesel: {
      before: before.diesel,
      after: after.diesel,
      changed: !Object.is(after.diesel, before.diesel),
    },
    gas: {
      before: before.gas,
      after: after.gas,
      changed: !Object.is(after.gas, before.gas),
    },
  };
}

function notifyMetricChanges38(
  comparison: MetricChanges38<RawMetrics38>,
  handlers: MetricHandlers38,
): void {
  if (comparison.petrol.changed) {
    handlers.onPetrolChange(comparison.petrol.after);
  }
  if (comparison.diesel.changed) {
    handlers.onDieselChange(comparison.diesel.after);
  }
  if (comparison.gas.changed) {
    handlers.onGasChange(comparison.gas.after);
  }
}

// Runs notifyMetricChanges38 and returns which handlers fired, in order
function collectNotifications38(
  before: RawMetrics38,
  after: RawMetrics38,
): string[] {
  const calls: string[] = [];
  notifyMetricChanges38(compareMetrics38(before, after), {
    onPetrolChange: (value) => calls.push(`petrol:${value}`),
    onDieselChange: (value) => calls.push(`diesel:${value}`),
    onGasChange: (value) => calls.push(`gas:${value}`),
  });
  return calls;
}

// No changes
{
  const metrics: RawMetrics38 = { petrol: 10, diesel: 20, gas: 5 };
  const comparison = compareMetrics38(metrics, { ...metrics });
  assert.equal(comparison.petrol.changed, false);
  assert.equal(comparison.diesel.changed, false);
  assert.equal(comparison.gas.changed, false);
  assert.deepEqual(collectNotifications38(metrics, { ...metrics }), []);
}

// 1, 2 and 3 changes, handlers always in the order petrol, diesel, gas
{
  const before: RawMetrics38 = { petrol: 10, diesel: 20, gas: 5 };

  assert.deepEqual(collectNotifications38(before, { ...before, diesel: 21 }), [
    "diesel:21",
  ]);
  // Example from the task
  assert.deepEqual(
    collectNotifications38(before, { petrol: 12, diesel: 20, gas: 6 }),
    ["petrol:12", "gas:6"],
  );
  assert.deepEqual(
    collectNotifications38(before, { gas: 0, diesel: 0, petrol: 0 }),
    ["petrol:0", "diesel:0", "gas:0"],
  );
}

// before/after are not mutated, comparison keeps both values
{
  const before: RawMetrics38 = { petrol: 10, diesel: 20, gas: 5 };
  const after: RawMetrics38 = { petrol: 12, diesel: 20, gas: 6 };
  const comparison = compareMetrics38(before, after);

  assert.deepEqual(comparison.petrol, { before: 10, after: 12, changed: true });
  assert.deepEqual(before, { petrol: 10, diesel: 20, gas: 5 });
  assert.deepEqual(after, { petrol: 12, diesel: 20, gas: 6 });
}

// Compile-time: handler parameter types come from RawMetrics38
const wrongHandlers38: MetricHandlers38 = {
  // @ts-expect-error - the petrol value is a number, not a string
  onPetrolChange: (value: string) => void value,
  onDieselChange: () => {},
  onGasChange: () => {},
};
void wrongHandlers38;

// #endregion

// #region 39. ApiResponseFactory — обробка та валідація JSON
/*
 * Conditional Types, Omit, Promise
 *
 * 1. Початкові типи / дані
 * type ImportPerson39 = {
 *   id: string;
 *   email: string;
 *   passwordHash: string;
 * };
 * type PublicPerson39 = Omit<ImportPerson39,'passwordHash'>;
 *
 * 2. Що оголосити й реалізувати
 * type ParseResult39<T> =
 *   | {ok:true;value:T}
 *   | {ok:false;error:'INVALID_JSON'|'INVALID_SHAPE'};
 * function isImportPerson39(value:unknown):value is ImportPerson39;
 * async function parsePerson39(
 *   raw:string
 * ):Promise<ParseResult39<PublicPerson39>>;
 *
 * 3. Правила роботи
 * JSON.parse опрацьовуй через unknown і try/catch.
 * Якщо синтаксис неправильний — INVALID_JSON.
 * Якщо parsed не є plain object, id/email/passwordHash не є непорожніми рядками — INVALID_SHAPE
 *   (об’єкт має бути не null і не масивом; суворо перевіряти prototype не потрібно).
 * При успіху поверни лише {id,email}, не передавай passwordHash.
 * Помилки перевірки не повинні призводити до throw у parsePerson39.
 *
 * 4. Приклад результату
 * '{"id":"1","email":"a@b.com","passwordHash":"secret"}'
 * → {ok:true,value:{id:'1',email:'a@b.com'}}
 * '{broken' → {ok:false,error:'INVALID_JSON'}
 *
 * 5. Обов’язкові перевірки
 * Успіх, битий JSON, null, [], пропущене поле, неправильний тип, пробіли, зайві поля,
 *   секрет відсутній у результаті та JSON, type narrowing за ok.
 */

type ImportPerson39 = {
  id: string;
  email: string;
  passwordHash: string;
};

type PublicPerson39 = Omit<ImportPerson39, "passwordHash">;

type ParseResult39<T> =
  | { ok: true; value: T }
  | { ok: false; error: "INVALID_JSON" | "INVALID_SHAPE" };

function isObject39(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

// A non-empty string: "" and whitespace-only strings are rejected
function isNonEmptyString39(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isImportPerson39(value: unknown): value is ImportPerson39 {
  return (
    isObject39(value) &&
    isNonEmptyString39(value.id) &&
    isNonEmptyString39(value.email) &&
    isNonEmptyString39(value.passwordHash)
  );
}

async function parsePerson39(
  raw: string,
): Promise<ParseResult39<PublicPerson39>> {
  try {
    const parsedRaw: unknown = JSON.parse(raw);

    if (!isImportPerson39(parsedRaw)) {
      return {
        ok: false,
        error: "INVALID_SHAPE",
      };
    }

    return {
      ok: true,
      value: {
        id: parsedRaw.id,
        email: parsedRaw.email,
      },
    };
  } catch {
    return {
      ok: false,
      error: "INVALID_JSON",
    };
  }
}

// Success with extra fields: only {id, email}, no secret in the result or JSON
{
  const result = await parsePerson39(
    '{"id":"1","email":"a@b.com","passwordHash":"secret","isAdmin":true}',
  );
  assert.deepEqual(result, { ok: true, value: { id: "1", email: "a@b.com" } });
  assert.ok(!JSON.stringify(result).includes("secret"));
  assert.ok(!JSON.stringify(result).includes("passwordHash"));
}

// Broken JSON
assert.deepEqual(await parsePerson39("{broken"), {
  ok: false,
  error: "INVALID_JSON",
});

// Invalid shapes: null, [], missing field, wrong type, whitespace
for (const raw of [
  "null",
  "[]",
  '{"id":"1","email":"a@b.com"}',
  '{"id":1,"email":"a@b.com","passwordHash":"x"}',
  '{"id":"   ","email":"a@b.com","passwordHash":"x"}',
]) {
  assert.deepEqual(
    await parsePerson39(raw),
    { ok: false, error: "INVALID_SHAPE" },
    raw,
  );
}

// Type narrowing by ok
{
  const result = await parsePerson39(
    '{"id":"1","email":"a@b.com","passwordHash":"x"}',
  );
  if (result.ok) {
    const email: string = result.value.email; // value exists only when ok: true
    assert.equal(email, "a@b.com");

    // @ts-expect-error - passwordHash is not part of PublicPerson39
    const hash39 = () => result.value.passwordHash;
    void hash39;
  } else {
    // @ts-expect-error - value does not exist in the failure branch
    const value39 = () => result.value;
    void value39;
    assert.fail("a valid person should be parsed");
  }
}

// #endregion

// #region 40. OrderWorkflow — підсумковий backend-мініпроєкт
/*
 * Pick, Omit, Partial, Record, Conditional/Template Types
 *
 * 1. Початкові типи / дані
 * type WorkflowStatus40 =
 *   'draft' | 'confirmed' | 'fulfilled' | 'cancelled';
 * type WorkflowOrder40 = {
 *   id:string;
 *   customerId:string;
 *   itemsCount:number;
 *   status:WorkflowStatus40;
 *   internalNote:string;
 *   createdAt:Date;
 *   updatedAt:Date;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type CreateWorkflowOrder40 = Pick<WorkflowOrder40,'customerId'|'itemsCount'>;
 * type UpdateWorkflowOrder40 = Partial<Pick<WorkflowOrder40,'itemsCount'|'status'>>;
 * type PublicWorkflowOrder40 = Omit<WorkflowOrder40,'internalNote'>;
 * type WorkflowTransitions40 = Record<WorkflowStatus40, readonly WorkflowStatus40[]>;
 * type WorkflowEvent40 = `order.${WorkflowStatus40}`;
 * class OrderWorkflow40 {
 *   create(dto:CreateWorkflowOrder40):Promise<PublicWorkflowOrder40>;
 *   update(id:string,patch:UpdateWorkflowOrder40):Promise<PublicWorkflowOrder40|null>;
 *   find(id:string):Promise<PublicWorkflowOrder40|null>;
 *   listByStatus(status:WorkflowStatus40):Promise<PublicWorkflowOrder40[]>;
 *   getEventName(id:string):Promise<WorkflowEvent40|null>;
 * }
 *
 * 3. Правила роботи
 * Зберігай записи в Map;
 * ID 'ord-1' тощо.
 * create: status='draft', internalNote='', поточні createdAt/updatedAt,
 *   itemsCount — додатне ціле число (>0), інакше Error.
 * Статуси: draft→confirmed/cancelled, confirmed→fulfilled/cancelled,
 *   fulfilled/cancelled термінальні.
 * Повторний той самий статус — no-op.
 * itemsCount можна змінювати тільки в draft, позитивне ціле.
 * Коли patch одночасно змінює count і status, правила count перевіряй за ПОЧАТКОВИМ статусом,
 *   а потім перевіряй перехід;
 * якщо будь-яка перевірка не пройшла, не зберігай жодних змін.
 * При реальній зміні оновлюй updatedAt;
 * при no-op залишай дату.
 * Пропущені й undefined-поля не змінюй.
 * Сторонні runtime-ключі id/internalNote/createdAt ігноруй.
 * Кожен публічний метод повертає DTO без internalNote.
 *
 * 4. Приклад результату
 * create({customerId:'c1',itemsCount:2}) → draft order 'ord-1'
 * update('ord-1',{itemsCount:3,status:'confirmed'}) → успіх
 * update('ord-1',{itemsCount:4}) → Error
 * getEventName('ord-1') → 'order.confirmed'
 *
 * 5. Обов’язкові перевірки
 * Створення 2 записів, ID, позитивна кількість, усі переходи, заборонені/термінальні стани,
 *   комбінований patch і rollback при Error, no-op, immutable DTO, updatedAt, listByStatus,
 *   missing ID, runtime-захист від зайвих полів, відсутність секрету в JSON,
 *   compile-time помилки DTO.
 */

type WorkflowStatus40 = "draft" | "confirmed" | "fulfilled" | "cancelled";

type WorkflowOrder40 = {
  id: string;
  customerId: string;
  itemsCount: number;
  status: WorkflowStatus40;
  internalNote: string;
  createdAt: Date;
  updatedAt: Date;
};

type CreateWorkflowOrder40 = Pick<WorkflowOrder40, "customerId" | "itemsCount">;
type UpdateWorkflowOrder40 = Partial<
  Pick<WorkflowOrder40, "itemsCount" | "status">
>;
type PublicWorkflowOrder40 = Omit<WorkflowOrder40, "internalNote">;
type WorkflowTransitions40 = Record<
  WorkflowStatus40,
  readonly WorkflowStatus40[]
>;
type WorkflowEvent40 = `order.${WorkflowStatus40}`;

// Allowed next statuses; fulfilled/cancelled are terminal (empty list)
const WORKFLOW_TRANSITIONS_40: WorkflowTransitions40 = {
  draft: ["confirmed", "cancelled"],
  confirmed: ["fulfilled", "cancelled"],
  fulfilled: [],
  cancelled: [],
};

class OrderWorkflow40 {
  private storage = new Map<string, WorkflowOrder40>();

  private nextId = 1;

  private toPublicWorkflowOrder(
    workflowOrder: WorkflowOrder40,
  ): PublicWorkflowOrder40 {
    return {
      id: workflowOrder.id,
      customerId: workflowOrder.customerId,
      itemsCount: workflowOrder.itemsCount,
      status: workflowOrder.status,
      // Date copies: mutating a DTO date must not change the stored order
      createdAt: new Date(workflowOrder.createdAt),
      updatedAt: new Date(workflowOrder.updatedAt),
    };
  }

  private canTransition(
    curr: WorkflowStatus40,
    next: WorkflowStatus40,
  ): boolean {
    return WORKFLOW_TRANSITIONS_40[curr].includes(next);
  }

  async create(dto: CreateWorkflowOrder40): Promise<PublicWorkflowOrder40> {
    // itemsCount is required: a missing value at runtime is invalid too
    if (!Number.isInteger(dto.itemsCount) || dto.itemsCount <= 0) {
      throw new Error("Incorrect itemsCount");
    }

    const id = `ord-${this.nextId}`;
    const now = new Date();

    const order: WorkflowOrder40 = {
      id,
      customerId: dto.customerId,
      itemsCount: dto.itemsCount,
      internalNote: "",
      status: "draft",
      createdAt: now,
      updatedAt: new Date(now),
    };

    this.storage.set(id, order);

    this.nextId++;

    return this.toPublicWorkflowOrder(order);
  }

  async update(
    id: string,
    patch: UpdateWorkflowOrder40,
  ): Promise<PublicWorkflowOrder40 | null> {
    const order = this.storage.get(id);

    if (!order) return null;

    const isChangedCount =
      patch.itemsCount !== undefined &&
      !Object.is(patch.itemsCount, order.itemsCount);

    const isChangedStatus =
      patch.status !== undefined &&
      !Object.is(patch.status, order.status);

    // All checks run before saving, so a failed check leaves the order untouched

    // 1. itemsCount rules, by the INITIAL status
    if (
      patch.itemsCount !== undefined &&
      (!Number.isInteger(patch.itemsCount) || patch.itemsCount <= 0)
    ) {
      throw new Error("Incorrect itemsCount");
    }

    if (isChangedCount && order.status !== "draft") {
      throw new Error("itemsCount can be changed only in draft");
    }

    // 2. Transition; the same status is a no-op, not a self-transition
    if (
      isChangedStatus &&
      patch.status !== undefined &&
      !this.canTransition(order.status, patch.status)
    ) {
      throw new Error(`Cannot transition ${order.status} -> ${patch.status}`);
    }

    if (isChangedCount || isChangedStatus) {
      const updatedOrder = {
        ...order,
        itemsCount: patch.itemsCount ?? order.itemsCount,
        status: patch.status ?? order.status,
        updatedAt: new Date(),
      };

      this.storage.set(id, updatedOrder);

      return this.toPublicWorkflowOrder(updatedOrder);
    }

    return this.toPublicWorkflowOrder(order);
  }

  async find(id: string): Promise<PublicWorkflowOrder40 | null> {
    const order = this.storage.get(id);

    if (!order) return null;

    return this.toPublicWorkflowOrder(order);
  }

  async listByStatus(
    status: WorkflowStatus40,
  ): Promise<PublicWorkflowOrder40[]> {
    const orders = Array.from(this.storage.values());
    const filteredOrders = orders.filter((order) => {
      return order.status === status;
    });

    return filteredOrders.map((filteredOrder) => {
      return this.toPublicWorkflowOrder(filteredOrder);
    });
  }

  async getEventName(id: string): Promise<WorkflowEvent40 | null> {
    const order = this.storage.get(id);

    if (!order) return null;

    return `order.${order.status}`;
  }
}

const tick40 = () => new Promise((resolve) => setTimeout(resolve, 5));

// Create 2 records: IDs, draft, no secret in JSON
{
  const workflow = new OrderWorkflow40();
  const first = await workflow.create({ customerId: "c1", itemsCount: 2 });
  const second = await workflow.create({ customerId: "c2", itemsCount: 1 });

  assert.equal(first.id, "ord-1");
  assert.equal(second.id, "ord-2");
  assert.equal(first.status, "draft");
  assert.equal(first.createdAt.getTime(), first.updatedAt.getTime());
  assert.equal(Object.hasOwn(first, "internalNote"), false);
  assert.ok(!JSON.stringify([first, second]).includes("internalNote"));
}

// itemsCount must be a positive integer
{
  const workflow = new OrderWorkflow40();
  for (const itemsCount of [0, -1, 1.5]) {
    await assert.rejects(
      workflow.create({ customerId: "c1", itemsCount }),
      Error,
      String(itemsCount),
    );
  }
  assert.equal((await workflow.listByStatus("draft")).length, 0);
}

// Example from the task: combined patch, then count change outside draft
{
  const workflow = new OrderWorkflow40();
  const created = await workflow.create({ customerId: "c1", itemsCount: 2 });
  await tick40();

  const confirmed = await workflow.update("ord-1", {
    itemsCount: 3,
    status: "confirmed",
  });
  assert.equal(confirmed?.itemsCount, 3);
  assert.equal(confirmed?.status, "confirmed");
  assert.ok(confirmed!.updatedAt.getTime() > created.updatedAt.getTime());

  await assert.rejects(workflow.update("ord-1", { itemsCount: 4 }), Error);
  assert.equal(await workflow.getEventName("ord-1"), "order.confirmed");
}

// Rollback: a failed check saves nothing
{
  const workflow = new OrderWorkflow40();
  await workflow.create({ customerId: "c1", itemsCount: 2 });

  // valid count, forbidden transition draft→fulfilled
  await assert.rejects(
    workflow.update("ord-1", { itemsCount: 5, status: "fulfilled" }),
    Error,
  );
  const unchanged = await workflow.find("ord-1");
  assert.equal(unchanged?.itemsCount, 2);
  assert.equal(unchanged?.status, "draft");
}

// Transitions and terminal states
{
  const workflow = new OrderWorkflow40();
  await workflow.create({ customerId: "c1", itemsCount: 1 });
  await workflow.create({ customerId: "c2", itemsCount: 1 });

  await workflow.update("ord-1", { status: "confirmed" });
  assert.equal((await workflow.update("ord-1", { status: "fulfilled" }))?.status, "fulfilled");
  assert.equal((await workflow.update("ord-2", { status: "cancelled" }))?.status, "cancelled");

  await assert.rejects(workflow.update("ord-1", { status: "cancelled" }), Error);
  await assert.rejects(workflow.update("ord-2", { status: "draft" }), Error);
}

// No-op: same values keep updatedAt
{
  const workflow = new OrderWorkflow40();
  const created = await workflow.create({ customerId: "c1", itemsCount: 2 });
  await tick40();

  const same = await workflow.update("ord-1", { status: "draft", itemsCount: 2 });
  assert.equal(same?.updatedAt.getTime(), created.updatedAt.getTime());

  const empty = await workflow.update("ord-1", { itemsCount: undefined });
  assert.equal(empty?.updatedAt.getTime(), created.updatedAt.getTime());
}

// listByStatus and missing id
{
  const workflow = new OrderWorkflow40();
  await workflow.create({ customerId: "c1", itemsCount: 1 });
  await workflow.create({ customerId: "c2", itemsCount: 1 });
  await workflow.update("ord-2", { status: "confirmed" });

  assert.deepEqual(
    (await workflow.listByStatus("draft")).map((order) => order.id),
    ["ord-1"],
  );
  assert.deepEqual(
    (await workflow.listByStatus("confirmed")).map((order) => order.id),
    ["ord-2"],
  );

  assert.equal(await workflow.find("ord-404"), null);
  assert.equal(await workflow.update("ord-404", { itemsCount: 1 }), null);
  assert.equal(await workflow.getEventName("ord-404"), null);
}

// Runtime extra keys id/internalNote/createdAt are ignored
{
  const workflow = new OrderWorkflow40();
  const created = await workflow.create({ customerId: "c1", itemsCount: 1 });
  const patchWithExtras = {
    itemsCount: 2,
    id: "hacked",
    internalNote: "leak",
    createdAt: new Date(0),
  };
  const updated = await workflow.update("ord-1", patchWithExtras);

  assert.equal(updated?.id, "ord-1");
  assert.equal(updated?.createdAt.getTime(), created.createdAt.getTime());
  assert.ok(!JSON.stringify(updated).includes("leak"));
}

// Compile-time: DTO errors
// @ts-expect-error - status is set by the workflow, not by create
const createWithStatus40: CreateWorkflowOrder40 = { customerId: "c1", itemsCount: 1, status: "confirmed" };
// @ts-expect-error - customerId cannot be updated
const updateCustomer40: UpdateWorkflowOrder40 = { customerId: "c2" };
// @ts-expect-error - 'shipped' is not a WorkflowStatus40
const updateStatus40: UpdateWorkflowOrder40 = { status: "shipped" };
// @ts-expect-error - internalNote is omitted from the public DTO
const publicNote40 = (order: PublicWorkflowOrder40) => order.internalNote;
void createWithStatus40;
void updateCustomer40;
void updateStatus40;
void publicNote40;

// #endregion
