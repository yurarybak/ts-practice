import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 2 — Backend-практика

// #region 6. Валютні курси
/*
 * Середня · satisfies, Record, validation
 *
 * Мета
 * Використати satisfies із повною таблицею валют і правильно обробляти граничні числові значення.
 *
 * 1. Контракт
 * type Currency06 = "UAH" | "USD" | "EUR";
 * type CurrencyRates06 = Record<Currency06, number>;
 * Створи CURRENCY_RATES_06 через satisfies CurrencyRates06, без as const.
 *
 * Валюта  Умовний навчальний курс до гривні
 * UAH     1
 * USD     42
 * EUR     46
 *
 * 2. Функція
 * function convertToUah06(amount: number, currency: Currency06): number {
 *   // твоя реалізація
 * }
 * Правила:
 *
 * Результат = amount * rate.
 * Якщо amount від'ємне, NaN або нескінченне — кидай Error.
 * 0 — допустима сума.
 * Округлення не потрібне.
 *
 * 3. Очікувана поведінка
 * convertToUah06(10, "USD");  // 420
 * convertToUah06(5, "EUR");   // 230
 * convertToUah06(100, "UAH"); // 100
 *
 * 4. Перевірки
 * Всі три валюти, нуль, дробова сума.
 * Від'ємна сума, NaN, Infinity, -Infinity кидають помилку.
 * Невідома валюта не компілюється.
 * Пропущена валюта в Record не компілюється.
 * Значення курсу "42" замість 42 не компілюється.
 */

type Currency06 = "UAH" | "USD" | "EUR";
type CurrencyRates06 = Record<Currency06, number>;

const CURRENCY_RATES_06 = {
  UAH: 1,
  USD: 42,
  EUR: 46,
} satisfies CurrencyRates06;

function convertToUah06(amount: number, currency: Currency06): number {
  if (amount < 0 || !isFinite(amount)) {
    throw new Error("Invalid amount");
  }
  return amount * CURRENCY_RATES_06[currency];
}

// All three currencies
assert.equal(convertToUah06(10, "USD"), 420);
assert.equal(convertToUah06(5, "EUR"), 230);
assert.equal(convertToUah06(100, "UAH"), 100);

// Zero is a valid amount
assert.equal(convertToUah06(0, "UAH"), 0);
assert.equal(convertToUah06(0, "USD"), 0);
assert.equal(convertToUah06(0, "EUR"), 0);

// Fractional amounts, no rounding
assert.equal(convertToUah06(2.5, "USD"), 105);
assert.equal(convertToUah06(0.5, "EUR"), 23);
assert.equal(convertToUah06(12.75, "UAH"), 12.75);

// Negative, NaN and infinite amounts throw
const invalidAmounts06 = [-1, -0.01, NaN, Infinity, -Infinity];
for (const amount of invalidAmounts06) {
  assert.throws(() => convertToUah06(amount, "USD"), Error, `${amount} must throw`);
}

// Without as const the rates stay number, not the literal 42
const otherUsdRate06: typeof CURRENCY_RATES_06.USD = 43;
void otherUsdRate06;

// @ts-expect-error - "GBP" is not a Currency06
const unknownCurrency06 = convertToUah06(1, "GBP");
void unknownCurrency06;

const missingCurrency06 = {
  UAH: 1,
  USD: 42,
  // @ts-expect-error - EUR is missing
} satisfies CurrencyRates06;
void missingCurrency06;

const stringRate06 = {
  UAH: 1,
  // @ts-expect-error - a rate must be a number, not a string
  USD: "42",
  EUR: 46,
} satisfies CurrencyRates06;
void stringRate06;

// #endregion

