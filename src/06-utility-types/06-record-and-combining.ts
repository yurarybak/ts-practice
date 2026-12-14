import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 6 — Record і комбінування Utility Types

// #region 26. Record — таблиця переходів статусу
/*
 * 1. Створи типи
 * type DeliveryState26 =
 *   | 'queued' | 'packed' | 'in_transit'
 *   | 'delivered' | 'cancelled';
 *
 * type DeliveryRecord26 = {
 *   id: string;
 *   state: DeliveryState26;
 * };
 *
 * 2. Реалізуй
 * type DeliveryTransitions26 =
 *   Record<DeliveryState26, readonly DeliveryState26[]>;
 *
 * const DELIVERY_TRANSITIONS_26: DeliveryTransitions26 = ...;
 *
 * function mayTransition26(
 *   current: DeliveryState26,
 *   next: DeliveryState26
 * ): boolean;
 *
 * function transitionDelivery26(
 *   record: DeliveryRecord26,
 *   next: DeliveryState26
 * ): DeliveryRecord26;
 *
 * 3. Правила виконання
 * Допустимі переходи: queued→packed/cancelled, packed→in_transit/cancelled, in_transit→delivered.
 * delivered/cancelled — термінальні.
 * Перехід у той самий стан теж заборонений.
 * mayTransition26 повертає boolean;
 * transitionDelivery26 при невдалому переході кидає Error,
 *   при успіху повертає копію запису зі зміненим state.
 *
 * 4. Приклад результату
 * mayTransition26('queued','packed') → true
 * mayTransition26('queued','delivered') → false
 * transitionDelivery26({id:'d1',state:'queued'},'packed') → {id:'d1',state:'packed'}
 *
 * 5. Що протестувати
 * Усі дозволені й заборонені переходи, термінальні стани, самоперехід, незмінність оригіналу,
 *   TS-помилка якщо в Record бракує статусу.
 */

type DeliveryState26 =
  | "queued"
  | "packed"
  | "in_transit"
  | "delivered"
  | "cancelled";

type DeliveryRecord26 = {
  id: string;
  state: DeliveryState26;
};

type DeliveryTransitions26 = Record<
  DeliveryState26,
  readonly DeliveryRecord26[]
>;

const DELIVERY_TRANSITIONS_26: DeliveryTransitions26 = {
  queued: [
    { id: "1", state: "packed" },
    { id: "2", state: "cancelled" },
  ],
  packed: [
    { id: "3", state: "in_transit" },
    { id: "4", state: "cancelled" },
  ],
  in_transit: [{ id: "5", state: "delivered" }],
  delivered: [],
  cancelled: [],
};

function mayTransition26(
  current: DeliveryState26,
  next: DeliveryState26,
): boolean {
  if (current === next) return false;

  const deliveryTransition = DELIVERY_TRANSITIONS_26[current];

  return deliveryTransition.some(({ state }) => state === next);
}

function transitionDelivery26(
  record: DeliveryRecord26,
  next: DeliveryState26,
): DeliveryRecord26 {
  if (!mayTransition26(record.state, next)) {
    throw new Error("Incorrect transition state");
  }

  return {
    id: record.id,
    state: next,
  };
}

// Examples from the prompt
assert.equal(mayTransition26("queued", "packed"), true);
assert.equal(mayTransition26("queued", "delivered"), false);
assert.deepEqual(
  transitionDelivery26({ id: "d1", state: "queued" }, "packed"),
  {
    id: "d1",
    state: "packed",
  },
);

// Every pair of states (5 × 5): only the listed transitions are allowed
const allStates26: readonly DeliveryState26[] = [
  "queued",
  "packed",
  "in_transit",
  "delivered",
  "cancelled",
];
const allowedTransitions26 = new Set([
  "queued->packed",
  "queued->cancelled",
  "packed->in_transit",
  "packed->cancelled",
  "in_transit->delivered",
]);

