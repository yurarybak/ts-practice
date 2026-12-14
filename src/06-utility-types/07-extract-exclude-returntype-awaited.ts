import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 7 — Extract, Exclude, ReturnType, Awaited

// #region 31. Extract — обробка конкретних подій
/*
 * 1. Створи типи
 * type InvoiceIssued31 = {
 *   type: 'invoice.issued';
 *   invoiceId: string;
 *   issuedAt: Date;
 * };
 * type InvoicePaid31 = {
 *   type: 'invoice.paid';
 *   invoiceId: string;
 *   paidAt: Date;
 *   amount: number;
 * };
 * type InvoiceFailed31 = {
 *   type: 'invoice.failed';
 *   invoiceId: string;
 *   reason: string;
 * };
 * type InvoiceEvent31 =
 *   InvoiceIssued31 | InvoicePaid31 | InvoiceFailed31;
 *
 * 2. Реалізуй
 * type PaidInvoice31 = Extract<
 *   InvoiceEvent31, {type:'invoice.paid'}
 * >;
 * type FinishedInvoice31 = Extract<
 *   InvoiceEvent31,
 *   {type:'invoice.paid' | 'invoice.failed'}
 * >;
 *
 * function describeFinishedInvoice31(
 *   event: FinishedInvoice31
 * ): string;
 *
 * 3. Правила виконання
 * Створи обидва похідні типи через Extract.
 * Для paid формат рядка 'paid:<invoiceId>:<amount>', для failed — 'failed:<invoiceId>:<reason>'.
 * Звужуй тип через event.type, щоб TS дозволяв звертатися до amount/reason.
 *
 * 4. Приклад результату
 * invoice.paid з invoiceId='i1', amount=250 → 'paid:i1:250'
 * invoice.failed з invoiceId='i2', reason='DECLINED' → 'failed:i2:DECLINED'
 *
 * 5. Що протестувати
 * Обидва випадки, точний формат, відхилення invoice.issued типами,
 *   типи PaidInvoice31 і FinishedInvoice31.
 */

type InvoiceIssued31 = {
  type: "invoice.issued";
  invoiceId: string;
  issuedAt: Date;
};

type InvoicePaid31 = {
  type: "invoice.paid";
  invoiceId: string;
  paidAt: Date;
  amount: number;
};

type InvoiceFailed31 = {
  type: "invoice.failed";
  invoiceId: string;
  reason: string;
};

type InvoiceEvent31 = InvoiceIssued31 | InvoicePaid31 | InvoiceFailed31;

type PaidInvoice31 = Extract<InvoiceEvent31, { type: "invoice.paid" }>;
type FinishedInvoice31 = Extract<
  InvoiceEvent31,
  { type: "invoice.paid" | "invoice.failed" }
>;

function describeFinishedInvoice31(event: FinishedInvoice31): string {
  if (event.type === "invoice.paid") {
    return `paid:${event.invoiceId}:${event.amount}`;
  }

  return `failed:${event.invoiceId}:${event.reason}`;
}

const paidInvoice: PaidInvoice31 = {
  type: "invoice.paid",
  invoiceId: "i1",
  amount: 250,
  paidAt: new Date(),
};

assert.equal(describeFinishedInvoice31(paidInvoice), "paid:i1:250");
assert.equal(
  describeFinishedInvoice31({
    type: "invoice.failed",
    invoiceId: "i2",
    reason: "DECLINED",
  }),
  "failed:i2:DECLINED",
);

// describeFinishedInvoice31({
//   // @ts-expect-error - Error: Type '"invoice.issued"' is not assignable to type '"invoice.paid" | "invoice.failed"'.
//   type: "invoice.issued",
//   invoiceId: "i3",
//   issuedAt: new Date(),
// });

// #endregion

// #region 32. Exclude — статуси, які можна редагувати
/*
 * 1. Створи типи
 * type PublicationState32 =
 *   'draft' | 'review' | 'published' | 'archived';
 *
 * 2. Реалізуй
 * type EditablePublicationState32 = Exclude<
 *   PublicationState32,
 *   'published' | 'archived'
 * >;
 *
 * function isEditablePublication32(
 *   state: PublicationState32
 * ): state is EditablePublicationState32;
 *
 * 3. Правила виконання
 * Тип повинен містити тільки draft і review.
 * Type Guard повертає true тільки для них;
 * у блоці if(isEditablePublication32(state)) TypeScript звужує status.
 *
 * 4. Приклад результату
 * draft → true;
 * review → true;
 * published → false;
 * archived → false.
 *
 * 5. Що протестувати
 * Усі статуси, негативне присвоєння published, перевірка звуження типу всередині if.
 */