// #region 7. HTTP-методи та Type Guards
/*
 * Середня · as const, tuple, type guard
 *
 * Мета
 * Зв'язати readonly tuple, Union Type та перевірки зовнішніх значень.
 *
 * 1. Дані та тип
 * const API_METHODS_07 = ["GET", "POST", "PATCH", "DELETE"] as const;
 * type ApiMethod07 = /* через typeof API_METHODS_07 *\/;
 *
 * 2. Функції
 * function isApiMethod07(value: unknown): value is ApiMethod07 {
 *   // твоя реалізація
 * }
 *
 * function isWriteMethod07(method: ApiMethod07): boolean {
 *   // твоя реалізація
 * }
 * isApiMethod07 повертає true лише для чотирьох точних рядків.
 * isWriteMethod07 за правилами цієї вправи повертає false для GET і true для POST, PATCH, DELETE.
 *
 * 3. Приклади
 * isApiMethod07("GET");       // true
 * isApiMethod07("OPTIONS");   // false
 * isApiMethod07(100);         // false
 *
 * isWriteMethod07("GET");     // false
 * isWriteMethod07("PATCH");   // true
 *
 * 4. Перевірки
 * Усі 4 методи дають true у першій функції.
 * OPTIONS, null, undefined, число, lowercase "get" дають false.
 * Правильні результати для кожного з чотирьох методів у другій функції.
 * Type Guard звужує unknown до ApiMethod07.
 * Tuple не дозволяє push() або заміну його елементів.
 */

const API_METHODS_07 = ["GET", "POST", "PATCH", "DELETE"] as const;
type ApiMethod07 = (typeof API_METHODS_07)[number];

function isApiMethod07(value: unknown): value is ApiMethod07 {
  return (
    typeof value === "string" && API_METHODS_07.includes(value as ApiMethod07)
  );
}

function isWriteMethod07(method: ApiMethod07): boolean {
  return method !== "GET";
}

// All 4 methods pass the guard
assert.equal(isApiMethod07("GET"), true);
assert.equal(isApiMethod07("POST"), true);
assert.equal(isApiMethod07("PATCH"), true);
assert.equal(isApiMethod07("DELETE"), true);

// Anything else does not
const invalidMethods07: unknown[] = [
  "OPTIONS",
  "get",
  "Post",
  " GET",
  "",
  null,
  undefined,
  100,
  {},
  ["GET"],
];
for (const value of invalidMethods07) {
  assert.equal(isApiMethod07(value), false, `${String(value)} is not a method`);
}

// Write methods
assert.equal(isWriteMethod07("GET"), false);
assert.equal(isWriteMethod07("POST"), true);
assert.equal(isWriteMethod07("PATCH"), true);
assert.equal(isWriteMethod07("DELETE"), true);

// The guard narrows unknown to ApiMethod07
const externalMethod07 = JSON.parse('"PATCH"') as unknown;

// @ts-expect-error - without the guard, unknown is not assignable to ApiMethod07
const unguardedMethod07: ApiMethod07 = externalMethod07;
void unguardedMethod07;

if (isApiMethod07(externalMethod07)) {
  assert.equal(isWriteMethod07(externalMethod07), true);
} else {
  assert.fail("'PATCH' must pass isApiMethod07");
}

// @ts-expect-error - "OPTIONS" is not a member of ApiMethod07
const optionsMethod07: ApiMethod07 = "OPTIONS";
void optionsMethod07;

// Never called: it would mutate the tuple at runtime
function compileTimeChecks07(): void {
  // @ts-expect-error - a readonly tuple has no push()
  API_METHODS_07.push("OPTIONS");

  // @ts-expect-error - tuple elements are readonly
  API_METHODS_07[0] = "POST";
}
void compileTimeChecks07;

// #endregion

// #region 8. Шаблони повідомлень
/*
 * Середня · as const, satisfies, Record, copy
 *
 * Мета
 * Створити валідовану статичну таблицю повідомлень і повертати незалежну копію шаблону.
 *
 * 1. Типи
 * type NotificationCode08 = "welcome" | "passwordReset" | "orderShipped";
 *
 * type NotificationTemplate08 = {
 *   subject: string;
 *   body: string;
 *   channel: "email" | "sms";
 * };
 *
 * 2. Таблиця
 * Створи NOTIFICATION_TEMPLATES_08 з такими точними даними:
 *
 * Код            subject         body                      channel
 * welcome        Welcome         Your account is ready     email
 * passwordReset  Reset password  Follow the reset link     email
 * orderShipped   Order shipped   Your order is on its way  sms
 * Використай:
 *
 * as const satisfies Record<NotificationCode08, NotificationTemplate08>
 *
 * 3. Функція
 * function getNotificationTemplate08(
 *   code: NotificationCode08,
 * ): NotificationTemplate08 {
 *   // твоя реалізація
 * }
 * Функція повинна повертати новий JavaScript-об'єкт, а не пряме посилання на константу.
 * У вкладені об'єкти заглиблюватися не потрібно — поля шаблонів примітивні.
 *
 * 4. Очікувана поведінка
 * getNotificationTemplate08("welcome");
 * // {subject: "Welcome", body: "Your account is ready", channel: "email"}
 *
 * 5. Перевірки
 * Правильні дані для кожного з трьох шаблонів.
 * Кожен виклик повертає нове посилання (assert.notStrictEqual).
 * Мутація отриманої копії не змінює константу.
 * Неправильний channel, зайвий чи відсутній ключ у Registry не компілюються.
 * Поля NOTIFICATION_TEMPLATES_08 readonly на рівні TypeScript.
 */