for (const current of allStates26) {
  for (const next of allStates26) {
    const expected = allowedTransitions26.has(`${current}->${next}`);
    assert.equal(
      mayTransition26(current, next),
      expected,
      `${current} -> ${next} should be ${expected ? "allowed" : "forbidden"}`,
    );
  }
}

// Terminal states: no way out
for (const terminal of ["delivered", "cancelled"] as const) {
  for (const next of allStates26) {
    assert.equal(mayTransition26(terminal, next), false);
    assert.throws(
      () => transitionDelivery26({ id: "t1", state: terminal }, next),
      Error,
    );
  }
}

// Self-transition is forbidden for every state
for (const state of allStates26) {
  assert.equal(mayTransition26(state, state), false);
  assert.throws(() => transitionDelivery26({ id: "s1", state }, state), Error);
}

// Forbidden transition throws an Error
assert.throws(
  () => transitionDelivery26({ id: "d2", state: "queued" }, "delivered"),
  Error,
);
assert.throws(
  () => transitionDelivery26({ id: "d3", state: "in_transit" }, "cancelled"),
  Error,
);

// Full happy path: queued -> packed -> in_transit -> delivered
const queued26: DeliveryRecord26 = { id: "d4", state: "queued" };
const packed26 = transitionDelivery26(queued26, "packed");
const inTransit26 = transitionDelivery26(packed26, "in_transit");
const delivered26 = transitionDelivery26(inTransit26, "delivered");
assert.deepEqual(delivered26, { id: "d4", state: "delivered" });

// Original record is not mutated, result is a new object
assert.deepEqual(queued26, { id: "d4", state: "queued" });
assert.deepEqual(packed26, { id: "d4", state: "packed" });
assert.notEqual(packed26, queued26);

// Original record stays untouched after a failed transition too
const failed26: DeliveryRecord26 = { id: "d5", state: "packed" };
assert.throws(() => transitionDelivery26(failed26, "queued"), Error);
assert.deepEqual(failed26, { id: "d5", state: "packed" });

// @ts-expect-error - Property 'cancelled' is missing in type, but required in type DeliveryTransitions26.
const incompleteTransitions26: DeliveryTransitions26 = {
  queued: [],
  packed: [],
  in_transit: [],
  delivered: [],
};
void incompleteTransitions26;

// @ts-expect-error - Argument of type '"lost"' is not assignable to parameter of type DeliveryState26.
assert.equal(mayTransition26("queued", "lost"), false);

// #endregion

// #region 27. Partial<Record> — перевизначення Feature Flags
/*
 * 1. Створи типи
 * type FlagName27 =
 *   | 'newCheckout' | 'searchV2' | 'dailyDigest';
 *
 * type FlagSettings27 = Record<FlagName27, boolean>;
 *
 * const DEFAULT_FLAGS_27: FlagSettings27 = {
 *   newCheckout: false,
 *   searchV2: true,
 *   dailyDigest: false
 * };
 *
 * 2. Реалізуй
 * type FlagOverrides27 = Partial<Record<FlagName27, boolean>>;
 *
 * function resolveFlags27(
 *   overrides: FlagOverrides27
 * ): FlagSettings27;
 *
 * 3. Правила виконання
 * Створи новий об'єкт зі значеннями DEFAULT_FLAGS_27 та перевизначеннями.
 * Ні defaults, ні overrides не змінюй.
 * Значення false — повноцінне перевизначення.
 *
 * 4. Приклад результату
 * resolveFlags27({searchV2:false,dailyDigest:true})
 * → {newCheckout:false,searchV2:false,dailyDigest:true}
 *
 * 5. Що протестувати
 * Порожні перевизначення, один/кілька прапорців, false поверх true, нове посилання,
 *   незмінність defaults і overrides, TypeScript-заборона невідомого прапорця.
 */

type FlagName27 = "newCheckout" | "searchV2" | "dailyDigest";

type FlagSettings27 = Record<FlagName27, boolean>;

