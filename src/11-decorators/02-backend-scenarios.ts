import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 2 — Backend-сценарії
// №6–10 · Метрики, Retry, Registry, addInitializer і Command Bus.

// #region 6. Вимірювання часу синхронного методу
/*
 * Метрики / Sync
 *
 * Мета: Створити типобезпечний wrapper із `performance.now()`, `try/catch/finally` та записом
 *   статусу.
 *
 * Стартовий код
 * type Measurement06 = {
 *   method: string;
 *   durationMs: number;
 *   status: "ok" | "error";
 * };
 * const MEASUREMENTS_06: Measurement06[] = [];
 *
 * function MeasureSync06<This, Args extends unknown[], Result>(
 *   original: (this: This, ...args: Args) => Result,
 *   context: ClassMethodDecoratorContext<
 *     This, (this: This, ...args: Args) => Result
 *   >,
 * ) {
 *   // TODO
 * }
 *
 * class Calculator06 {
 *   @MeasureSync06
 *   divide(a: number, b: number): number {
 *     if (b === 0) throw new RangeError("Division by zero");
 *     return a / b;
 *   }
 * }
 *
 * Чіткі вимоги
 * При кожному виклику divide() зафіксуй час до й після виконання за допомогою performance.now().
 * Занеси до MEASUREMENTS_06 рівно один запис з method, тривалістю та статусом "ok"/"error".
 * Статус "error" потрібно записувати навіть коли оригінальний метод кидає виняток;
 * після запису перекинь той самий Error.
 * Тривалість повинна бути скінченним невід’ємним числом (не перевіряй точну кількість мілісекунд
 *   у тестах).
 * Декоратор не повинен виконувати divide() під час визначення класу.
 * Збережи this, аргументи й синхронний тип результату.
 *
 * Очікувана поведінка
 * const calculator06 = new Calculator06();
 * calculator06.divide(12, 3); // 4
 * calculator06.divide(5, 0);  // RangeError("Division by zero")
 *
 * MEASUREMENTS_06.map((x) => x.status);
 * // ["ok", "error"]
 *
 * Runtime-тести
 * Успішний виклик повертає 4 та створює запис ok.
 * Помилковий виклик кидає той самий RangeError і створює запис error.
 * Один виклик → один запис;
 * не два.
 * Тривалості є скінченними числами та не менші нуля.
 *
 * Compile-time перевірки
 * Тип divide() залишається (a: number, b: number) => number.
 * Не повертай Promise із синхронного методу.
 */

type Measurement06 = {
  method: string;
  durationMs: number;
  status: "ok" | "error";
};
const MEASUREMENTS_06: Measurement06[] = [];

function MeasureSync06<This, Args extends unknown[], Result>(
  original: (this: This, ...args: Args) => Result,
  context: ClassMethodDecoratorContext<
    This, (this: This, ...args: Args) => Result
  >,
) {
  return function (this: This, ...args: Args): Result {
    const start = performance.now();
    try {
      const result = original.apply(this, args);
      MEASUREMENTS_06.push({
        method: context.name.toString(),
        durationMs: performance.now() - start,
        status: "ok",
      });
      return result;
    } catch (error) {
      MEASUREMENTS_06.push({
        method: context.name.toString(),
        durationMs: performance.now() - start,
        status: "error",
      });
      throw error;
    }
  };
}

class Calculator06 {
  @MeasureSync06
  divide(a: number, b: number): number {
    if (b === 0) throw new RangeError("Division by zero");
    return a / b;
  }
}

const calculator06 = new Calculator06();
try {
  calculator06.divide(12, 3); // 4
} catch (error) {
  console.error(error);
}

try {
  calculator06.divide(5, 0); // RangeError("Division by zero")
} catch (error) {
  console.error(error);
}

console.log(MEASUREMENTS_06.map((x) => x.status));
// ["ok", "error"]

// #endregion

