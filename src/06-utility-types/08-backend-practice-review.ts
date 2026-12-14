import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 8 — Backend-практика

// #region 36. TicketService — DTO та часткові оновлення
/*
 * 1. Створи типи
 * type SupportTicket36 = {
 *   id: string;
 *   subject: string;
 *   description: string;
 *   internalNotes: string;
 *   priority: 'low' | 'high';
 *   status: 'open' | 'closed';
 *   createdAt: Date;
 * };
 *
 * 2. Реалізуй
 * type CreateTicketDto36 = Pick<...>;
 * type TicketPatchDto36 = Partial<Pick<...>>;
 * type PublicTicketDto36 = Omit<...>;
 *
 * class TicketService36 {
 *   create(input: CreateTicketDto36): Promise<PublicTicketDto36>;
 *   update(id: string, patch: TicketPatchDto36): Promise<PublicTicketDto36 | null>;
 *   find(id: string): Promise<PublicTicketDto36 | null>;
 *   getByStatus(status: SupportTicket36['status']): Promise<PublicTicketDto36[]>;
 * }
 *
 * 3. Правила виконання
 * Create DTO: subject, description, priority.
 * Patch DTO: description, priority, status.
 * Public DTO: всі поля, крім internalNotes.
 * Зберігай сутності в Map.
 * При створенні генеруй 'ticket-1', 'ticket-2'..., status='open', internalNotes='',
 *   createdAt=new Date().
 * update змінює лише дозволені поля й повертає null, якщо ID не знайдено.
 * У всіх публічних відповідях фізично не повинно бути internalNotes.
 *
 * 4. Приклад результату
 * create({subject:'Bug',description:'...',priority:'high'})
 * → {id:'ticket-1',subject:'Bug',description:'...',priority:'high',status:'open',createdAt:Date}
 * update('ticket-1',{status:'closed'}) → оновлена відповідь.
 *
 * 5. Що протестувати
 * Два записи, унікальні ID, пошук, update, missing ID, фільтри open/closed,
 *   відсутність internalNotes в JSON, runtime-поле id у patch не змінює ID.
 */

type SupportTicket36 = {
  id: string;
  subject: string;
  description: string;
  internalNotes: string;
  priority: "low" | "high";
  status: "open" | "closed";
  createdAt: Date;
};

type CreateTicketDto36 = Pick<
  SupportTicket36,
  "subject" | "description" | "priority"
>;

type TicketPatchDto36 = Partial<
  Pick<SupportTicket36, "description" | "priority" | "status">
>;

type PublicTicketDto36 = Omit<SupportTicket36, "internalNotes">;

class TicketService36 {
  private storage = new Map<string, SupportTicket36>();
  private nextId = 1;

  private toPublicTicket(ticket: SupportTicket36): PublicTicketDto36 {
    return {
      id: ticket.id,
      subject: ticket.subject,
      description: ticket.description,
      priority: ticket.priority,
      status: ticket.status,
      createdAt: ticket.createdAt,
    };
  }

  async create(ticket: CreateTicketDto36): Promise<PublicTicketDto36> {
    const id = `ticket-${this.nextId}`;
    this.nextId++;

    const ticketData: SupportTicket36 = {
      ...ticket,
      id,
      internalNotes: "",
      status: "open",
      createdAt: new Date(),
    };

    this.storage.set(id, ticketData);

    return this.toPublicTicket(ticketData);
  }
  async update(
    id: string,
    patch: TicketPatchDto36,
  ): Promise<PublicTicketDto36 | null> {
    const ticket = this.storage.get(id);

    if (!ticket) {
      return null;
    }

    const updatedTicket = {
      ...ticket,
      description: patch.description ?? ticket.description,
      priority: patch.priority ?? ticket.priority,
      status: patch.status ?? ticket.status,
    };

    this.storage.set(id, updatedTicket);

    return this.toPublicTicket(updatedTicket);
  }

  async find(id: string): Promise<PublicTicketDto36 | null> {
    const ticket = this.storage.get(id);

    return ticket ? this.toPublicTicket(ticket) : null;
  }

  async getByStatus(
    status: SupportTicket36["status"],
  ): Promise<PublicTicketDto36[]> {
    const tickets: SupportTicket36[] = Array.from(this.storage.values());

    const filteredTickets = tickets.filter(
      (ticket) => ticket.status === status,
    );

    return filteredTickets.map((ticket) => this.toPublicTicket(ticket));
  }
}

const ticketService36 = new TicketService36();

// create returns a Promise
const bugPromise36 = ticketService36.create({
  subject: "Bug",
  description: "App crashes on login",
  priority: "high",
});
assert.ok(bugPromise36 instanceof Promise);

// Two records with unique sequential IDs and defaults
const bug36 = await bugPromise36;
const question36 = await ticketService36.create({
  subject: "Question",
  description: "How to export data?",
  priority: "low",
});

const { createdAt: bugCreatedAt36, ...bugRest36 } = bug36;
assert.deepEqual(bugRest36, {
  id: "ticket-1",
  subject: "Bug",
  description: "App crashes on login",
  priority: "high",
  status: "open",
});
assert.ok(bugCreatedAt36 instanceof Date);