const DEFAULT_FLAGS_27: FlagSettings27 = {
  newCheckout: false,
  searchV2: true,
  dailyDigest: false,
};

type FlagOverrides27 = Partial<Record<FlagName27, boolean>>;

function resolveFlags27(overrides: FlagOverrides27): FlagSettings27 {
  return {
    newCheckout: overrides.newCheckout ?? DEFAULT_FLAGS_27.newCheckout,
    searchV2: overrides.searchV2 ?? DEFAULT_FLAGS_27.searchV2,
    dailyDigest: overrides.dailyDigest ?? DEFAULT_FLAGS_27.dailyDigest,
  };
}

// Snapshot of the defaults to verify they are never mutated
const defaultsSnapshot27 = structuredClone(DEFAULT_FLAGS_27);

// Example from the task
assert.deepEqual(resolveFlags27({ searchV2: false, dailyDigest: true }), {
  newCheckout: false,
  searchV2: false,
  dailyDigest: true,
});

// Empty overrides -> exactly the defaults, but a new object
const empty27 = resolveFlags27({});
assert.deepEqual(empty27, DEFAULT_FLAGS_27);
assert.notEqual(empty27, DEFAULT_FLAGS_27);

// One flag overridden, the rest come from defaults
assert.deepEqual(resolveFlags27({ newCheckout: true }), {
  newCheckout: true,
  searchV2: true,
  dailyDigest: false,
});

// All flags overridden
assert.deepEqual(
  resolveFlags27({ newCheckout: true, searchV2: false, dailyDigest: true }),
  { newCheckout: true, searchV2: false, dailyDigest: true },
);

// false over a true default is a real override (not ignored as falsy)
assert.equal(resolveFlags27({ searchV2: false }).searchV2, false);

// true over a false default
assert.equal(resolveFlags27({ dailyDigest: true }).dailyDigest, true);

// Overriding with the same value as the default changes nothing
assert.deepEqual(resolveFlags27({ searchV2: true }), DEFAULT_FLAGS_27);

// Explicit undefined falls back to the default (a plain spread would leak undefined)
assert.equal(resolveFlags27({ searchV2: undefined }).searchV2, true);

// Result always contains every flag as a boolean
const allKeys27 = resolveFlags27({ dailyDigest: true });
assert.deepEqual(Object.keys(allKeys27).sort(), [
  "dailyDigest",
  "newCheckout",
  "searchV2",
]);
for (const value of Object.values(allKeys27)) {
  assert.equal(typeof value, "boolean");
}

// Overrides object is not mutated and is not returned as is
const overrides27: FlagOverrides27 = { newCheckout: true };
const resolved27 = resolveFlags27(overrides27);
assert.deepEqual(overrides27, { newCheckout: true });
assert.notEqual(resolved27, overrides27);

// Mutating the result does not leak into defaults or the next call
resolved27.searchV2 = false;
assert.deepEqual(DEFAULT_FLAGS_27, defaultsSnapshot27);
assert.equal(resolveFlags27({}).searchV2, true);

// Works with frozen inputs (proves nothing is written into overrides)
assert.deepEqual(resolveFlags27(Object.freeze({ dailyDigest: true })), {
  newCheckout: false,
  searchV2: true,
  dailyDigest: true,
});

// Defaults are untouched after all the calls above
assert.deepEqual(DEFAULT_FLAGS_27, defaultsSnapshot27);

// @ts-expect-error - Object literal may only specify known properties, and 'darkMode' does not exist in type FlagOverrides27.
resolveFlags27({ darkMode: true });

// @ts-expect-error - Type 'string' is not assignable to type 'boolean'.
resolveFlags27({ searchV2: "yes" });

// @ts-expect-error - Property 'dailyDigest' is missing in type, but required in type FlagSettings27.
const incompleteDefaults27: FlagSettings27 = {
  newCheckout: false,
  searchV2: true,
};
void incompleteDefaults27;

// #endregion