// #region 7. Async-декоратор Retry з обмеженням спроб
/*
 * Async / Retry
 *
 * Мета: Створити Decorator Factory, який повторює відхилені Promise, не втрачаючи тип результату
 *   та причину останньої помилки.
 *
 * Стартовий код
 * function Retry07(maxAttempts: number) {
 *   // TODO: поверни modern method decorator для Promise-методу
 * }
 *
 * class ApiClient07 {
 *   attempts = 0;
 *   failuresBeforeSuccess = 2;
 *
 *   @Retry07(3)
 *   async fetchData(): Promise<string> {
 *     this.attempts++;
 *     if (this.attempts <= this.failuresBeforeSuccess) {
 *       throw new Error(`HTTP failure ${this.attempts}`);
 *     }
 *     return "OK";
 *   }
 * }
 *
 * Чіткі вимоги
 * maxAttempts — загальна кількість викликів, включно з першим;
 * це не кількість повторів після першої спроби.
 * Фабрика одразу кидає RangeError("Invalid attempts") для 0, від’ємних, дробових, NaN і Infinity.
 * Обгортка викликає оригінальний async-метод.
 * При rejected Promise повторює виклик, доки не вичерпано ліміт.
 * При першому успіху негайно поверни його результат;
 * якщо всі спроби провалилися — відхили Promise останньою помилкою.
 * Не додавай setTimeout, затримки, backoff або сторонні бібліотеки: задача лише про управління
 *   асинхронними спробами.
 * Збережи this, аргументи та Promise<Result>;
 * дозволена реалізація через цикл.
 *
 * Очікувана поведінка
 * const clientA07 = new ApiClient07();
 * await clientA07.fetchData();  // "OK"
 * clientA07.attempts;          // 3
 *
 * const clientB07 = new ApiClient07();
 * clientB07.failuresBeforeSuccess = 10;
 * await clientB07.fetchData();
 * // reject Error("HTTP failure 3")
 * clientB07.attempts; // 3
 *
 * Runtime-тести
 * Успіх із першої спроби, коли failuresBeforeSuccess = 0.
 * Успіх із третьої спроби за початкової конфігурації.
 * Три невдалі спроби → reject із повідомленням останньої помилки.
 * Фабрика перевіряє 0, -1, 1.5, NaN, Infinity.
 * Після успіху додаткові спроби не виконуються.
 *
 * Compile-time перевірки
 * Метод fetchData() залишається Promise<string>.
 * Wrapper не повертає string | Promise<string> і не використовує any.
 */

function Retry07(maxAttempts: number) {
  // Number.isInteger rejects NaN, Infinity and fractions in one check.
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new RangeError("Invalid attempts");
  }

  return function <This, Args extends unknown[], Result>(
    original: (this: This, ...args: Args) => Promise<Result>,
    _context: ClassMethodDecoratorContext<
      This,
      (this: This, ...args: Args) => Promise<Result>
    >,
  ) {
    return async function (this: This, ...args: Args): Promise<Result> {
      let lastError: unknown;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          return await original.apply(this, args);
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError;
    };
  };
}

class ApiClient07 {
  attempts = 0;
  failuresBeforeSuccess = 2;

  @Retry07(3)
  async fetchData(): Promise<string> {
    this.attempts++;
    if (this.attempts <= this.failuresBeforeSuccess) {
      throw new Error(`HTTP failure ${this.attempts}`);
    }
    return "OK";
  }
}

// Success on the third attempt with the default configuration.
const clientA07 = new ApiClient07();
assert.equal(await clientA07.fetchData(), "OK");
assert.equal(clientA07.attempts, 3);

// Success on the first attempt: no extra attempts after a success.
const clientFirst07 = new ApiClient07();
clientFirst07.failuresBeforeSuccess = 0;
assert.equal(await clientFirst07.fetchData(), "OK");
assert.equal(clientFirst07.attempts, 1);

// All attempts fail: the promise rejects with the last error.
const clientB07 = new ApiClient07();
clientB07.failuresBeforeSuccess = 10;
await assert.rejects(clientB07.fetchData(), { message: "HTTP failure 3" });
assert.equal(clientB07.attempts, 3);