assert.equal(question36.id, "ticket-2");
assert.equal(question36.status, "open");
assert.notEqual(bug36.id, question36.id);

// create response has no internalNotes
assert.equal(Object.hasOwn(bug36, "internalNotes"), false);
assert.equal(JSON.stringify(bug36).includes("internalNotes"), false);

// find returns the public DTO, without internalNotes
const foundBug36 = await ticketService36.find("ticket-1");
assert.deepEqual(foundBug36, bug36);
assert.equal(JSON.stringify(foundBug36).includes("internalNotes"), false);

// Status filters before any update
assert.deepEqual(
  (await ticketService36.getByStatus("open")).map((ticket) => ticket.id),
  ["ticket-1", "ticket-2"],
);
assert.deepEqual(await ticketService36.getByStatus("closed"), []);

// update changes only the patched field and returns the updated public DTO
const closedBug36 = await ticketService36.update("ticket-1", {
  status: "closed",
});
assert.deepEqual(closedBug36, { ...bug36, status: "closed" });
assert.equal(JSON.stringify(closedBug36).includes("internalNotes"), false);
assert.equal((await ticketService36.find("ticket-1"))?.status, "closed");

// update with several fields
const updatedQuestion36 = await ticketService36.update("ticket-2", {
  description: "How to export data to CSV?",
  priority: "high",
});
assert.deepEqual(updatedQuestion36, {
  ...question36,
  description: "How to export data to CSV?",
  priority: "high",
});

// Missing ID
assert.equal(await ticketService36.find("ticket-404"), null);
assert.equal(
  await ticketService36.update("ticket-404", { status: "closed" }),
  null,
);

// Status filters after updates; missing-ID update created nothing
const openTickets36 = await ticketService36.getByStatus("open");
const closedTickets36 = await ticketService36.getByStatus("closed");
assert.deepEqual(
  openTickets36.map((ticket) => ticket.id),
  ["ticket-2"],
);
assert.deepEqual(
  closedTickets36.map((ticket) => ticket.id),
  ["ticket-1"],
);
assert.equal(
  JSON.stringify([...openTickets36, ...closedTickets36]).includes(
    "internalNotes",
  ),
  false,
);

// Runtime keys outside TicketPatchDto36 are ignored.
// A variable (not a fresh object literal) skips the excess property check,
// so this compiles, just like data coming from a request body.
const runtimePatch36 = {
  status: "open" as const,
  id: "hacked-id",
  subject: "Hacked",
  internalNotes: "leaked",
};
const reopenedBug36 = await ticketService36.update("ticket-1", runtimePatch36);
assert.equal(reopenedBug36?.id, "ticket-1");
assert.equal(reopenedBug36?.status, "open");
assert.equal(reopenedBug36?.subject, "Bug");
assert.equal(JSON.stringify(reopenedBug36).includes("leaked"), false);
assert.equal((await ticketService36.find("ticket-1"))?.id, "ticket-1");
assert.equal(await ticketService36.find("hacked-id"), null);

// Types: DTOs only allow their own fields
const patchWithId36: TicketPatchDto36 = {
  // @ts-expect-error - id is not part of TicketPatchDto36
  id: "ticket-99",
};
assert.ok(patchWithId36);

const patchWithNotes36: TicketPatchDto36 = {
  // @ts-expect-error - internalNotes is not part of TicketPatchDto36
  internalNotes: "secret",
};
assert.ok(patchWithNotes36);

const createWithStatus36: CreateTicketDto36 = {
  subject: "Bug",
  description: "...",
  priority: "low",
  // @ts-expect-error - status is set by the service, not by CreateTicketDto36
  status: "closed",
};
assert.ok(createWithStatus36);

// @ts-expect-error - priority is required in CreateTicketDto36
const createWithoutPriority36: CreateTicketDto36 = {
  subject: "Bug",
  description: "...",
};
assert.ok(createWithoutPriority36);

// @ts-expect-error - internalNotes is not part of PublicTicketDto36
assert.equal(bug36.internalNotes, undefined);

assert.deepEqual(
  // @ts-expect-error - "pending" is not a SupportTicket36 status
  await ticketService36.getByStatus("pending"),
  [],
);

// #endregion