// #region 28. Record + Readonly — система прав доступу
/*
 * 1. Створи типи
 * type TeamRole28 = 'owner' | 'agent' | 'observer';
 * type Permission28 =
 *   'tickets.read' | 'tickets.reply' | 'tickets.close';
 *
 * 2. Реалізуй
 * type RoleAccess28 = Record<
 *   TeamRole28,
 *   Readonly<Record<Permission28, boolean>>
 * >;
 *
 * const ROLE_ACCESS_28: RoleAccess28 = ...;
 *
 * function canPerform28(
 *   role: TeamRole28,
 *   permission: Permission28
 * ): boolean;
 *
 * 3. Правила виконання
 * owner має всі дозволи;
 * agent — read/reply, але не close;
 * observer — лише read.
 * canPerform28 повертає boolean із таблиці.
 * Readonly забороняє змінювати прапорці на рівні TypeScript.
 * Object.freeze не потрібний.
 *
 * 4. Приклад результату
 * canPerform28('owner','tickets.close') → true
 * canPerform28('agent','tickets.close') → false
 * canPerform28('observer','tickets.reply') → false
 *
 * 5. Що протестувати
 * 3 ролі × 3 дозволи, неправильна роль/permission через @ts-expect-error,
 *   заборона переприсвоювати readonly-прапорець, відсутній ключ Record.
 */

type TeamRole28 = "owner" | "agent" | "observer";
type Permission28 = "tickets.read" | "tickets.reply" | "tickets.close";

type RoleAccess28 = Record<TeamRole28, Readonly<Record<Permission28, boolean>>>;

const ROLE_ACCESS_28: RoleAccess28 = {
  owner: {
    "tickets.read": true,
    "tickets.reply": true,
    "tickets.close": true,
  },
  agent: {
    "tickets.read": true,
    "tickets.reply": true,
    "tickets.close": false,
  },
  observer: {
    "tickets.read": true,
    "tickets.reply": false,
    "tickets.close": false,
  },
};

function canPerform28(role: TeamRole28, permission: Permission28) {
  return ROLE_ACCESS_28[role][permission];
}

assert.equal(canPerform28("owner", "tickets.close"), true);
assert.equal(canPerform28("agent", "tickets.close"), false);
assert.equal(canPerform28("observer", "tickets.reply"), false);

// Full matrix: 3 roles × 3 permissions
const expectedAccess28: RoleAccess28 = {
  owner: { "tickets.read": true, "tickets.reply": true, "tickets.close": true },
  agent: {
    "tickets.read": true,
    "tickets.reply": true,
    "tickets.close": false,
  },
  observer: {
    "tickets.read": true,
    "tickets.reply": false,
    "tickets.close": false,
  },
};
const allRoles28: readonly TeamRole28[] = ["owner", "agent", "observer"];
const allPermissions28: readonly Permission28[] = [
  "tickets.read",
  "tickets.reply",
  "tickets.close",
];

for (const role of allRoles28) {
  for (const permission of allPermissions28) {
    const expected = expectedAccess28[role][permission];
    const actual = canPerform28(role, permission);
    assert.equal(typeof actual, "boolean");
    assert.equal(
      actual,
      expected,
      `${role} / ${permission} should be ${expected ? "allowed" : "denied"}`,
    );
  }
}

// The table itself matches the rules (no extra roles or permissions)
assert.deepEqual(ROLE_ACCESS_28, expectedAccess28);

// Permissions are cumulative: owner ⊇ agent ⊇ observer
for (const permission of allPermissions28) {
  if (canPerform28("observer", permission)) {
    assert.equal(canPerform28("agent", permission), true);
  }
  if (canPerform28("agent", permission)) {
    assert.equal(canPerform28("owner", permission), true);
  }
}

// @ts-expect-error - Argument of type '"admin"' is not assignable to parameter of type TeamRole28.
void (() => canPerform28("admin", "tickets.read"));

// @ts-expect-error - Argument of type '"tickets.delete"' is not assignable to parameter of type Permission28.
void (() => canPerform28("owner", "tickets.delete"));