for (const invalidAttempts of [0, -1, 1.5, NaN, Infinity]) {
  assert.throws(() => Retry07(invalidAttempts), {
    name: "RangeError",
    message: "Invalid attempts",
  });
}

const fetchData07: (this: ApiClient07) => Promise<string> =
  ApiClient07.prototype.fetchData;

// @ts-expect-error - fetchData() returns Promise<string>, not a plain string
const syncFetchData07: (this: ApiClient07) => string = ApiClient07.prototype.fetchData;

// #endregion

// #region 8. Реєстр плагінів через параметризований Class Decorator
/*
 * Class Factory / Registry
 *
 * Мета: Реєструвати типізовані класи з параметром декоратора та створювати плагіни лише за
 *   запитом.
 *
 * Стартовий код
 * type PluginId08 = "csv" | "json";
 *
 * interface Plugin08 {
 *   mimeType(): string;
 * }
 *
 * type PluginConstructor08 = new () => Plugin08;
 * const PLUGINS_08 = new Map<PluginId08, PluginConstructor08>();
 *
 * function RegisterPlugin08(id: PluginId08) {
 *   // TODO: поверни class decorator
 * }
 *
 * @RegisterPlugin08("csv")
 * class CsvPlugin08 implements Plugin08 {
 *   mimeType(): string { return "text/csv"; }
 * }
 *
 * @RegisterPlugin08("json")
 * class JsonPlugin08 implements Plugin08 {
 *   mimeType(): string { return "application/json"; }
 * }
 *
 * function createPlugin08(id: PluginId08): Plugin08 {
 *   // TODO
 * }
 *
 * Чіткі вимоги
 * Фабрика RegisterPlugin08(id) реєструє конструктор плагіна в PLUGINS_08, не створюючи
 *   екземпляр.
 * Декоратор класу має приймати лише конструктор, сумісний з new () => Plugin08.
 * Якщо ідентифікатор уже зареєстровано — кинь Error("Duplicate plugin: <id>").
 * createPlugin08(id) бере конструктор із реєстру та створює новий екземпляр на кожен виклик.
 * Якщо після видалення запису з Map плагіна немає, кинь Error("Unknown plugin: <id>").
 * Не використовуй NestJS DI-контейнер або reflect-metadata.
 *
 * Очікувана поведінка
 * PLUGINS_08.size;                  // 2 (до new)
 * createPlugin08("csv").mimeType();  // "text/csv"
 * createPlugin08("json").mimeType(); // "application/json"
 *
 * createPlugin08("csv") === createPlugin08("csv");
 * // false
 *
 * Runtime-тести
 * Обидва конструктори зареєстровані відразу після визначення класів.
 * Плагіни повертають правильні MIME-типи.
 * Два виклики createPlugin08("csv") повертають різні об’єкти.
 * Дублювання id викликає помилку.
 * Видалений запис із Map викликає Unknown plugin.
 *
 * Compile-time перевірки
 * createPlugin08("xml") — compile-time помилка.
 * Декоратор не допускає клас, який не реалізує mimeType(): string.
 */

type PluginId08 = "csv" | "json";

interface Plugin08 {
  mimeType(): string;
}

type PluginConstructor08 = new () => Plugin08;
const PLUGINS_08 = new Map<PluginId08, PluginConstructor08>();

function RegisterPlugin08(id: PluginId08) {
  // The constraint rejects classes that aren't `new () => Plugin08` at compile time.
  return function <T extends PluginConstructor08>(
    value: T,
    _context: ClassDecoratorContext<T>,
  ): void {
    if (PLUGINS_08.has(id)) {
      throw new Error(`Duplicate plugin: ${id}`);
    }
    PLUGINS_08.set(id, value);
  };
}

@RegisterPlugin08("csv")
class CsvPlugin08 implements Plugin08 {
  mimeType(): string { return "text/csv"; }
}

@RegisterPlugin08("json")
class JsonPlugin08 implements Plugin08 {
  mimeType(): string { return "application/json"; }
}

function createPlugin08(id: PluginId08): Plugin08 {
  const Plugin = PLUGINS_08.get(id);
  if (Plugin === undefined) {
    throw new Error(`Unknown plugin: ${id}`);
  }
  return new Plugin();
}