type NotificationCode08 = "welcome" | "passwordReset" | "orderShipped";
type NotificationTemplate08 = {
  subject: string;
  body: string;
  channel: "email" | "sms";
};

const NOTIFICATION_TEMPLATES_08 = {
  welcome: {
    subject: "Welcome",
    body: "Your account is ready",
    channel: "email",
  },
  passwordReset: {
    subject: "Reset password",
    body: "Follow the reset link",
    channel: "email",
  },
  orderShipped: {
    subject: "Order shipped",
    body: "Your order is on its way",
    channel: "sms",
  },
} as const satisfies Record<NotificationCode08, NotificationTemplate08>;

function getNotificationTemplate08(
  code: NotificationCode08,
): NotificationTemplate08 {
  return {
    ...NOTIFICATION_TEMPLATES_08[code],
  };
}

// Correct data for each of the three templates
assert.deepEqual(getNotificationTemplate08("welcome"), {
  subject: "Welcome",
  body: "Your account is ready",
  channel: "email",
});
assert.deepEqual(getNotificationTemplate08("passwordReset"), {
  subject: "Reset password",
  body: "Follow the reset link",
  channel: "email",
});
assert.deepEqual(getNotificationTemplate08("orderShipped"), {
  subject: "Order shipped",
  body: "Your order is on its way",
  channel: "sms",
});

// Every call returns a new object, not the constant itself
const codes08: NotificationCode08[] = ["welcome", "passwordReset", "orderShipped"];
for (const code of codes08) {
  const first = getNotificationTemplate08(code);
  const second = getNotificationTemplate08(code);
  assert.notStrictEqual(first, second, `${code}: two calls share an object`);
  assert.notStrictEqual(first, NOTIFICATION_TEMPLATES_08[code], `${code}: returns the constant`);
}

// Mutating the copy does not change the constant
const welcomeCopy08 = getNotificationTemplate08("welcome");
welcomeCopy08.subject = "Changed";
welcomeCopy08.body = "Changed body";
welcomeCopy08.channel = "sms";
assert.deepEqual(NOTIFICATION_TEMPLATES_08.welcome, {
  subject: "Welcome",
  body: "Your account is ready",
  channel: "email",
});
assert.equal(getNotificationTemplate08("welcome").subject, "Welcome");

// Compile-time: the registry contract
const anyTemplate08: NotificationTemplate08 = {
  subject: "Subject",
  body: "Body",
  channel: "email",
};

const wrongChannel08 = {
  welcome: anyTemplate08,
  passwordReset: anyTemplate08,
  orderShipped: {
    subject: "Order shipped",
    body: "Your order is on its way",
    // @ts-expect-error - "push" is not an allowed channel
    channel: "push",
  },
} as const satisfies Record<NotificationCode08, NotificationTemplate08>;
void wrongChannel08;

const extraCode08 = {
  welcome: anyTemplate08,
  passwordReset: anyTemplate08,
  orderShipped: anyTemplate08,
  // @ts-expect-error - newsletter is not a NotificationCode08
  newsletter: anyTemplate08,
} as const satisfies Record<NotificationCode08, NotificationTemplate08>;
void extraCode08;

const missingCode08 = {
  welcome: anyTemplate08,
  passwordReset: anyTemplate08,
  // @ts-expect-error - orderShipped is missing
} as const satisfies Record<NotificationCode08, NotificationTemplate08>;
void missingCode08;

// Never called: it would mutate the constant at runtime
function compileTimeChecks08(): void {
  // @ts-expect-error - as const makes nested fields readonly
  NOTIFICATION_TEMPLATES_08.welcome.subject = "Hi";

  // @ts-expect-error - as const makes top-level fields readonly
  NOTIFICATION_TEMPLATES_08.welcome = NOTIFICATION_TEMPLATES_08.passwordReset;
}
void compileTimeChecks08;