// Never called: the readonly check is compile-time only, the table is not frozen
const tryMutateFlag28 = () => {
  // @ts-expect-error - Cannot assign to 'tickets.close' because it is a read-only property.
  ROLE_ACCESS_28.agent["tickets.close"] = true;
};
void tryMutateFlag28;

// @ts-expect-error - Property 'observer' is missing in type, but required in type RoleAccess28.
const missingRole28: RoleAccess28 = {
  owner: { "tickets.read": true, "tickets.reply": true, "tickets.close": true },
  agent: {
    "tickets.read": true,
    "tickets.reply": true,
    "tickets.close": false,
  },
};
void missingRole28;

const missingPermission28: RoleAccess28 = {
  owner: { "tickets.read": true, "tickets.reply": true, "tickets.close": true },
  agent: {
    "tickets.read": true,
    "tickets.reply": true,
    "tickets.close": false,
  },
  // @ts-expect-error - Property 'tickets.close' is missing in type, but required in type Readonly<Record<Permission28, boolean>>.
  observer: { "tickets.read": true, "tickets.reply": false },
};
void missingPermission28;

// #endregion

// #region 29. Record + вкладений Partial — шаблони повідомлень
/*
 * 1. Створи типи
 * type Locale29 = 'uk' | 'en' | 'pl';
 * type EmailTemplate29 = {
 *   subject: string;
 *   body: string;
 * };
 *
 * 2. Реалізуй
 * type Templates29 = Record<Locale29, EmailTemplate29>;
 * type TemplateOverrides29 = Partial<
 *   Record<Locale29, Partial<EmailTemplate29>>
 * >;
 *
 * const BASE_TEMPLATES_29: Templates29 = ...;
 *
 * function resolveTemplate29(
 *   locale: Locale29,
 *   overrides: TemplateOverrides29
 * ): EmailTemplate29;
 *
 * 3. Правила виконання
 * Створи базові subject/body для uk, en, pl.
 * Перевизначення може вказувати лише окрему мову і лише її subject/body.
 * Залишай базові значення для не переданих полів.
 * Поверни новий шаблон, не змінюючи базову таблицю.
 * Підстановок змінних у рядки не потрібно.
 *
 * 4. Приклад результату
 * BASE_TEMPLATES_29.uk={subject:'Вітаємо',body:'Ваш акаунт готовий'}
 * resolveTemplate29('uk',{uk:{subject:'Привіт'}})
 * → {subject:'Привіт',body:'Ваш акаунт готовий'}
 *
 * 5. Що протестувати
 * Три мови, зміна одного/двох полів, відсутні overrides, незмінність базових шаблонів,
 *   невідома мова/поле через TypeScript.
 */

type Locale29 = "uk" | "en" | "pl";
type EmailTemplate29 = {
  subject: string;
  body: string;
};

type Templates29 = Record<Locale29, EmailTemplate29>;
type TemplateOverrides29 = Partial<Record<Locale29, Partial<EmailTemplate29>>>;

const BASE_TEMPLATES_29: Templates29 = {
  uk: {
    subject: "Вітаємо",
    body: "Ваш акаунт готовий",
  },
  en: {
    subject: "subjectEN",
    body: "bodyEN",
  },
  pl: {
    subject: "subjectPL",
    body: "bodyPL",
  },
};

function resolveTemplate29(
  locale: Locale29,
  overrides: TemplateOverrides29,
): EmailTemplate29 {
  const override = overrides[locale];

  if (!override) {
    return {
      subject: BASE_TEMPLATES_29[locale].subject,
      body: BASE_TEMPLATES_29[locale].body,
    };
  }

  return {
    subject: override.subject ?? BASE_TEMPLATES_29[locale].subject,
    body: override.body ?? BASE_TEMPLATES_29[locale].body,
  };
}

// Snapshot of the base table to verify it is never mutated
const baseSnapshot29 = structuredClone(BASE_TEMPLATES_29);
const allLocales29: readonly Locale29[] = ["uk", "en", "pl"];