type PublicationState32 = "draft" | "review" | "published" | "archived";

type EditablePublicationState32 = Exclude<
  PublicationState32,
  "published" | "archived"
>;

function isEditablePublication32(
  state: PublicationState32,
): state is EditablePublicationState32 {
  return state === "draft" || state === "review";
}

assert.equal(isEditablePublication32("draft"), true);
assert.equal(isEditablePublication32("review"), true);
assert.equal(isEditablePublication32("published"), false);
assert.equal(isEditablePublication32("archived"), false);

// #endregion

// #region 33. Parameters + ReturnType — повторне використання контракту функції
/*
 * 1. Створи типи
 * type FeeLine33 = {
 *   amount: number;
 *   units: number;
 * };
 *
 * 2. Реалізуй
 * function computeInvoice33(
 *   lines: readonly FeeLine33[],
 *   rush: boolean
 * ): {base: number; total: number};
 *
 * type ComputeArgs33 = Parameters<typeof computeInvoice33>;
 * type ComputeResult33 = ReturnType<typeof computeInvoice33>;
 *
 * function invokeCompute33(
 *   args: ComputeArgs33
 * ): ComputeResult33;
 *
 * 3. Правила виконання
 * base — сума amount*units.
 * Якщо rush=true, total=base+15;
 * інакше total=base.
 * invokeCompute33 викликає computeInvoice33 із tuple (через spread),
 *   не дублюючи типи аргументів та результату.
 *
 * 4. Приклад результату
 * [{amount:20,units:2},{amount:5,units:3}] → base=55
 * rush=false → {base:55,total:55}
 * rush=true → {base:55,total:70}
 *
 * 5. Що протестувати
 * Обидва rush, порожній масив, правильність tuple і ReturnType,
 *   неправильні типи аргументів через @ts-expect-error.
 */

type FeeLine33 = {
  amount: number;
  units: number;
};

function computeInvoice33(
  lines: readonly FeeLine33[],
  rush: boolean,
): { base: number; total: number } {
  const base = lines.reduce((sum, line) => sum + line.amount * line.units, 0);

  return { base, total: rush ? base + 15 : base };
}

type ComputeArgs33 = Parameters<typeof computeInvoice33>;
type ComputeResult33 = ReturnType<typeof computeInvoice33>;

function invokeCompute33(args: ComputeArgs33): ComputeResult33 {
  return computeInvoice33(...args);
}

assert.deepEqual(
  invokeCompute33([
    [
      { amount: 20, units: 2 },
      { amount: 5, units: 3 },
    ],
    false,
  ]),
  { base: 55, total: 55 },
);

assert.deepEqual(
  invokeCompute33([
    [
      { amount: 20, units: 2 },
      { amount: 5, units: 3 },
    ],
    true,
  ]),
  { base: 55, total: 70 },
);

// #endregion

// #region 34. Awaited + ReturnType + Omit — публічна async-відповідь
/*
 * 1. Створи типи
 * // Результат fetchPortalMember34 — об'єкт:
 * // {id:string,email:string,secretKey:string,active:boolean}
 * // або null.
 *
 * 2. Реалізуй
 * async function fetchPortalMember34(id: string): Promise<{
 *   id: string;
 *   email: string;
 *   secretKey: string;
 *   active: boolean;
 * } | null>;
 *
 * type PortalMemberData34 = NonNullable<
 *   Awaited<ReturnType<typeof fetchPortalMember34>>
 * >;
 * type PublicPortalMember34 = Omit<PortalMemberData34, 'secretKey'>;
 *
 * async function getPublicPortalMember34(
 *   id: string
 * ): Promise<PublicPortalMember34 | null>;
 *
 * 3. Правила виконання
 * Мок fetchPortalMember34 повертає для id='mem-1': id='mem-1', email='member@example.com',
 *   secretKey='hidden-secret', active=true.
 * Для інших ID — null.
 * getPublicPortalMember34 повертає null, якщо запису немає;
 * інакше фізично формує новий об'єкт без secretKey.
 *
 * 4. Приклад результату
 * getPublicPortalMember34('mem-1')
 * → {id:'mem-1',email:'member@example.com',active:true}
 * getPublicPortalMember34('missing') → null
 *
 * 5. Що протестувати
 * Наявний/відсутній запис, Promise і await,
 *   відсутність secretKey через Object.hasOwn/JSON.stringify,
 *   тип PublicPortalMember34 без дублювання структури.
 */

type PortalMember34 = {
  id: string;
  email: string;
  secretKey: string;
  active: boolean;
};

async function fetchPortalMember34(id: string): Promise<PortalMember34 | null> {
  if (id === "mem-1") {
    return {
      id: "mem-1",
      email: "member@example.com",
      secretKey: "hidden-secret",
      active: true,
    };
  }

  return null;
}