// #endregion

// #region 9. Порівняння способів типізації
/*
 * Поглиблена · satisfies, type inference, readonly
 *
 * Мета
 * Порівняти типи, які TypeScript отримує для анотації, satisfies і as const satisfies.
 *
 * 1. Контракт
 * type WorkerOptions09 = {
 *   mode: "local" | "remote";
 *   retries: number;
 *   enabled: boolean;
 * };
 *
 * 2. Три константи
 * Створи три окремі змінні з однаковими початковими значеннями:
 *
 * {
 *   mode: "local",
 *   retries: 3,
 *   enabled: true,
 * }
 * WORKER_ANNOTATED_09 — через : WorkerOptions09.
 * WORKER_SATISFIES_09 — через satisfies WorkerOptions09.
 * WORKER_CONST_09 — через as const satisfies WorkerOptions09.
 *
 * 3. Досліди типи
 * type AnnotatedMode09 = typeof WORKER_ANNOTATED_09.mode;
 * type SatisfiedMode09 = typeof WORKER_SATISFIES_09.mode;
 * type ConstRetries09 = typeof WORKER_CONST_09.retries;
 * Перевір типи через додаткові змінні та @ts-expect-error.
 * З'ясуй:
 *
 * Чому AnnotatedMode09 допускає більше ніж одне значення?
 * Чому SatisfiedMode09 може бути вужчим за анотований тип?
 * Де retries можна переприсвоїти, а де readonly це забороняє?
 * Чому ConstRetries09 є літеральним типом 3?
 *
 * 4. Обов'язкові тести та пояснення
 * Compile-time перевірки на всі три варіанти.
 * Явне порівняння типів mode, retries, enabled.
 * Перевірка заборони мутації WORKER_CONST_09.
 * Письмове пояснення різниці між перевіркою контракту, типом змінної та const assertion.
 * Примітка: satisfies може впливати на контекстне виведення типів.
 * Перевір результат реальним компілятором у своєму tsconfig, а не припускай, що кожне значення
 *   обов'язково розширюється.
 */

type WorkerOptions09 = {
  mode: "local" | "remote";
  retries: number;
  enabled: boolean;
};

const WORKER_ANNOTATED_09: WorkerOptions09 = {
  mode: "local",
  retries: 3,
  enabled: true,
};

const WORKER_SATISFIES_09 = {
  mode: "local",
  retries: 3,
  enabled: true,
} satisfies WorkerOptions09;

const WORKER_CONST_09 = {
  mode: "local",
  retries: 3,
  enabled: true,
} as const satisfies WorkerOptions09;

// The same values at runtime
assert.deepEqual(WORKER_ANNOTATED_09, { mode: "local", retries: 3, enabled: true });
assert.deepEqual(WORKER_SATISFIES_09, WORKER_ANNOTATED_09);
assert.deepEqual(WORKER_CONST_09, WORKER_ANNOTATED_09);

// The types from the prompt
type AnnotatedMode09 = typeof WORKER_ANNOTATED_09.mode;
type SatisfiedMode09 = typeof WORKER_SATISFIES_09.mode;
type ConstRetries09 = typeof WORKER_CONST_09.retries;

// true only when A and B are exactly the same type
type IsEqual09<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

// Explicit comparison of mode, retries and enabled in all three variants.
// Each line compiles only if the comparison result is exactly `true`.
const typeChecks09: [
  // Annotation: the variable gets the contract type, the literals are lost
  IsEqual09<AnnotatedMode09, "local" | "remote">,
  IsEqual09<typeof WORKER_ANNOTATED_09.retries, number>,
  IsEqual09<typeof WORKER_ANNOTATED_09.enabled, boolean>,
  // satisfies: the type is inferred from the value; a literal survives where
  // the contract has a literal union (mode, enabled), and widens to number
  IsEqual09<SatisfiedMode09, "local">,
  IsEqual09<typeof WORKER_SATISFIES_09.retries, number>,
  IsEqual09<typeof WORKER_SATISFIES_09.enabled, true>,
  // as const satisfies: every field is a readonly literal
  IsEqual09<typeof WORKER_CONST_09.mode, "local">,
  IsEqual09<ConstRetries09, 3>,
  IsEqual09<typeof WORKER_CONST_09.enabled, true>,
] = [true, true, true, true, true, true, true, true, true];
void typeChecks09;