// #region 37. Record + Required + Partial — конфігурації середовищ
/*
 * 1. Створи типи
 * type ServiceConfig37 = {
 *   retryCount?: number;
 *   cacheEnabled?: boolean;
 *   timeoutMs?: number;
 * };
 * type AppEnvironment37 = 'dev' | 'stage' | 'prod';
 *
 * 2. Реалізуй
 * type ResolvedServiceConfig37 = Required<ServiceConfig37>;
 * type EnvironmentConfig37 = Record<AppEnvironment37, ResolvedServiceConfig37>;
 * type ConfigOverride37 = Partial<Record<
 *   AppEnvironment37, Partial<ResolvedServiceConfig37>
 * >>;
 *
 * const DEFAULT_CONFIGS_37: EnvironmentConfig37 = ...;
 *
 * function resolveEnvironmentConfig37(
 *   env: AppEnvironment37,
 *   overrides: ConfigOverride37
 * ): ResolvedServiceConfig37;
 *
 * 3. Правила виконання
 * Defaults: dev={retryCount:0,cacheEnabled:false,timeoutMs:1000};
 * stage={retryCount:1,cacheEnabled:false,timeoutMs:2000};
 * prod={retryCount:2,cacheEnabled:true,timeoutMs:3000}.
 * Часткові overrides застосовуй тільки до вибраного env;
 * створюй копію;
 * зберігай 0/false;
 * не змінюй defaults.
 *
 * 4. Приклад результату
 * resolveEnvironmentConfig37('prod',{prod:{cacheEnabled:false,retryCount:0}})
 * → {retryCount:0,cacheEnabled:false,timeoutMs:3000}
 *
 * 5. Що протестувати
 * Три середовища, без overrides, 0/false, незалежність середовищ, незмінність defaults,
 *   пропущена конфігурація/невідомий ключ → TS помилка.
 */

type ServiceConfig37 = {
  retryCount?: number;
  cacheEnabled?: boolean;
  timeoutMs?: number;
};

type AppEnvironment37 = "dev" | "stage" | "prod";

type ResolvedServiceConfig37 = Required<ServiceConfig37>;
type EnvironmentConfig37 = Record<AppEnvironment37, ResolvedServiceConfig37>;
type ConfigOverride37 = Partial<
  Record<AppEnvironment37, Partial<ResolvedServiceConfig37>>
>;

const DEFAULT_CONFIGS_37: EnvironmentConfig37 = {
  dev: {
    retryCount: 0,
    cacheEnabled: false,
    timeoutMs: 1000,
  },
  stage: {
    retryCount: 1,
    cacheEnabled: false,
    timeoutMs: 2000,
  },
  prod: {
    retryCount: 2,
    cacheEnabled: true,
    timeoutMs: 3000,
  },
};

function resolveEnvironmentConfig37(
  env: AppEnvironment37,
  overrides: ConfigOverride37,
): ResolvedServiceConfig37 {
  return {
    retryCount:
      overrides[env]?.retryCount ?? DEFAULT_CONFIGS_37[env].retryCount,
    cacheEnabled:
      overrides[env]?.cacheEnabled ?? DEFAULT_CONFIGS_37[env].cacheEnabled,
    timeoutMs: overrides[env]?.timeoutMs ?? DEFAULT_CONFIGS_37[env].timeoutMs,
  };
}

const defaultsSnapshot37 = structuredClone(DEFAULT_CONFIGS_37);

// Three environments without overrides
assert.deepEqual(resolveEnvironmentConfig37("dev", {}), {
  retryCount: 0,
  cacheEnabled: false,
  timeoutMs: 1000,
});
assert.deepEqual(resolveEnvironmentConfig37("stage", {}), {
  retryCount: 1,
  cacheEnabled: false,
  timeoutMs: 2000,
});
assert.deepEqual(resolveEnvironmentConfig37("prod", {}), {
  retryCount: 2,
  cacheEnabled: true,
  timeoutMs: 3000,
});

// 0/false overrides are kept
assert.deepEqual(
  resolveEnvironmentConfig37("prod", {
    prod: { cacheEnabled: false, retryCount: 0 },
  }),
  { retryCount: 0, cacheEnabled: false, timeoutMs: 3000 },
);

// Overrides apply only to the selected environment
assert.deepEqual(
  resolveEnvironmentConfig37("stage", { prod: { timeoutMs: 9999 } }),
  { retryCount: 1, cacheEnabled: false, timeoutMs: 2000 },
);

// The result is a copy: mutating it and resolving with overrides leaves defaults intact
const resolvedDev37 = resolveEnvironmentConfig37("dev", {
  dev: { retryCount: 5 },
});
resolvedDev37.timeoutMs = 1;
assert.deepEqual(DEFAULT_CONFIGS_37, defaultsSnapshot37);

// Types: a missing environment config is rejected
// @ts-expect-error - property 'prod' is missing in EnvironmentConfig37
const missingEnvConfig37: EnvironmentConfig37 = {
  dev: { retryCount: 0, cacheEnabled: false, timeoutMs: 1000 },
  stage: { retryCount: 1, cacheEnabled: false, timeoutMs: 2000 },
};
assert.ok(missingEnvConfig37);

// Types: an unknown environment key is rejected
resolveEnvironmentConfig37("dev", {
  // @ts-expect-error - 'test' is not an AppEnvironment37
  test: { retryCount: 1 },
});

// Types: an unknown config key is rejected
resolveEnvironmentConfig37("dev", {
  // @ts-expect-error - 'retries' is not a ServiceConfig37 key
  dev: { retries: 1 },
});

// #endregion