// Both constructors are registered as soon as the classes are defined.
assert.equal(PLUGINS_08.size, 2);
assert.equal(PLUGINS_08.get("csv"), CsvPlugin08);
assert.equal(PLUGINS_08.get("json"), JsonPlugin08);

assert.equal(createPlugin08("csv").mimeType(), "text/csv");
assert.equal(createPlugin08("json").mimeType(), "application/json");
assert.ok(createPlugin08("json") instanceof JsonPlugin08);
assert.notStrictEqual(createPlugin08("csv"), createPlugin08("csv"));

assert.throws(
  () => {
    @RegisterPlugin08("csv")
    class AnotherCsvPlugin08 implements Plugin08 {
      mimeType(): string { return "text/plain"; }
    }
  },
  { message: "Duplicate plugin: csv" },
);

PLUGINS_08.delete("json");
assert.throws(() => createPlugin08("json"), { message: "Unknown plugin: json" });
PLUGINS_08.set("json", JsonPlugin08);

// @ts-expect-error - "xml" is not a PluginId08
const createXmlPlugin08 = () => createPlugin08("xml");

// Never called: it only holds the compile-time check below.
function invalidPluginCheck08() {
  // @ts-expect-error - a class without mimeType(): string is not a Plugin08 constructor
  @RegisterPlugin08("csv")
  class BrokenPlugin08 {
    format(): string { return "broken"; }
  }
}

// #endregion

// #region 9. Автоматичний bind методу до конкретного екземпляра
/*
 * addInitializer / this
 *
 * Мета: Використати `context.addInitializer()`, щоб метод зберігав правильний `this` навіть після
 *   передачі як callback.
 *
 * Стартовий код
 * function AutoBind09<This, Args extends unknown[], Result>(
 *   original: (this: This, ...args: Args) => Result,
 *   context: ClassMethodDecoratorContext<
 *     This, (this: This, ...args: Args) => Result
 *   >,
 * ): void {
 *   // TODO: context.addInitializer(...)
 * }
 *
 * class Counter09 {
 *   count = 0;
 *
 *   @AutoBind09
 *   increment(step: number): number {
 *     this.count += step;
 *     return this.count;
 *   }
 * }
 *
 * Чіткі вимоги
 * Не повертай обгортку: зареєструй ініціалізатор через context.addInitializer().
 * У момент створення кожного екземпляра прив’яжи метод до this саме цього екземпляра через
 *   .bind(this).
 * Для запису bound-методу дозволено використати Object.defineProperty() на поточному екземплярі
 *   з назвою context.name.
 * Метод повинен залишатися викличним зі звичайною сигнатурою (step: number) => number.
 * Різні екземпляри не повинні розділяти одну прив’язану функцію.
 * Умова стосується звичайного публічного instance method;
 * не потрібно підтримувати static або #private методи.
 *
 * Очікувана поведінка
 * const a09 = new Counter09();
 * const b09 = new Counter09();
 *
 * const incrementA09 = a09.increment;
 * incrementA09(2); // 2
 * incrementA09(3); // 5
 * a09.count;        // 5
 * b09.count;        // 0
 *
 * a09.increment === b09.increment; // false
 *
 * Runtime-тести
 * Відокремлений callback (const fn = obj.increment) працює без явного .bind().
 * Лічильник екземпляра A змінюється, B залишається незалежним.
 * У A і B різні функції increment.
 * Кожен виклик повертає правильне накопичене значення.
 *
 * Compile-time перевірки
 * increment("2") — compile-time помилка.
 * Код використовує сучасний ClassMethodDecoratorContext.addInitializer.
 */

function AutoBind09<This, Args extends unknown[], Result>(
  original: (this: This, ...args: Args) => Result,
  context: ClassMethodDecoratorContext<
    This, (this: This, ...args: Args) => Result
  >,
): void {
  if (context.static || context.private) {
    throw new Error("AutoBind09 supports only public instance methods");
  }

  // Runs at the start of every constructor call, with `this` = the new instance.
  context.addInitializer(function (this: This) {
    Object.defineProperty(this, context.name, {
      value: original.bind(this),
      writable: true,
      configurable: true,
    });
  });
}