// @ts-expect-error - the annotated mode is not narrowed to "local"
const annotatedIsLocal09: IsEqual09<AnnotatedMode09, "local"> = true;
void annotatedIsLocal09;

// @ts-expect-error - without as const, retries is widened to number
const satisfiedRetriesIs3: IsEqual09<typeof WORKER_SATISFIES_09.retries, 3> = true;
void satisfiedRetriesIs3;

// Every variant still matches the contract
const contractChecks09: WorkerOptions09[] = [
  WORKER_ANNOTATED_09,
  WORKER_SATISFIES_09,
  WORKER_CONST_09,
];
assert.equal(contractChecks09.length, 3);

// Never called: these would mutate the constants at runtime
function compileTimeChecks09(): void {
  // Annotation: any value of the contract type is allowed
  WORKER_ANNOTATED_09.mode = "remote";
  WORKER_ANNOTATED_09.retries = 5;
  WORKER_ANNOTATED_09.enabled = false;
  // @ts-expect-error - "cloud" is not a mode of the contract
  WORKER_ANNOTATED_09.mode = "cloud";

  // satisfies: the fields are mutable, but only within the inferred type
  WORKER_SATISFIES_09.retries = 5;
  // @ts-expect-error - mode was inferred as "local", so "remote" does not fit
  WORKER_SATISFIES_09.mode = "remote";
  // @ts-expect-error - enabled was inferred as true, so false does not fit
  WORKER_SATISFIES_09.enabled = false;

  // as const satisfies: every field is readonly
  // @ts-expect-error - readonly mode
  WORKER_CONST_09.mode = "local";
  // @ts-expect-error - readonly retries
  WORKER_CONST_09.retries = 3;
  // @ts-expect-error - readonly enabled
  WORKER_CONST_09.enabled = true;
}
void compileTimeChecks09;

/*
 * Explanation
 *
 * Three different things are at play here:
 *
 * 1. Contract check: "does this value fit WorkerOptions09?"
 *    All three variants pass it. With the annotation and with satisfies, a wrong
 *    value (mode: "cloud", retries: "3", a missing or extra field) is a compile
 *    error in the same way.
 *
 * 2. Type of the variable: "what type does the rest of the code see?"
 *    This is where the variants differ:
 *    - `: WorkerOptions09` makes the contract the variable's type. TypeScript
 *      forgets what the value actually was, so `mode` is "local" | "remote",
 *      `retries` is number and `enabled` is boolean. That is why AnnotatedMode09
 *      allows more than one value: it is the declared type, not the value.
 *    - `satisfies WorkerOptions09` checks the contract but keeps the type
 *      inferred from the value. The contract is still used as a contextual type,
 *      so a literal stays literal where the contract expects a literal union:
 *      `mode` is "local" (the contract has "local" | "remote") and `enabled` is
 *      true (boolean is the union true | false). Where the contract expects plain
 *      number, the literal 3 widens to number. That is why SatisfiedMode09 is
 *      narrower than the annotated type.
 *
 * 3. Const assertion: "may this value ever change?"
 *    `as const` makes every field readonly and keeps every literal, so `retries`
 *    is 3, not number: a value that can never be reassigned has no reason to
 *    widen. That is why ConstRetries09 is the literal type 3. `satisfies` after
 *    it still checks the contract, which readonly literals fit.
 *
 * Reassigning fields:
 * - WORKER_ANNOTATED_09: any field may be set to any value of the contract.
 * - WORKER_SATISFIES_09: fields are mutable, but only within the inferred type:
 *   `retries = 5` works, while `mode = "remote"` and `enabled = false` do not,
 *   because their types are the literals "local" and true.
 * - WORKER_CONST_09: every field is readonly, so no assignment compiles.
 *
 * In short: the annotation decides the type, satisfies only checks it, and
 * as const freezes the inferred type into readonly literals.
 */

// #endregion