// #region 38. Partial + Pick — журнал змінених полів
/*
 * 1. Створи типи
 * type VersionedProfile38 = {
 *   id: string;
 *   displayName: string;
 *   points: number;
 *   active: boolean;
 *   updatedAt: Date;
 * };
 *
 * 2. Реалізуй
 * type ProfileDelta38 = Partial<Pick<
 *   VersionedProfile38,
 *   'displayName' | 'points' | 'active'
 * >>;
 * type ProfileUpdateResult38 = {
 *   updated: VersionedProfile38;
 *   changedKeys: (keyof ProfileDelta38)[];
 * };
 *
 * function applyProfileUpdate38(
 *   profile: VersionedProfile38,
 *   patch: ProfileDelta38,
 *   now: Date
 * ): ProfileUpdateResult38;
 *
 * 3. Правила виконання
 * Порівнюй змінені дозволені поля через Object.is.
 * Не додавати ключ, якщо поле відсутнє / undefined чи значення однакове.
 * Якщо хоч одне поле змінилося — новий profile, updatedAt=now.
 * Якщо змін немає — поверни ТЕ САМЕ посилання та changedKeys=[].
 * Порядок ключів завжди displayName, points, active.
 * id незмінний.
 *
 * 4. Приклад результату
 * patch:{points:0,active:false} → changedKeys:['points','active'], updated.points=0,
 *   updated.active=false, updated.updatedAt=now.
 * patch:{} → changedKeys:[], updated === profile.
 *
 * 5. Що протестувати
 * Одна/кілька змін, порядок, 0/false, незмінні значення, порожній patch, посилання при no-op,
 *   нове посилання при зміні, незмінність оригіналу.
 */

type VersionedProfile38 = {
  id: string;
  displayName: string;
  points: number;
  active: boolean;
  updatedAt: Date;
};

type ProfileDelta38 = Partial<
  Pick<VersionedProfile38, "displayName" | "points" | "active">
>;

type ProfileUpdateResult38 = {
  updated: VersionedProfile38;
  changedKeys: (keyof ProfileDelta38)[];
};

function applyProfileUpdate38(
  profile: VersionedProfile38,
  patch: ProfileDelta38,
  now: Date,
): ProfileUpdateResult38 {
  const updatedProfile = { ...profile, updatedAt: now };
  const changedKeys: (keyof ProfileDelta38)[] = [];

  if (
    patch.displayName !== undefined &&
    !Object.is(profile.displayName, patch.displayName)
  ) {
    updatedProfile.displayName = patch.displayName;
    changedKeys.push("displayName");
  }

  if (patch.points !== undefined && !Object.is(profile.points, patch.points)) {
    updatedProfile.points = patch.points;
    changedKeys.push("points");
  }

  if (patch.active !== undefined && !Object.is(profile.active, patch.active)) {
    updatedProfile.active = patch.active;
    changedKeys.push("active");
  }

  const profileUpdateRes: ProfileUpdateResult38 = {
    updated: changedKeys.length > 0 ? updatedProfile : profile,
    changedKeys,
  };

  return profileUpdateRes;
}

const createdAt38 = new Date("2026-01-01T00:00:00Z");
const now38 = new Date("2026-12-01T00:00:00Z");

const profile38: VersionedProfile38 = {
  id: "user-1",
  displayName: "Ann",
  points: 10,
  active: true,
  updatedAt: createdAt38,
};
const profileSnapshot38 = structuredClone(profile38);

// One change: new reference, updatedAt=now, id unchanged
const singleChange38 = applyProfileUpdate38(
  profile38,
  { displayName: "Bob" },
  now38,
);
assert.deepEqual(singleChange38.changedKeys, ["displayName"]);
assert.deepEqual(singleChange38.updated, {
  ...profile38,
  displayName: "Bob",
  updatedAt: now38,
});
assert.notEqual(singleChange38.updated, profile38);

// Several changes with 0/false
const falsyChange38 = applyProfileUpdate38(
  profile38,
  { points: 0, active: false },
  now38,
);
assert.deepEqual(falsyChange38.changedKeys, ["points", "active"]);
assert.equal(falsyChange38.updated.points, 0);
assert.equal(falsyChange38.updated.active, false);
assert.equal(falsyChange38.updated.updatedAt, now38);

// Key order is always displayName, points, active
const orderedChange38 = applyProfileUpdate38(
  profile38,
  { active: false, points: 20, displayName: "Bob" },
  now38,
);
assert.deepEqual(orderedChange38.changedKeys, [
  "displayName",
  "points",
  "active",
]);

// Unchanged and undefined values are not reported
const partlySame38 = applyProfileUpdate38(
  profile38,
  { displayName: "Ann", points: 15, active: undefined },
  now38,
);
assert.deepEqual(partlySame38.changedKeys, ["points"]);

// No-op: same values or empty patch return the same reference
const sameValues38 = applyProfileUpdate38(
  profile38,
  { displayName: "Ann", points: 10, active: true },
  now38,
);
assert.equal(sameValues38.updated, profile38);
assert.deepEqual(sameValues38.changedKeys, []);

const emptyPatch38 = applyProfileUpdate38(profile38, {}, now38);
assert.equal(emptyPatch38.updated, profile38);
assert.deepEqual(emptyPatch38.changedKeys, []);

// The original profile is never mutated
assert.deepEqual(profile38, profileSnapshot38);