type PortalMemberData34 = NonNullable<
  Awaited<ReturnType<typeof fetchPortalMember34>>
>;

type PublicPortalMember34 = Omit<PortalMemberData34, "secretKey">;

async function getPublicPortalMember34(
  id: string,
): Promise<PublicPortalMember34 | null> {
  if (id === "mem-1") {
    return {
      id: "mem-1",
      email: "member@example.com",
      active: true,
    };
  }

  return null;
}

// Existing record: the function returns a Promise, await resolves the public shape
const memberPromise34 = getPublicPortalMember34("mem-1");
assert.ok(memberPromise34 instanceof Promise);

const publicMember34 = await memberPromise34;
assert.deepEqual(publicMember34, {
  id: "mem-1",
  email: "member@example.com",
  active: true,
});

// secretKey is physically absent, not just hidden by the type
assert.ok(publicMember34 !== null);
assert.equal(Object.hasOwn(publicMember34, "secretKey"), false);
assert.equal(JSON.stringify(publicMember34).includes("secretKey"), false);
assert.equal(JSON.stringify(publicMember34).includes("hidden-secret"), false);

// The source record still has the secret
const rawMember34 = await fetchPortalMember34("mem-1");
assert.equal(rawMember34?.secretKey, "hidden-secret");

// Missing record
assert.equal(await fetchPortalMember34("missing"), null);
assert.equal(await getPublicPortalMember34("missing"), null);

// Types: PublicPortalMember34 is derived from fetchPortalMember34, not redeclared
const typedMember34: PublicPortalMember34 = {
  id: "mem-2",
  email: "other@example.com",
  active: false,
};
assert.equal(Object.keys(typedMember34).length, 3);

const leakedMember34: PublicPortalMember34 = {
  id: "mem-3",
  email: "leak@example.com",
  active: true,
  // @ts-expect-error - secretKey is removed from PublicPortalMember34 by Omit
  secretKey: "hidden-secret",
};
assert.ok(leakedMember34);

// @ts-expect-error - email is required: it comes from the fetchPortalMember34 result type
const incompleteMember34: PublicPortalMember34 = { id: "mem-4", active: true };
assert.ok(incompleteMember34);

// @ts-expect-error - secretKey is not a key of PublicPortalMember34
const secretKeyName34: keyof PublicPortalMember34 = "secretKey";
assert.ok(secretKeyName34);

// #endregion

// #region 35. Extract + Mapped Types — типізовані обробники повідомлень
/*
 * 1. Створи типи
 * type SmsQueued35 = {
 *   type: 'sms.queued';
 *   phone: string;
 *   message: string;
 * };
 * type PushQueued35 = {
 *   type: 'push.queued';
 *   deviceId: string;
 *   title: string;
 * };
 * type EmailQueued35 = {
 *   type: 'email.queued';
 *   recipient: string;
 *   subject: string;
 * };
 * type SystemNotification35 =
 *   SmsQueued35 | PushQueued35 | EmailQueued35;
 *
 * 2. Реалізуй
 * type NotificationHandlers35 = {
 *   [K in SystemNotification35['type']]: (
 *     event: Extract<SystemNotification35, {type: K}>
 *   ) => Promise<string>;
 * };
 * const NOTIFICATION_HANDLERS_35: NotificationHandlers35 = ...;
 *
 * function routeNotification35(
 *   event: SystemNotification35
 * ): Promise<string>;
 *
 * 3. Правила виконання
 * Створи три async-обробники в таблиці: SMS → 'sms:<phone>', Push → 'push:<deviceId>',
 *   Email → 'email:<recipient>'.
 * routeNotification35 обирає обробник за event.type.
 * Можна використати switch для коректного звуження типу.
 * Для кожного виду події в таблиці повинен бути handler.
 *
 * 4. Приклад результату
 * sms.queued з phone='+38050' → 'sms:+38050'
 * push.queued з deviceId='dev1' → 'push:dev1'
 *
 * 5. Що протестувати
 * Три події, async-результати, відсутній ключ таблиці → TS error;
 * handler не повинен мати доступу до чужих полів.
 */

type SmsQueued35 = {
  type: "sms.queued";
  phone: string;
  message: string;
};

type PushQueued35 = {
  type: "push.queued";
  deviceId: string;
  title: string;
};

type EmailQueued35 = {
  type: "email.queued";
  recipient: string;
  subject: string;
};

type SystemNotification35 = SmsQueued35 | PushQueued35 | EmailQueued35;

type NotificationHandlers35 = {
  [K in SystemNotification35["type"]]: (
    event: Extract<SystemNotification35, { type: K }>,
  ) => Promise<string>;
};