class Counter09 {
  count = 0;

  @AutoBind09
  increment(step: number): number {
    this.count += step;
    return this.count;
  }
}

const a09 = new Counter09();
const b09 = new Counter09();

// A detached method keeps its instance without an explicit .bind().
const incrementA09 = a09.increment;
assert.equal(incrementA09(2), 2);
assert.equal(incrementA09(3), 5);
assert.equal(a09.count, 5);
assert.equal(b09.count, 0);

// Each instance gets its own bound function.
assert.notStrictEqual(a09.increment, b09.increment);
assert.ok(Object.hasOwn(a09, "increment"));

// Passed as a callback, the method still updates its own instance.
assert.deepEqual([1, 2].map(b09.increment), [1, 3]);
assert.equal(b09.count, 3);
assert.equal(a09.count, 5);

// @ts-expect-error - step must be a number
const incrementWithString09 = () => a09.increment("2");

// #endregion

// #region 10. Command Handler Registry — поєднуємо class і method decorators
/*
 * Мініпроєкт
 *
 * Мета: Побудувати маленький Command Bus із типізованими іменами команд, реєстрацією класів,
 *   трасуванням async-методів і dispatch.
 *
 * Стартовий код
 * const COMMAND_NAMES_10 = [
 *   "users.activate",
 *   "reports.export",
 *   "stations.sync",
 * ] as const;
 * type CommandName10 = (typeof COMMAND_NAMES_10)[number];
 *
 * interface CommandHandler10 {
 *   execute(payload: string): Promise<string>;
 * }
 *
 * type CommandCtor10 = new () => CommandHandler10;
 * const COMMAND_REGISTRY_10 = new Map<CommandName10, CommandCtor10>();
 * const COMMAND_TRACE_10: string[] = [];
 *
 * function RegisterCommand10(name: CommandName10) {
 *   // TODO: class decorator factory
 * }
 *
 * function TraceCommand10<This, Args extends unknown[], Result>(
 *   original: (this: This, ...args: Args) => Promise<Result>,
 *   context: ClassMethodDecoratorContext<
 *     This, (this: This, ...args: Args) => Promise<Result>
 *   >,
 * ) {
 *   // TODO: async method decorator
 * }
 *
 * @RegisterCommand10("users.activate")
 * class ActivateUserCommand10 implements CommandHandler10 {
 *   @TraceCommand10
 *   async execute(payload: string): Promise<string> {
 *     return `activated:${payload}`;
 *   }
 * }
 *
 * @RegisterCommand10("reports.export")
 * class ExportReportCommand10 implements CommandHandler10 {
 *   @TraceCommand10
 *   async execute(payload: string): Promise<string> {
 *     return `report:${payload}`;
 *   }
 * }
 *
 * @RegisterCommand10("stations.sync")
 * class SyncStationsCommand10 implements CommandHandler10 {
 *   @TraceCommand10
 *   async execute(payload: string): Promise<string> {
 *     return `synced:${payload}`;
 *   }
 * }
 *
 * async function dispatchCommand10(
 *   name: CommandName10,
 *   payload: string,
 * ): Promise<string> {
 *   // TODO
 * }
 *
 * Чіткі вимоги
 * RegisterCommand10(name) реєструє клас за командою без створення екземпляра;
 * дубль → Error("Duplicate command: <name>").
 * dispatchCommand10(name, payload) шукає конструктор, створює новий handler на кожен виклик
 *   і повертає await handler.execute(payload).
 * Якщо команда не зареєстрована (наприклад, запис видалений із Map), кинь
 *   Error("Unknown command: <name>").
 * TraceCommand10 додає запис start:<method> перед викликом async-методу та success:<method>
 *   після успішного завершення.
 * Якщо Promise відхилений — записує error:<method> і перекидає ту саму помилку.
 * Для наведених класів метод називається execute, тому очікувана пара записів: start:execute,
 *   success:execute.
 * Збережи типи this, аргументів, результату;
 * не використовуй any, infer, NestJS, сторонні контейнерні бібліотеки чи reflect-metadata.
 * Письмово поясни, чому цей Command Bus не є повноцінним NestJS Dependency Injection Container.
 *
 * Очікувана поведінка
 * COMMAND_REGISTRY_10.size; // 3 (без new)
 *
 * await dispatchCommand10("users.activate", "u-1");
 * // "activated:u-1"
 * await dispatchCommand10("reports.export", "csv");
 * // "report:csv"
 * await dispatchCommand10("stations.sync", "all");
 * // "synced:all"
 *
 * COMMAND_TRACE_10;
 * // ["start:execute", "success:execute", ...] — 6 записів
 *
 * Runtime-тести
 * Кожна з 3 команд реєструється до створення екземплярів.
 * Три коректні команди повертають зазначені рядки.
 * Для 3 успішних викликів журнал має рівно 6 записів у правильному порядку.
 * У разі помилки async handler журнал містить start:execute, error:execute, а помилка не
 *   підміняється.
 * Дублікат команди → Duplicate command;
 * видалений запис → Unknown command.
 * Кожен dispatch створює новий екземпляр відповідного класу.
 *
 * Compile-time перевірки
 * Невідомий CommandName10 відхиляється компілятором.
 * Усі реалізації класів відповідають CommandHandler10.
 * dispatchCommand10(...) має тип Promise<string>.
 */