// #endregion

// #region 39. Pick + Awaited + ReturnType — безпечний розбір JSON
/*
 * 1. Створи типи
 * type SensorPacket39 = {
 *   sensorId: string;
 *   level: number;
 *   receivedAt: string;
 * };
 *
 * 2. Реалізуй
 * type SensorPublic39 = Pick<SensorPacket39, 'sensorId' | 'level'>;
 * type SensorParseResult39 =
 *   | {ok:true; data:SensorPublic39}
 *   | {ok:false; error:'INVALID_JSON' | 'INVALID_SHAPE'};
 *
 * async function parseSensorPayload39(json: string): Promise<SensorParseResult39>;
 *
 * type ResolvedSensorParse39 = Awaited<ReturnType<typeof parseSensorPayload39>>;
 *
 * 3. Правила виконання
 * JSON.parse із результатом unknown;
 * об'єкт не null і не масив;
 * sensorId і receivedAt — непорожні рядки;
 * level — скінченне число 0..100.
 * Синтаксична помилка → INVALID_JSON;
 * неправильна структура → INVALID_SHAPE.
 * Успіх → лише sensorId і level.
 * Без any або необґрунтованих as.
 *
 * 4. Приклад результату
 * JSON.stringify({sensorId:'s1',level:75,receivedAt:'2026-01-01'})
 * → {ok:true,data:{sensorId:'s1',level:75}}
 * '{broken' → {ok:false,error:'INVALID_JSON'}
 *
 * 5. Що протестувати
 * Валідний JSON, відсутнє поле, неправильні типи, 0/100/101, null, масив, синтаксична помилка,
 *   відсутність receivedAt у виході, тип Awaited.
 * Зверни увагу: JSON.stringify(NaN) дає null.
 */

type SensorPacket39 = {
  sensorId: string;
  level: number;
  receivedAt: string;
};

type SensorPublic39 = Pick<SensorPacket39, "sensorId" | "level">;

type SensorParseResult39 =
  | { ok: true; data: SensorPublic39 }
  | { ok: false; error: "INVALID_JSON" | "INVALID_SHAPE" };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && !Array.isArray(value) && value !== null;
}

function isValidSensor(value: unknown): value is SensorPacket39 {
  return (
    isObject(value) &&
    typeof value.sensorId === "string" &&
    typeof value.level === "number" &&
    typeof value.receivedAt === "string" &&
    Number.isFinite(value.level) &&
    value.level >= 0 &&
    value.level <= 100 &&
    value.sensorId.trim().length > 0 &&
    value.receivedAt.trim().length > 0
  );
}

function toPublicSensor(sensor: SensorPacket39): SensorPublic39 {
  return {
    sensorId: sensor.sensorId,
    level: sensor.level,
  };
}

async function parseSensorPayload39(
  json: string,
): Promise<SensorParseResult39> {
  try {
    const parsedJson: unknown = JSON.parse(json);

    const isValid = isValidSensor(parsedJson);

    if (!isValid) {
      return { ok: false, error: "INVALID_SHAPE" };
    }

    return {
      ok: true,
      data: toPublicSensor(parsedJson),
    };
  } catch (err) {
    return { ok: false, error: "INVALID_JSON" };
  }
}

type ResolvedSensorParse39 = Awaited<ReturnType<typeof parseSensorPayload39>>;

const toSensorJson39 = (value: unknown): string => JSON.stringify(value);
const validPacket39 = { sensorId: "s1", level: 75, receivedAt: "2026-01-01" };

// Valid JSON: output has only sensorId and level, without receivedAt
const validResult39: ResolvedSensorParse39 = await parseSensorPayload39(
  toSensorJson39(validPacket39),
);
assert.deepEqual(validResult39, {
  ok: true,
  data: { sensorId: "s1", level: 75 },
});
assert.ok(validResult39.ok);
assert.equal(Object.hasOwn(validResult39.data, "receivedAt"), false);

// Missing fields
for (const key of ["sensorId", "level", "receivedAt"] as const) {
  const { [key]: _omitted, ...packetWithoutKey } = validPacket39;
  assert.deepEqual(
    await parseSensorPayload39(toSensorJson39(packetWithoutKey)),
    { ok: false, error: "INVALID_SHAPE" },
    `missing ${key}`,
  );
}

// Wrong types
const wrongTypePackets39 = [
  { ...validPacket39, sensorId: 1 },
  { ...validPacket39, sensorId: "" },
  { ...validPacket39, level: "75" },
  { ...validPacket39, level: NaN }, // JSON.stringify(NaN) gives null
  { ...validPacket39, receivedAt: true },
  { ...validPacket39, receivedAt: "" },
];
for (const packet of wrongTypePackets39) {
  assert.deepEqual(
    await parseSensorPayload39(toSensorJson39(packet)),
    { ok: false, error: "INVALID_SHAPE" },
    toSensorJson39(packet),
  );
}