// Base templates exist for every locale and are non-empty
assert.deepEqual(Object.keys(BASE_TEMPLATES_29).sort(), ["en", "pl", "uk"]);
for (const locale of allLocales29) {
  assert.ok(BASE_TEMPLATES_29[locale].subject.length > 0, `${locale} subject`);
  assert.ok(BASE_TEMPLATES_29[locale].body.length > 0, `${locale} body`);
}
assert.deepEqual(BASE_TEMPLATES_29.uk, {
  subject: "Вітаємо",
  body: "Ваш акаунт готовий",
});

// Example from the task
assert.deepEqual(resolveTemplate29("uk", { uk: { subject: "Привіт" } }), {
  subject: "Привіт",
  body: "Ваш акаунт готовий",
});

// Empty overrides -> base template for every locale, as a new object
for (const locale of allLocales29) {
  const resolved = resolveTemplate29(locale, {});
  assert.deepEqual(resolved, BASE_TEMPLATES_29[locale]);
  assert.notEqual(resolved, BASE_TEMPLATES_29[locale]);
}

// Overrides only for another locale -> base template
assert.deepEqual(
  resolveTemplate29("en", { uk: { subject: "Привіт" } }),
  BASE_TEMPLATES_29.en,
);

// Only body overridden, subject comes from base
assert.deepEqual(resolveTemplate29("en", { en: { body: "New body" } }), {
  subject: BASE_TEMPLATES_29.en.subject,
  body: "New body",
});

// Both fields overridden
assert.deepEqual(
  resolveTemplate29("pl", { pl: { subject: "Cześć", body: "Konto gotowe" } }),
  { subject: "Cześć", body: "Konto gotowe" },
);

// Empty locale override object -> base template
assert.deepEqual(resolveTemplate29("pl", { pl: {} }), BASE_TEMPLATES_29.pl);

// Several locales in one overrides object: each locale takes only its own
const multiOverrides29: TemplateOverrides29 = {
  uk: { subject: "UK subject" },
  en: { body: "EN body" },
};
for (const locale of allLocales29) {
  assert.deepEqual(resolveTemplate29(locale, multiOverrides29), {
    subject:
      multiOverrides29[locale]?.subject ?? BASE_TEMPLATES_29[locale].subject,
    body: multiOverrides29[locale]?.body ?? BASE_TEMPLATES_29[locale].body,
  });
}

// Empty string is a real override, not a fallback to base
assert.equal(resolveTemplate29("uk", { uk: { subject: "" } }).subject, "");

// Overrides object is not mutated and its nested object is not returned as is
const ukOverride29 = { subject: "Привіт", body: "Тіло" };
const overrides29: TemplateOverrides29 = { uk: ukOverride29 };
const resolved29 = resolveTemplate29("uk", overrides29);
assert.deepEqual(overrides29, { uk: { subject: "Привіт", body: "Тіло" } });
assert.notEqual(resolved29, ukOverride29);

// Mutating the result does not leak into the base table or the next call
const plain29 = resolveTemplate29("uk", {});
plain29.subject = "Changed";
assert.equal(resolveTemplate29("uk", {}).subject, "Вітаємо");

// Base table is untouched after all the calls above
assert.deepEqual(BASE_TEMPLATES_29, baseSnapshot29);

// @ts-expect-error - Argument of type '"de"' is not assignable to parameter of type Locale29.
void (() => resolveTemplate29("de", {}));

// @ts-expect-error - Object literal may only specify known properties, and 'de' does not exist in type TemplateOverrides29.
void (() => resolveTemplate29("uk", { de: { subject: "Hallo" } }));

// @ts-expect-error - Object literal may only specify known properties, and 'title' does not exist in type Partial<EmailTemplate29>.
void (() => resolveTemplate29("uk", { uk: { title: "Привіт" } }));