const COMMAND_NAMES_10 = [
  "users.activate",
  "reports.export",
  "stations.sync",
] as const;
type CommandName10 = (typeof COMMAND_NAMES_10)[number];

interface CommandHandler10 {
  execute(payload: string): Promise<string>;
}

type CommandCtor10 = new () => CommandHandler10;
const COMMAND_REGISTRY_10 = new Map<CommandName10, CommandCtor10>();
const COMMAND_TRACE_10: string[] = [];

function RegisterCommand10(name: CommandName10) {
  return function <T extends CommandCtor10>(
    value: T,
    _context: ClassDecoratorContext<T>,
  ): void {
    if (COMMAND_REGISTRY_10.has(name)) {
      throw new Error(`Duplicate command: ${name}`);
    }
    COMMAND_REGISTRY_10.set(name, value);
  };
}

function TraceCommand10<This, Args extends unknown[], Result>(
  original: (this: This, ...args: Args) => Promise<Result>,
  context: ClassMethodDecoratorContext<
    This, (this: This, ...args: Args) => Promise<Result>
  >,
) {
  const methodName = String(context.name);

  return async function (this: This, ...args: Args): Promise<Result> {
    COMMAND_TRACE_10.push(`start:${methodName}`);
    try {
      const result = await original.apply(this, args);
      COMMAND_TRACE_10.push(`success:${methodName}`);
      return result;
    } catch (error) {
      COMMAND_TRACE_10.push(`error:${methodName}`);
      throw error;
    }
  };
}

@RegisterCommand10("users.activate")
class ActivateUserCommand10 implements CommandHandler10 {
  @TraceCommand10
  async execute(payload: string): Promise<string> {
    return `activated:${payload}`;
  }
}

@RegisterCommand10("reports.export")
class ExportReportCommand10 implements CommandHandler10 {
  @TraceCommand10
  async execute(payload: string): Promise<string> {
    return `report:${payload}`;
  }
}

@RegisterCommand10("stations.sync")
class SyncStationsCommand10 implements CommandHandler10 {
  @TraceCommand10
  async execute(payload: string): Promise<string> {
    return `synced:${payload}`;
  }
}

async function dispatchCommand10(
  name: CommandName10,
  payload: string,
): Promise<string> {
  const Handler = COMMAND_REGISTRY_10.get(name);
  if (Handler === undefined) {
    throw new Error(`Unknown command: ${name}`);
  }
  const handler = new Handler();
  return await handler.execute(payload);
}