// Level bounds: 0 and 100 are valid, 101 is not
assert.deepEqual(
  await parseSensorPayload39(toSensorJson39({ ...validPacket39, level: 0 })),
  { ok: true, data: { sensorId: "s1", level: 0 } },
);
assert.deepEqual(
  await parseSensorPayload39(toSensorJson39({ ...validPacket39, level: 100 })),
  { ok: true, data: { sensorId: "s1", level: 100 } },
);
assert.deepEqual(
  await parseSensorPayload39(toSensorJson39({ ...validPacket39, level: 101 })),
  { ok: false, error: "INVALID_SHAPE" },
);

// null and array are valid JSON but not a sensor object
assert.deepEqual(await parseSensorPayload39("null"), {
  ok: false,
  error: "INVALID_SHAPE",
});
assert.deepEqual(await parseSensorPayload39(toSensorJson39([validPacket39])), {
  ok: false,
  error: "INVALID_SHAPE",
});

// Syntax error
assert.deepEqual(await parseSensorPayload39("{broken"), {
  ok: false,
  error: "INVALID_JSON",
});

// Types: ResolvedSensorParse39 is the awaited result, not a Promise
const pendingResult39 = parseSensorPayload39(toSensorJson39(validPacket39));
assert.ok(pendingResult39 instanceof Promise);
// @ts-expect-error - Promise<SensorParseResult39> is not the resolved type
const notAwaitedResult39: ResolvedSensorParse39 = pendingResult39;
assert.ok(notAwaitedResult39);

// Types: data is narrowed by ok and has no receivedAt
if (validResult39.ok) {
  // @ts-expect-error - receivedAt is not part of SensorPublic39
  assert.equal(validResult39.data.receivedAt, undefined);
}

// #endregion

// #region 40. Мініпроєкт — ShipmentManager
/*
 * 1. Створи типи
 * type ShipmentStatus40 = 'created' | 'packed' | 'sent' | 'delivered';
 * type ShipmentEntity40 = {
 *   id: string;
 *   customerId: string;
 *   address: string;
 *   status: ShipmentStatus40;
 *   trackingSecret: string;
 *   createdAt: Date;
 *   updatedAt: Date;
 * };
 *
 * 2. Реалізуй
 * type CreateShipmentDto40 = Pick<...>;
 * type UpdateShipmentDto40 = Partial<Pick<...>>;
 * type PublicShipmentDto40 = Omit<...>;
 * type ShipmentTransitions40 = Record<ShipmentStatus40, readonly ShipmentStatus40[]>;
 *
 * class ShipmentManager40 {
 *   create(input: CreateShipmentDto40): Promise<PublicShipmentDto40>;
 *   update(id: string, patch: UpdateShipmentDto40): Promise<PublicShipmentDto40 | null>;
 *   find(id: string): Promise<PublicShipmentDto40 | null>;
 *   listByStatus(status: ShipmentStatus40): Promise<PublicShipmentDto40[]>;
 * }
 *
 * 3. Правила виконання
 * Create DTO: customerId + address.
 * Update DTO: address + status.
 * Public DTO: все без trackingSecret.
 * Map із id 'ship-1', 'ship-2'...
 * Створення: status='created', trackingSecret='secret-'+id, createdAt/updatedAt=new Date().
 * Переходи лише created→packed→sent→delivered;
 * самоперехід — no-op, інші — Error.
 * Адресу змінюй лише у created або packed.
 * Невідомий ID → null.
 * При реальній зміні updatedAt=now і нова сутність;
 * після помилки стан незмінний.
 * Runtime-ключі id/trackingSecret у patch ігноруй.
 * Публічні відповіді формуй явно.
 *
 * 4. Приклад результату
 * create({customerId:'c1',address:'Kyiv'})
 * → {id:'ship-1',customerId:'c1',address:'Kyiv',status:'created',createdAt:Date,updatedAt:Date}
 * update('ship-1',{status:'packed'}) → успіх
 * update('ship-1',{status:'delivered'}) після packed → Error.
 *
 * 5. Що протестувати
 * Дві сутності й різні ID, усі дозволені/заборонені переходи, зміна адреси до й після sent, дати,
 *   null при відсутньому ID, listByStatus, стан після помилки, відсутність trackingSecret у JSON,
 *   TS-заборона id/trackingSecret у DTO.
 */

type ShipmentStatus40 = "created" | "packed" | "sent" | "delivered";
type ShipmentEntity40 = {
  id: string;
  customerId: string;
  address: string;
  status: ShipmentStatus40;
  trackingSecret: string;
  createdAt: Date;
  updatedAt: Date;
};

type CreateShipmentDto40 = Pick<ShipmentEntity40, "customerId" | "address">;
type UpdateShipmentDto40 = Partial<
  Pick<ShipmentEntity40, "address" | "status">
>;
type PublicShipmentDto40 = Omit<ShipmentEntity40, "trackingSecret">;
type ShipmentTransitions40 = Record<
  ShipmentStatus40,
  readonly ShipmentStatus40[]
>;

// Переходи лише created→packed→sent→delivered;
const transitions40: ShipmentTransitions40 = {
  created: ["packed"],
  packed: ["sent"],
  sent: ["delivered"],
  delivered: [],
};