// #region 10. Мініпроєкт: API Registry
/*
 * Поглиблена · as const, satisfies, mapped types, rbac
 *
 * Мета
 * Створити типобезпечний Registry для API-маршрутів, де назва endpoint визначає точний шлях,
 *   а доступ задається через ролі.
 *
 * 1. Початкові типи
 * type ApiRole10 = "admin" | "editor" | "viewer";
 * type ApiAction10 = "read" | "write" | "delete";
 * type EndpointName10 = "users" | "articles" | "reports";
 *
 * type EndpointConfig10<K extends EndpointName10> = {
 *   path: `/api/${K}`;
 *   action: ApiAction10;
 *   allowedRoles: readonly ApiRole10[];
 * };
 *
 * 2. Mapped Type
 * Створи ApiRegistryConfig10 через Mapped Type, щоби кожен ключ K вимагав EndpointConfig10<K>.
 *
 * type ApiRegistryConfig10 = /* твоя реалізація *\/;
 * Завдяки цьому users.path має бути саме /api/users;
 * інший endpoint не підходить.
 *
 * 3. Конфігурація
 * Створи API_REGISTRY_10 із конструкцією as const satisfies ApiRegistryConfig10:
 *
 * Endpoint  path           action  allowedRoles
 * users     /api/users     delete  admin
 * articles  /api/articles  write   admin, editor
 * reports   /api/reports   read    admin, editor, viewer
 *
 * 4. Функції
 * function canAccessEndpoint10(
 *   role: ApiRole10,
 *   endpoint: EndpointName10,
 * ): boolean {
 *   // твоя реалізація
 * }
 *
 * function getEndpointPath10(
 *   endpoint: EndpointName10,
 * ): /* Union точних path із typeof API_REGISTRY_10 *\/ {
 *   // твоя реалізація
 * }
 * getEndpointPath10 має повертати точне значення зі статичної таблиці.
 * Тип результату отримуй із typeof — не дублюй шляхи вручну.
 *
 * 5. Очікувана поведінка
 * canAccessEndpoint10("admin", "users");    // true
 * canAccessEndpoint10("editor", "users");   // false
 * canAccessEndpoint10("editor", "articles");// true
 * canAccessEndpoint10("viewer", "reports"); // true
 * getEndpointPath10("articles");            // "/api/articles"
 *
 * 6. Перевірки
 * Усі 9 комбінацій доступу (3 ролі × 3 endpoint).
 * Кожен із 3 маршрутів повертається правильно.
 * Невідома роль й endpoint дають compile-time помилки.
 * users.path: "/api/reports" не компілюється.
 * Пропущений endpoint або додатковий ключ у свіжому Registry-літералі не компілюються.
 * Невідоме значення action та allowedRoles не компілюються.
 * Початкова таблиця не змінюється під час викликів функцій.
 */

type ApiRole10 = "admin" | "editor" | "viewer";
type ApiAction10 = "read" | "write" | "delete";
type EndpointName10 = "users" | "articles" | "reports";

type EndpointConfig10<K extends EndpointName10> = {
  path: `/api/${K}`;
  action: ApiAction10;
  allowedRoles: readonly ApiRole10[];
};

type ApiRegistryConfig10 = {
  [K in EndpointName10]: EndpointConfig10<K>;
};

const API_REGISTRY_10 = {
  users: {
    path: "/api/users",
    action: "delete",
    allowedRoles: ["admin"],
  },
  articles: {
    path: "/api/articles",
    action: "write",
    allowedRoles: ["admin", "editor"],
  },
  reports: {
    path: "/api/reports",
    action: "read",
    allowedRoles: ["admin", "editor", "viewer"],
  },
} as const satisfies ApiRegistryConfig10;

function canAccessEndpoint10(role:ApiRole10, endpoint:EndpointName10):boolean {
  const endpointConfig = API_REGISTRY_10[endpoint] as EndpointConfig10<typeof endpoint>;
  return endpointConfig.allowedRoles.includes(role);
}

function getEndpointPath10(
  endpoint: EndpointName10,
): typeof API_REGISTRY_10[EndpointName10]["path"] {
  return API_REGISTRY_10[endpoint].path;
}

// Snapshot before the first call, to prove the functions change nothing
const registryBefore10 = structuredClone(API_REGISTRY_10);

// 3 roles × 3 endpoints = 9 checks
const expectedAccess10: Record<ApiRole10, Record<EndpointName10, boolean>> = {
  admin: { users: true, articles: true, reports: true },
  editor: { users: false, articles: true, reports: true },
  viewer: { users: false, articles: false, reports: true },
};