// @ts-expect-error - Type 'number' is not assignable to type 'string'.
void (() => resolveTemplate29("uk", { uk: { subject: 42 } }));

// @ts-expect-error - Property 'pl' is missing in type, but required in type Templates29.
const missingLocale29: Templates29 = {
  uk: { subject: "a", body: "b" },
  en: { subject: "a", body: "b" },
};
void missingLocale29;

const missingField29: Templates29 = {
  uk: { subject: "a", body: "b" },
  en: { subject: "a", body: "b" },
  // @ts-expect-error - Property 'body' is missing in type, but required in type EmailTemplate29.
  pl: { subject: "a" },
};
void missingField29;

// #endregion

// #region 30. Record + Pick — калькулятор вартості замовлення
/*
 * 1. Створи типи
 * type PricingZone30 = 'zoneA' | 'zoneB' | 'zoneC';
 * type ChargePolicy30 = {
 *   feePercent: number;
 *   flatFee: number;
 * };
 * type CheckoutLine30 = {
 *   id: string;
 *   subtotal: number;
 *   zone: PricingZone30;
 *   internalCost: number;
 * };
 *
 * 2. Реалізуй
 * type PublicQuote30 = Pick<CheckoutLine30, 'id' | 'zone'> & {
 *   total: number;
 * };
 * const CHARGE_POLICIES_30:
 *   Record<PricingZone30, ChargePolicy30> = ...;
 *
 * function quoteCheckout30(
 *   line: CheckoutLine30
 * ): PublicQuote30;
 *
 * 3. Правила виконання
 * Тарифи: zoneA — 10% + 2;
 * zoneB — 5% + 0;
 * zoneC — 0% + 3.
 * Формула total = subtotal + subtotal*feePercent/100 + flatFee.
 * Поверни лише id, zone, total.
 * internalCost не включай.
 * Вибирай суми з точними результатами, без округлення.
 *
 * 4. Приклад результату
 * {id:'c1',subtotal:100,zone:'zoneA',internalCost:40}
 * → {id:'c1',zone:'zoneA',total:112}
 *
 * 5. Що протестувати
 * Усі зони, subtotal=0, правильний total, незмінність входу, відсутність internalCost,
 *   повна таблиця тарифів через Record.
 */

type PricingZone30 = "zoneA" | "zoneB" | "zoneC";
type ChargePolicy30 = {
  feePercent: number;
  flatFee: number;
};
type CheckoutLine30 = {
  id: string;
  subtotal: number;
  zone: PricingZone30;
  internalCost: number;
};

type PublicQuote30 = Pick<CheckoutLine30, "id" | "zone"> & {
  total: number;
};

const CHARGE_POLICIES_30: Record<PricingZone30, ChargePolicy30> = {
  zoneA: {
    feePercent: 10,
    flatFee: 2,
  },
  zoneB: {
    feePercent: 5,
    flatFee: 0,
  },
  zoneC: {
    feePercent: 0,
    flatFee: 3,
  },
};

function quoteCheckout30(line: CheckoutLine30): PublicQuote30 {
  const CHARGE_POLICY = CHARGE_POLICIES_30[line.zone];

  const total =
    line.subtotal +
    (line.subtotal * CHARGE_POLICY.feePercent) / 100 +
    CHARGE_POLICY.flatFee;

  return {
    id: line.id,
    zone: line.zone,
    total,
  };
}

// Full tariff table: every zone is present with the exact rates
assert.deepEqual(CHARGE_POLICIES_30, {
  zoneA: { feePercent: 10, flatFee: 2 },
  zoneB: { feePercent: 5, flatFee: 0 },
  zoneC: { feePercent: 0, flatFee: 3 },
});
assert.deepEqual(Object.keys(CHARGE_POLICIES_30).sort(), [
  "zoneA",
  "zoneB",
  "zoneC",
]);

// Example from the task
assert.deepEqual(
  quoteCheckout30({ id: "c1", subtotal: 100, zone: "zoneA", internalCost: 40 }),
  { id: "c1", zone: "zoneA", total: 112 },
);