class ShipmentManager40 {
  private storage = new Map<string, ShipmentEntity40>();
  private nextId = 1;

  private toPublicShipment(input: ShipmentEntity40): PublicShipmentDto40 {
    return {
      id: input.id,
      customerId: input.customerId,
      address: input.address,
      status: input.status,
      createdAt: input.createdAt,
      updatedAt: input.updatedAt,
    };
  }

  private canStatusTransition(
    currStatus: ShipmentStatus40,
    nextStatus: ShipmentStatus40,
  ): boolean {
    return transitions40[currStatus].includes(nextStatus);
  }

  async create(input: CreateShipmentDto40): Promise<PublicShipmentDto40> {
    const id = `ship-${this.nextId}`;

    const now = new Date();

    const data: ShipmentEntity40 = {
      id,
      customerId: input.customerId,
      address: input.address,
      status: "created",
      trackingSecret: `secret-${id}`,
      createdAt: now,
      updatedAt: now,
    };

    this.storage.set(id, data);

    this.nextId++;

    return this.toPublicShipment(data);
  }

  async update(
    id: string,
    patch: UpdateShipmentDto40,
  ): Promise<PublicShipmentDto40 | null> {
    const shipmentEntity = this.storage.get(id);

    if (!shipmentEntity) {
      return null;
    }

    const statusChanged =
      patch.status !== undefined && patch.status !== shipmentEntity.status;
    const addressChanged =
      patch.address !== undefined && patch.address !== shipmentEntity.address;

    if (!statusChanged && !addressChanged) {
      return this.toPublicShipment(shipmentEntity);
    }

    if (
      patch.status &&
      patch.status !== shipmentEntity.status &&
      !this.canStatusTransition(shipmentEntity.status, patch.status)
    ) {
      throw new Error("Incorrect status");
    }

    const isEditableAddressStatus =
      shipmentEntity.status === "created" || shipmentEntity.status === "packed";
    if (addressChanged && !isEditableAddressStatus) {
      throw new Error("You can't edit address");
    }

    const updatedShipmentEntity: ShipmentEntity40 = {
      ...shipmentEntity,
      status: patch.status ?? shipmentEntity.status,
      address: patch.address ?? shipmentEntity.address,
      updatedAt: new Date(),
    };

    this.storage.set(id, updatedShipmentEntity);

    return this.toPublicShipment(updatedShipmentEntity);
  }

  async find(id: string): Promise<PublicShipmentDto40 | null> {
    const shipmentEntity = this.storage.get(id);

    if (!shipmentEntity) {
      return null;
    }

    return this.toPublicShipment(shipmentEntity);
  }

  async listByStatus(status: ShipmentStatus40): Promise<PublicShipmentDto40[]> {
    const shipmentEntities = Array.from(this.storage.values());

    const filteredShipmentEntities: ShipmentEntity40[] =
      shipmentEntities.filter((shipmentEntity) => {
        return shipmentEntity.status === status;
      });

    return filteredShipmentEntities.map((entity) =>
      this.toPublicShipment(entity),
    );
  }
}

const statusOrder40: readonly ShipmentStatus40[] = [
  "created",
  "packed",
  "sent",
  "delivered",
];

// Lets the clock move so a new updatedAt is strictly greater
const tick40 = () => new Promise<void>((resolve) => setTimeout(resolve, 5));

// Creates a shipment at "Kyiv" and walks it forward to the given status
async function createInStatus40(
  manager: ShipmentManager40,
  status: ShipmentStatus40,
): Promise<string> {
  const shipment = await manager.create({ customerId: "c1", address: "Kyiv" });
  for (const next of statusOrder40.slice(1, statusOrder40.indexOf(status) + 1)) {
    await manager.update(shipment.id, { status: next });
  }
  return shipment.id;
}

const manager40 = new ShipmentManager40();

// Create: two shipments get different sequential IDs
const first40 = await manager40.create({ customerId: "c1", address: "Kyiv" });
const second40 = await manager40.create({ customerId: "c2", address: "Lviv" });
assert.equal(first40.id, "ship-1");
assert.equal(second40.id, "ship-2");
assert.equal(first40.customerId, "c1");
assert.equal(first40.address, "Kyiv");
assert.equal(first40.status, "created");
assert.equal(second40.customerId, "c2");

// Create: exact public shape and dates
assert.deepEqual(Object.keys(first40).sort(), [
  "address",
  "createdAt",
  "customerId",
  "id",
  "status",
  "updatedAt",
]);
assert.ok(first40.createdAt instanceof Date);
assert.ok(first40.updatedAt instanceof Date);
assert.ok(first40.updatedAt.getTime() >= first40.createdAt.getTime());

// trackingSecret never reaches public JSON
assert.equal(JSON.stringify(first40).includes("trackingSecret"), false);
assert.equal(
  JSON.stringify(await manager40.find(first40.id)).includes("trackingSecret"),
  false,
);

// find returns the stored shipment
assert.deepEqual(await manager40.find(second40.id), second40);

// Unknown ID → null
assert.equal(await manager40.find("ship-999"), null);
assert.equal(await manager40.update("ship-999", { status: "packed" }), null);