const roles10: ApiRole10[] = ["admin", "editor", "viewer"];
const endpoints10: EndpointName10[] = ["users", "articles", "reports"];
let accessChecks10 = 0;
for (const role of roles10) {
  for (const endpoint of endpoints10) {
    assert.equal(
      canAccessEndpoint10(role, endpoint),
      expectedAccess10[role][endpoint],
      `${role} / ${endpoint}`,
    );
    accessChecks10++;
  }
}
assert.equal(accessChecks10, 9);

// Each of the 3 paths
assert.equal(getEndpointPath10("users"), "/api/users");
assert.equal(getEndpointPath10("articles"), "/api/articles");
assert.equal(getEndpointPath10("reports"), "/api/reports");

// The return type is the exact union of the 3 paths
type EndpointPath10 = ReturnType<typeof getEndpointPath10>;
const articlesPath10: "/api/users" | "/api/articles" | "/api/reports" =
  getEndpointPath10("articles");
void articlesPath10;

// @ts-expect-error - "/api/orders" is not in the registry
const ordersPath10: EndpointPath10 = "/api/orders";
void ordersPath10;

// The table did not change
assert.deepEqual(API_REGISTRY_10, registryBefore10);

// Compile-time: the registry contract
const validRegistry10 = {
  users: { path: "/api/users", action: "read", allowedRoles: [] },
  articles: { path: "/api/articles", action: "read", allowedRoles: [] },
  reports: { path: "/api/reports", action: "read", allowedRoles: [] },
} as const satisfies ApiRegistryConfig10;
void validRegistry10;

const wrongPath10 = {
  users: {
    // @ts-expect-error - users.path must be exactly /api/users
    path: "/api/reports",
    action: "read",
    allowedRoles: [],
  },
  articles: { path: "/api/articles", action: "read", allowedRoles: [] },
  reports: { path: "/api/reports", action: "read", allowedRoles: [] },
} as const satisfies ApiRegistryConfig10;
void wrongPath10;

const missingEndpoint10 = {
  users: { path: "/api/users", action: "read", allowedRoles: [] },
  articles: { path: "/api/articles", action: "read", allowedRoles: [] },
  // @ts-expect-error - reports is missing
} as const satisfies ApiRegistryConfig10;
void missingEndpoint10;

const extraEndpoint10 = {
  users: { path: "/api/users", action: "read", allowedRoles: [] },
  articles: { path: "/api/articles", action: "read", allowedRoles: [] },
  reports: { path: "/api/reports", action: "read", allowedRoles: [] },
  // @ts-expect-error - orders is not an EndpointName10
  orders: { path: "/api/orders", action: "read", allowedRoles: [] },
} as const satisfies ApiRegistryConfig10;
void extraEndpoint10;

const unknownAction10 = {
  users: {
    path: "/api/users",
    // @ts-expect-error - "update" is not an ApiAction10
    action: "update",
    allowedRoles: [],
  },
  articles: { path: "/api/articles", action: "read", allowedRoles: [] },
  reports: { path: "/api/reports", action: "read", allowedRoles: [] },
} as const satisfies ApiRegistryConfig10;
void unknownAction10;

const unknownRole10 = {
  users: {
    path: "/api/users",
    action: "read",
    // @ts-expect-error - "guest" is not an ApiRole10
    allowedRoles: ["guest"],
  },
  articles: { path: "/api/articles", action: "read", allowedRoles: [] },
  reports: { path: "/api/reports", action: "read", allowedRoles: [] },
} as const satisfies ApiRegistryConfig10;
void unknownRole10;

// Never called: unknown keys would throw at runtime, and assignments would
// mutate the registry
function compileTimeChecks10(): void {
  // @ts-expect-error - "guest" is not an ApiRole10
  canAccessEndpoint10("guest", "users");

  // @ts-expect-error - "orders" is not an EndpointName10
  canAccessEndpoint10("admin", "orders");

  // @ts-expect-error - "orders" is not an EndpointName10
  getEndpointPath10("orders");

  // @ts-expect-error - as const makes the registry readonly
  API_REGISTRY_10.users.path = "/api/users";
}
void compileTimeChecks10;

// #endregion