// All zones with exact (no rounding) totals
const cases30: readonly [PricingZone30, number, number][] = [
  // zoneA: +10% +2
  ["zoneA", 200, 222],
  ["zoneA", 50, 57],
  // zoneB: +5% +0
  ["zoneB", 100, 105],
  ["zoneB", 40, 42],
  // zoneC: +0% +3
  ["zoneC", 100, 103],
  ["zoneC", 7, 10],
];
for (const [zone, subtotal, expectedTotal] of cases30) {
  assert.deepEqual(
    quoteCheckout30({ id: "x", subtotal, zone, internalCost: 1 }),
    { id: "x", zone, total: expectedTotal },
    `${zone}: ${subtotal} -> ${expectedTotal}`,
  );
}

// subtotal = 0 -> only the flat fee remains
assert.equal(
  quoteCheckout30({ id: "z1", subtotal: 0, zone: "zoneA", internalCost: 0 })
    .total,
  2,
);
assert.equal(
  quoteCheckout30({ id: "z2", subtotal: 0, zone: "zoneB", internalCost: 0 })
    .total,
  0,
);
assert.equal(
  quoteCheckout30({ id: "z3", subtotal: 0, zone: "zoneC", internalCost: 0 })
    .total,
  3,
);

// internalCost does not affect the total
assert.equal(
  quoteCheckout30({ id: "i1", subtotal: 100, zone: "zoneB", internalCost: 0 })
    .total,
  quoteCheckout30({ id: "i2", subtotal: 100, zone: "zoneB", internalCost: 999 })
    .total,
);

// Result contains only id, zone, total — internalCost and subtotal are gone
const quote30 = quoteCheckout30({
  id: "c2",
  subtotal: 100,
  zone: "zoneC",
  internalCost: 70,
});
assert.deepEqual(Object.keys(quote30).sort(), ["id", "total", "zone"]);
assert.equal("internalCost" in quote30, false);
assert.equal("subtotal" in quote30, false);

// Input line is not mutated and is not returned as is (works with a frozen input)
const line30: CheckoutLine30 = Object.freeze({
  id: "c3",
  subtotal: 200,
  zone: "zoneA",
  internalCost: 50,
});
const lineQuote30 = quoteCheckout30(line30);
assert.deepEqual(line30, {
  id: "c3",
  subtotal: 200,
  zone: "zoneA",
  internalCost: 50,
});
assert.notEqual(lineQuote30, line30);
assert.deepEqual(lineQuote30, { id: "c3", zone: "zoneA", total: 222 });

// Tariff table is not changed by the calls above
assert.deepEqual(CHARGE_POLICIES_30.zoneA, { feePercent: 10, flatFee: 2 });

// @ts-expect-error - Property 'internalCost' does not exist on type PublicQuote30.
void quote30.internalCost;

const leakyQuote30: PublicQuote30 = {
  id: "q",
  zone: "zoneA",
  total: 1,
  // @ts-expect-error - Object literal may only specify known properties, and 'internalCost' does not exist in type PublicQuote30.
  internalCost: 1,
};
void leakyQuote30;

void (() =>
  quoteCheckout30({
    id: "u",
    subtotal: 1,
    // @ts-expect-error - Type '"zoneD"' is not assignable to type PricingZone30.
    zone: "zoneD",
    internalCost: 0,
  }));

// @ts-expect-error - Property 'internalCost' is missing in type, but required in type CheckoutLine30.
void (() => quoteCheckout30({ id: "m", subtotal: 1, zone: "zoneA" }));

// @ts-expect-error - Property 'zoneC' is missing in type, but required in type Record<PricingZone30, ChargePolicy30>.
const incompletePolicies30: Record<PricingZone30, ChargePolicy30> = {
  zoneA: { feePercent: 10, flatFee: 2 },
  zoneB: { feePercent: 5, flatFee: 0 },
};
void incompletePolicies30;

// #endregion