// Allowed transitions: created → packed → sent → delivered
let current40 = first40;
for (const next of ["packed", "sent", "delivered"] as const) {
  await tick40();
  const updated = await manager40.update(current40.id, { status: next });
  assert.ok(updated);
  assert.equal(updated.status, next);
  assert.ok(updated.updatedAt.getTime() > current40.updatedAt.getTime());
  assert.equal(updated.createdAt.getTime(), first40.createdAt.getTime());
  current40 = updated;
}

// Every other transition throws and leaves the state unchanged
for (const from of statusOrder40) {
  for (const to of statusOrder40) {
    const isNextStep =
      statusOrder40.indexOf(to) === statusOrder40.indexOf(from) + 1;
    if (to === from || isNextStep) continue;

    const id = await createInStatus40(manager40, from);
    const before = await manager40.find(id);
    await assert.rejects(manager40.update(id, { status: to }), Error);
    assert.deepEqual(await manager40.find(id), before, `${from} → ${to}`);
  }
}

// Self-transition is a no-op: no error, updatedAt untouched
for (const status of statusOrder40) {
  const id = await createInStatus40(manager40, status);
  const before = await manager40.find(id);
  await tick40();
  assert.deepEqual(await manager40.update(id, { status }), before, status);
  assert.deepEqual(await manager40.find(id), before, status);
}

// Empty patch is a no-op too
const emptyPatchId40 = await createInStatus40(manager40, "created");
const beforeEmptyPatch40 = await manager40.find(emptyPatchId40);
await tick40();
assert.deepEqual(await manager40.update(emptyPatchId40, {}), beforeEmptyPatch40);

// Address can change in created and packed
for (const status of ["created", "packed"] as const) {
  const id = await createInStatus40(manager40, status);
  const before = await manager40.find(id);
  assert.ok(before);
  await tick40();
  const updated = await manager40.update(id, { address: "Odesa" });
  assert.ok(updated);
  assert.equal(updated.address, "Odesa");
  assert.equal(updated.status, status);
  assert.ok(updated.updatedAt.getTime() > before.updatedAt.getTime());
}

// Address can't change in sent and delivered; the same address is a no-op
for (const status of ["sent", "delivered"] as const) {
  const id = await createInStatus40(manager40, status);
  const before = await manager40.find(id);
  await assert.rejects(manager40.update(id, { address: "Odesa" }), Error);
  assert.deepEqual(await manager40.find(id), before, status);
  assert.deepEqual(await manager40.update(id, { address: "Kyiv" }), before);
}

// Same status plus a new address still changes the address
const comboId40 = await createInStatus40(manager40, "packed");
const combo40 = await manager40.update(comboId40, {
  status: "packed",
  address: "Dnipro",
});
assert.equal(combo40?.status, "packed");
assert.equal(combo40?.address, "Dnipro");

// Runtime id/trackingSecret in a patch are ignored
const sneakyId40 = await createInStatus40(manager40, "created");
const sneakyPatch40 = {
  address: "Kharkiv",
  id: "hacked",
  trackingSecret: "leaked",
} as UpdateShipmentDto40;
const sneaky40 = await manager40.update(sneakyId40, sneakyPatch40);
assert.equal(sneaky40?.id, sneakyId40);
assert.equal(sneaky40?.address, "Kharkiv");
assert.equal(await manager40.find("hacked"), null);
assert.equal(JSON.stringify(sneaky40).includes("leaked"), false);

// listByStatus on a fresh manager
const listManager40 = new ShipmentManager40();
const listA40 = await listManager40.create({ customerId: "c1", address: "A" });
const listB40 = await listManager40.create({ customerId: "c2", address: "B" });
const listC40 = await listManager40.create({ customerId: "c3", address: "C" });
await listManager40.update(listB40.id, { status: "packed" });
const createdList40 = await listManager40.listByStatus("created");
assert.deepEqual(
  createdList40.map((shipment) => shipment.id),
  [listA40.id, listC40.id],
);
assert.deepEqual(
  (await listManager40.listByStatus("packed")).map((shipment) => shipment.id),
  [listB40.id],
);
assert.deepEqual(await listManager40.listByStatus("delivered"), []);
assert.equal(JSON.stringify(createdList40).includes("trackingSecret"), false);

// Types: DTOs reject id and trackingSecret
const badCreate40: CreateShipmentDto40 = {
  customerId: "c1",
  address: "Kyiv",
  // @ts-expect-error - id is generated by the manager
  id: "ship-1",
};
const badUpdateId40: UpdateShipmentDto40 = {
  // @ts-expect-error - id can't be patched
  id: "ship-2",
};
const badUpdateSecret40: UpdateShipmentDto40 = {
  // @ts-expect-error - trackingSecret can't be patched
  trackingSecret: "x",
};
assert.ok(badCreate40 && badUpdateId40 && badUpdateSecret40);

// Types: the public DTO has no trackingSecret
// @ts-expect-error - trackingSecret is not part of PublicShipmentDto40
assert.equal(first40.trackingSecret, undefined);

// #endregion