const NOTIFICATION_HANDLERS_35: NotificationHandlers35 = {
  "sms.queued": async function (event: SmsQueued35): Promise<string> {
    return `sms:${event.phone}`;
  },
  "push.queued": async function (event: PushQueued35): Promise<string> {
    return `push:${event.deviceId}`;
  },
  "email.queued": async function (event: EmailQueued35): Promise<string> {
    return `email:${event.recipient}`;
  },
};

function assertNever(event: never): never {
  throw new Error(`Unexpected event: ${event}`);
}

async function routeNotification35(
  event: SystemNotification35,
): Promise<string> {
  switch (event.type) {
    case "sms.queued": {
      return NOTIFICATION_HANDLERS_35[event.type](event);
    }
    case "push.queued": {
      return NOTIFICATION_HANDLERS_35[event.type](event);
    }
    case "email.queued": {
      return NOTIFICATION_HANDLERS_35[event.type](event);
    }
    default: {
      return assertNever(event);
    }
  }
}

const smsEvent35: SmsQueued35 = {
  type: "sms.queued",
  phone: "+38050",
  message: "Your code is 1234",
};
const pushEvent35: PushQueued35 = {
  type: "push.queued",
  deviceId: "dev1",
  title: "New message",
};
const emailEvent35: EmailQueued35 = {
  type: "email.queued",
  recipient: "user@example.com",
  subject: "Welcome",
};

// Routing returns a Promise, not a plain string
const routed35 = routeNotification35(smsEvent35);
assert.ok(routed35 instanceof Promise);

// All three events are routed to their own handler
assert.equal(await routed35, "sms:+38050");
assert.equal(await routeNotification35(pushEvent35), "push:dev1");
assert.equal(await routeNotification35(emailEvent35), "email:user@example.com");

// Handlers in the table are async and can be called directly
assert.ok(NOTIFICATION_HANDLERS_35["push.queued"](pushEvent35) instanceof Promise);
assert.equal(
  await NOTIFICATION_HANDLERS_35["email.queued"](emailEvent35),
  "email:user@example.com",
);

// Every event type has a handler in the table
assert.deepEqual(Object.keys(NOTIFICATION_HANDLERS_35).sort(), [
  "email.queued",
  "push.queued",
  "sms.queued",
]);

// Types: a table without one of the handlers is rejected
// @ts-expect-error - property 'email.queued' is missing in NotificationHandlers35
const incompleteHandlers35: NotificationHandlers35 = {
  "sms.queued": async (event) => `sms:${event.phone}`,
  "push.queued": async (event) => `push:${event.deviceId}`,
};
assert.ok(incompleteHandlers35);

// Types: an unknown key is rejected
const extraHandlers35: NotificationHandlers35 = {
  "sms.queued": async (event) => `sms:${event.phone}`,
  "push.queued": async (event) => `push:${event.deviceId}`,
  "email.queued": async (event) => `email:${event.recipient}`,
  // @ts-expect-error - 'fax.queued' is not a SystemNotification35 type
  "fax.queued": async () => "fax",
};
assert.ok(extraHandlers35);

// Types: each handler only sees the fields of its own event
const strictHandlers35: NotificationHandlers35 = {
  "sms.queued": async (event) => {
    // @ts-expect-error - deviceId belongs to PushQueued35, not SmsQueued35
    return `sms:${event.deviceId}`;
  },
  "push.queued": async (event) => {
    // @ts-expect-error - recipient belongs to EmailQueued35, not PushQueued35
    return `push:${event.recipient}`;
  },
  "email.queued": async (event) => {
    // @ts-expect-error - phone belongs to SmsQueued35, not EmailQueued35
    return `email:${event.phone}`;
  },
};
assert.ok(strictHandlers35);

// Types: a handler must return a Promise
const syncHandlers35: NotificationHandlers35 = {
  // @ts-expect-error - string is not assignable to Promise<string>
  "sms.queued": (event) => `sms:${event.phone}`,
  "push.queued": async (event) => `push:${event.deviceId}`,
  "email.queued": async (event) => `email:${event.recipient}`,
};
assert.ok(syncHandlers35);

// Types: an event with an unknown type cannot be routed
await assert.rejects(
  routeNotification35({
    // @ts-expect-error - 'fax.queued' is not a SystemNotification35 type
    type: "fax.queued",
    phone: "+38050",
    message: "Hi",
  }),
  /Unexpected event/,
);

// Types: an event must have the fields of its own type
await routeNotification35({
  type: "push.queued",
  deviceId: "dev2",
  // @ts-expect-error - phone is not a field of PushQueued35
  phone: "+38050",
  title: "Hi",
});

// #endregion