// All three commands are registered before any instance exists.
assert.equal(COMMAND_REGISTRY_10.size, 3);
assert.equal(COMMAND_REGISTRY_10.get("users.activate"), ActivateUserCommand10);
assert.equal(COMMAND_REGISTRY_10.get("reports.export"), ExportReportCommand10);
assert.equal(COMMAND_REGISTRY_10.get("stations.sync"), SyncStationsCommand10);
assert.deepEqual(COMMAND_TRACE_10, []);

assert.equal(await dispatchCommand10("users.activate", "u-1"), "activated:u-1");
assert.equal(await dispatchCommand10("reports.export", "csv"), "report:csv");
assert.equal(await dispatchCommand10("stations.sync", "all"), "synced:all");
assert.deepEqual(COMMAND_TRACE_10, [
  "start:execute",
  "success:execute",
  "start:execute",
  "success:execute",
  "start:execute",
  "success:execute",
]);

// A rejected handler logs start/error and rethrows the same error object.
const failure10 = new Error("Sync failed");

class FailingSyncCommand10 implements CommandHandler10 {
  @TraceCommand10
  async execute(_payload: string): Promise<string> {
    throw failure10;
  }
}

COMMAND_TRACE_10.length = 0;
COMMAND_REGISTRY_10.set("stations.sync", FailingSyncCommand10);
await assert.rejects(dispatchCommand10("stations.sync", "all"), (error) => error === failure10);
assert.deepEqual(COMMAND_TRACE_10, ["start:execute", "error:execute"]);
COMMAND_REGISTRY_10.set("stations.sync", SyncStationsCommand10);

// Every dispatch creates a new handler instance.
const createdHandlers10: CommandHandler10[] = [];

class CountingActivateCommand10 extends ActivateUserCommand10 {
  constructor() {
    super();
    createdHandlers10.push(this);
  }
}

COMMAND_REGISTRY_10.set("users.activate", CountingActivateCommand10);
await dispatchCommand10("users.activate", "u-1");
await dispatchCommand10("users.activate", "u-2");
assert.equal(createdHandlers10.length, 2);
assert.notStrictEqual(createdHandlers10[0], createdHandlers10[1]);
COMMAND_REGISTRY_10.set("users.activate", ActivateUserCommand10);

assert.throws(
  () => {
    @RegisterCommand10("users.activate")
    class DuplicateActivateCommand10 implements CommandHandler10 {
      async execute(payload: string): Promise<string> {
        return payload;
      }
    }
  },
  { message: "Duplicate command: users.activate" },
);

COMMAND_REGISTRY_10.delete("reports.export");
await assert.rejects(dispatchCommand10("reports.export", "csv"), {
  message: "Unknown command: reports.export",
});
COMMAND_REGISTRY_10.set("reports.export", ExportReportCommand10);

const dispatch10: (name: CommandName10, payload: string) => Promise<string> =
  dispatchCommand10;

// @ts-expect-error - "users.delete" is not a CommandName10
const dispatchUnknown10 = () => dispatchCommand10("users.delete", "u-1");

// Never called: it only holds the compile-time check below.
function invalidCommandCheck10() {
  // @ts-expect-error - a class without execute(): Promise<string> is not a CommandHandler10
  @RegisterCommand10("users.activate")
  class SyncOnlyCommand10 {
    execute(payload: string): string {
      return payload;
    }
  }
}

/*
 * Why this Command Bus is not a full NestJS DI container:
 * - It never resolves dependencies: handlers must have a no-argument constructor, and nothing
 *   reads constructor parameter types (no emitDecoratorMetadata / reflect-metadata) or tokens.
 * - It has no provider scopes: every dispatch creates a new instance, so there are no
 *   singleton, request or transient lifetimes to choose from.
 * - It has no modules: no providers/imports/exports, so there is no encapsulation, and the
 *   registry is one global mutable Map.
 * - It has no lifecycle (onModuleInit, onModuleDestroy), no async or factory providers, and no
 *   handling of circular dependencies.
 * - Registration is a side effect of class definition, so a handler exists only if its file
 *   was imported. It is a typed registry (service locator), not an injector.
 */

// #endregion
