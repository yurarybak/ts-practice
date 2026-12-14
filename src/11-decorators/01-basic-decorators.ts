import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 1 — Базові декоратори
// №1–5 · Class, Method, Field, Factory та порядок виконання.

// #region 1. Реєстрація класу без створення екземпляра
/*
 * Class Decorator
 *
 * Мета: Навчитися відрізняти момент застосування декоратора від створення об’єкта та працювати
 *   з `ClassDecoratorContext`.
 *
 * Стартовий код
 * const SERVICE_REGISTRY_01 = new Map<string, Function>();
 *
 * function RegisterService01(
 *   value: Function,
 *   context: ClassDecoratorContext,
 * ): void {
 *   // TODO
 * }
 *
 * @RegisterService01
 * class InventoryService01 {
 *   getStock(): number {
 *     return 25;
 *   }
 * }
 *
 * Чіткі вимоги
 * При застосуванні декоратора збережи конструктор класу value у SERVICE_REGISTRY_01 за ключем
 *   String(context.name).
 * Не створюй екземпляр класу всередині декоратора й не змінюй його конструктор.
 * Якщо ім’я вже є в реєстрі, кинь Error("Duplicate service: <ім’я>").
 * Для перевірки дублювання можна оголосити другий декорований клас з таким самим ім’ям
 *   усередині окремої тестової функції.
 * Реєстрація має відбуватися під час визначення класу, ще до new InventoryService01().
 * Не використовуй any, infer, глобальний NestJS-контейнер або reflect-metadata.
 *
 * Очікувана поведінка
 * SERVICE_REGISTRY_01.has("InventoryService01");
 * // true (без створення екземпляра)
 *
 * SERVICE_REGISTRY_01.get("InventoryService01") === InventoryService01;
 * // true
 *
 * new InventoryService01().getStock();
 * // 25
 *
 * Runtime-тести
 * Ключ InventoryService01 присутній одразу після оголошення класу.
 * Значення в Map — саме конструктор InventoryService01, а не його екземпляр.
 * Метод getStock() працює без змін.
 * Спроба зареєструвати інший клас із тим самим ім’ям викидає потрібну помилку.
 *
 * Compile-time перевірки
 * @RegisterService01 компілюється в сучасній моделі декораторів.
 * Немає legacy-сигнатури target, propertyKey, descriptor.
 */

const SERVICE_REGISTRY_01 = new Map<string, Function>();

function RegisterService01(
  value: Function,
  context: ClassDecoratorContext,
): void {
  const serviceName = String(context.name);

  if (SERVICE_REGISTRY_01.has(serviceName)) {
    throw new Error(`Duplicate service: ${serviceName}`);
  }

  SERVICE_REGISTRY_01.set(serviceName, value);
}

@RegisterService01
class InventoryService01 {
  getStock(): number {
    return 25;
  }
}

// Registered when the class is defined, before any instance exists.
assert.equal(SERVICE_REGISTRY_01.has("InventoryService01"), true);
// The registry holds the constructor itself, not an instance.
assert.equal(SERVICE_REGISTRY_01.get("InventoryService01"), InventoryService01);

assert.equal(new InventoryService01().getStock(), 25);

// A second class with the same name is rejected when it is defined.
function defineDuplicateService01() {
  @RegisterService01
  class InventoryService01 {
    getStock(): number {
      return 0;
    }
  }
  return InventoryService01;
}

assert.throws(defineDuplicateService01, { message: "Duplicate service: InventoryService01" });
assert.equal(SERVICE_REGISTRY_01.get("InventoryService01"), InventoryService01);

// Never called: it only holds the compile-time check below.
function legacyClassDecoratorCheck01() {
  function LegacyRegister01(
    target: object,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ): void {}

  // @ts-expect-error - a legacy (target, propertyKey, descriptor) decorator is not a class decorator
  @LegacyRegister01
  class LegacyService01 {}
}

// #endregion

// #region 2. Логування викликів методів без втрати this
/*
 * Method Decorator
 *
 * Мета: Повернути функцію-обгортку, зберігши типи аргументів, результат і контекст `this`.
 *
 * Стартовий код
 * type CallEntry02 = { method: string; args: readonly unknown[] };
 * const CALL_LOG_02: CallEntry02[] = [];
 *
 * function LogCall02<This, Args extends unknown[], Result>(
 *   originalMethod: (this: This, ...args: Args) => Result,
 *   context: ClassMethodDecoratorContext<
 *     This, (this: This, ...args: Args) => Result
 *   >,
 * ) {
 *   // TODO: поверни типобезпечну функцію-обгортку
 * }
 *
 * class PriceService02 {
 *   private currency = "UAH";
 *
 *   @LogCall02
 *   format(amount: number): string {
 *     return `${this.currency}:${amount.toFixed(2)}`;
 *   }
 * }
 *
 * Чіткі вимоги
 * Кожен виклик format() додає один запис у CALL_LOG_02 з назвою методу через
 *   String(context.name) і копією масиву аргументів.
 * Логування відбувається безпосередньо перед виконанням оригінального методу (не під час
 *   застосування декоратора).
 * Поверни точний результат оригінального методу, не перетворюючи його.
 * Викликай оригінальний метод з коректним this;
 * поле currency має залишатися доступним.
 * Не змінюй початковий масив аргументів і не використовуй any або infer.
 *
 * Очікувана поведінка
 * const prices02 = new PriceService02();
 * prices02.format(12.5);    // "UAH:12.50"
 * prices02.format(0);       // "UAH:0.00"
 *
 * CALL_LOG_02;
 * // [
 * //   { method: "format", args: [12.5] },
 * //   { method: "format", args: [0] },
 * // ]
 *
 * Runtime-тести
 * До першого виклику журнал порожній.
 * Два виклики → рівно два записи у правильному порядку.
 * Результат для 12.5 і 0 правильний.
 * Лог зберігає копію аргументів, а не живе посилання на їхній масив.
 *
 * Compile-time перевірки
 * format(5) повертає string.
 * Виклик format("5") — compile-time помилка.
 */

type CallEntry02 = { method: string; args: readonly unknown[] };
const CALL_LOG_02: CallEntry02[] = [];

function LogCall02<This, Args extends unknown[], Result>(
  originalMethod: (this: This, ...args: Args) => Result,
  context: ClassMethodDecoratorContext<
    This, (this: This, ...args: Args) => Result
  >,
) {
  return function (this: This, ...args: Args): Result {
    CALL_LOG_02.push({ method: String(context.name), args: [...args] });
    return originalMethod.apply(this, args);
  };
}

class PriceService02 {
  private currency = "UAH";

  @LogCall02
  format(amount: number): string {
    return `${this.currency}:${amount.toFixed(2)}`;
  }
}

// Nothing is logged when the decorator is applied or an instance is created.
// (.length instead of deepEqual(CALL_LOG_02, []): that assertion would narrow the type to never[].)
assert.equal(CALL_LOG_02.length, 0);
const prices02 = new PriceService02();
assert.equal(CALL_LOG_02.length, 0);

// `this` is kept: the private currency field is read correctly.
assert.equal(prices02.format(12.5), "UAH:12.50");
assert.equal(prices02.format(0), "UAH:0.00");

assert.deepEqual(CALL_LOG_02, [
  { method: "format", args: [12.5] },
  { method: "format", args: [0] },
]);

// Each entry has its own array: the log stores copies, not one shared args array.
assert.notStrictEqual(CALL_LOG_02[0]?.args, CALL_LOG_02[1]?.args);

const formatted02: string = prices02.format(5);
assert.equal(formatted02, "UAH:5.00");

// @ts-expect-error - format() takes a number, not a string
const formatString02 = () => prices02.format("5");


// #endregion

// #region 3. Фабрика декоратора: перевірка відсотка знижки
/*
 * Decorator Factory
 *
 * Мета: Створити параметризований декоратор, який перевіряє аргумент до виконання методу.
 *
 * Стартовий код
 * function ValidatePercent03(parameterIndex: number) {
 *   // TODO: поверни сучасний method decorator
 * }
 *
 * class DiscountService03 {
 *   calls = 0;
 *
 *   @ValidatePercent03(1)
 *   applyDiscount(price: number, percent: number): number {
 *     this.calls++;
 *     return price * (1 - percent / 100);
 *   }
 * }
 *
 * Чіткі вимоги
 * ValidatePercent03(index) повертає сучасний method decorator з аргументами originalMethod
 *   та context.
 * При кожному виклику методу прочитай аргумент із позиції parameterIndex (нумерація з 0).
 * Допускай лише number, який є скінченним і знаходиться у діапазоні 0–100 включно.
 * Для недопустимого значення кинь RangeError("Invalid percent") до виклику оригінального методу.
 * Якщо parameterIndex не є невід’ємним цілим числом, фабрика повинна одразу кинути
 *   RangeError("Invalid parameter index").
 * Поверни точний результат, збережи this та всі аргументи;
 * додаткових обмежень на price немає.
 *
 * Очікувана поведінка
 * const discount03 = new DiscountService03();
 * discount03.applyDiscount(200, 0);    // 200
 * discount03.applyDiscount(200, 25);   // 150
 * discount03.applyDiscount(200, 100);  // 0
 * discount03.calls; // 3
 *
 * discount03.applyDiscount(200, 101);
 * // RangeError("Invalid percent"), calls лишається 3
 *
 * Runtime-тести
 * Відсотки 0, 25, 100 обробляються правильно.
 * Відсотки -1, 101, NaN, Infinity викликають RangeError.
 * Для невалідних значень calls не збільшується.
 * Сама фабрика відкидає індекси -1 та 1.5.
 *
 * Compile-time перевірки
 * Параметр percent у applyDiscount() має тип number.
 * Негативні типові перевірки не запускаються під час runtime-тестування.
 */

function ValidatePercent03(parameterIndex: number) {
  if (!Number.isInteger(parameterIndex) || parameterIndex < 0) {
    throw new RangeError("Invalid parameter index");
  }

  return function <This, Args extends unknown[], Result>(
    originalMethod: (this: This, ...args: Args) => Result,
    context: ClassMethodDecoratorContext<
      This, (this: This, ...args: Args) => Result
    >,
  ) {
    return function (this: This, ...args: Args): Result {
      const percent = args[parameterIndex];

      if (
        typeof percent !== "number" ||
        !Number.isFinite(percent) ||
        percent < 0 ||
        percent > 100
      ) {
        throw new RangeError("Invalid percent");
      }

      return originalMethod.apply(this, args);
    };
  };
}

class DiscountService03 {
  calls = 0;

  @ValidatePercent03(1)
  applyDiscount(price: number, percent: number): number {
    this.calls++;
    return price * (1 - percent / 100);
  }
}

const discount03 = new DiscountService03();
assert.equal(discount03.applyDiscount(200, 0), 200);
assert.equal(discount03.applyDiscount(200, 25), 150);
assert.equal(discount03.applyDiscount(200, 100), 0);
assert.equal(discount03.calls, 3);

// Invalid percents are rejected before the original method runs.
for (const invalidPercent of [-1, 101, NaN, Infinity]) {
  assert.throws(() => discount03.applyDiscount(200, invalidPercent), {
    name: "RangeError",
    message: "Invalid percent",
  });
}
assert.equal(discount03.calls, 3);

// The factory rejects invalid parameter indexes right away.
for (const invalidIndex of [-1, 1.5]) {
  assert.throws(() => ValidatePercent03(invalidIndex), {
    name: "RangeError",
    message: "Invalid parameter index",
  });
}

const discountedPrice03: number = discount03.applyDiscount(100, 10);
assert.equal(discountedPrice03, 90);

// Negative type checks are wrapped in functions, so they never run.
// @ts-expect-error - percent is a number, not a string
const applyStringPercent03 = () => discount03.applyDiscount(200, "25");

// #endregion

// #region 4. Нормалізація початкового значення поля
/*
 * Field Decorator
 *
 * Мета: Зрозуміти контракт стандартного Field Decorator та повернення функції-ініціалізатора.
 *
 * Стартовий код
 * function TrimField04(
 *   _value: undefined,
 *   context: ClassFieldDecoratorContext<unknown, string>,
 * ) {
 *   // TODO: поверни ініціалізатор (initialValue: string) => string
 * }
 *
 * class Customer04 {
 *   @TrimField04
 *   name = "  Olena  ";
 *
 *   @TrimField04
 *   city = "  Lviv  ";
 * }
 *
 * Чіткі вимоги
 * Не змінюй клас Customer04: реалізуй нормалізацію лише у TrimField04.
 * Декоратор повертає функцію, яка приймає початковий рядок і повертає результат trim().
 * Очищення пробілів відбувається при створенні кожного екземпляра, але не при подальшому
 *   присвоєнні полю.
 * Використовуй context.kind === "field" для перевірки виду елемента.
 * Для іншого виду кидай Error (у цьому завданні таких застосувань немає).
 * Не використовуй legacy field decorator із одним аргументом target.
 *
 * Очікувана поведінка
 * const customer04 = new Customer04();
 * customer04.name; // "Olena"
 * customer04.city; // "Lviv"
 *
 * customer04.name = "  Petro  ";
 * customer04.name; // "  Petro  " (подальші записи НЕ перехоплюються)
 *
 * Runtime-тести
 * Два нові екземпляри отримують очищені значення.
 * Рядки з пробілами по обидва боки перетворюються правильно.
 * Ручне присвоєння нового значення не викликає повторного trim().
 * Значення без пробілів не змінюється.
 *
 * Compile-time перевірки
 * Поле залишається типу string.
 * Field Decorator не застосовується як legacy property decorator.
 */

function TrimField04(
  _value: undefined,
  context: ClassFieldDecoratorContext<unknown, string>,
) {
  if (context.kind !== "field") {
    throw new Error("TrimField04 can only be applied to fields");
  }

  return function (initialValue: string): string {
    return initialValue.trim();
  };
}

class Customer04 {
  @TrimField04
  name = "  Olena  ";

  @TrimField04
  city = "  Lviv  ";
}

const customer04 = new Customer04();
assert.equal(customer04.name, "Olena");
assert.equal(customer04.city, "Lviv");

// Every new instance gets trimmed values.
const anotherCustomer04 = new Customer04();
assert.equal(anotherCustomer04.name, "Olena");
assert.equal(anotherCustomer04.city, "Lviv");

// Later assignments are not intercepted.
customer04.name = "  Petro  ";
assert.equal(customer04.name, "  Petro  ");
assert.equal(anotherCustomer04.name, "Olena");

// A separate class checks other strings without changing Customer04.
class Product04 {
  @TrimField04
  sku = "SKU-1";

  @TrimField04
  title = "\t Lamp \n";
}

const product04 = new Product04();
assert.equal(product04.sku, "SKU-1");
assert.equal(product04.title, "Lamp");

// The field stays a string.
const customerName04: string = customer04.name;
assert.equal(customerName04, "  Petro  ");

const assignNumberName04 = () => {
  // @ts-expect-error - name is a string field
  customer04.name = 42;
};

// Never called: it only holds the compile-time checks below.
function invalidFieldDecoratorsCheck04() {
  function LegacyField04(target: object, propertyKey: string): void {}

  class LegacyCustomer04 {
    // @ts-expect-error - a legacy (target, propertyKey) decorator is not a modern field decorator
    @LegacyField04
    name = "Olena";
  }

  class Counter04 {
    // @ts-expect-error - TrimField04 works only on string fields
    @TrimField04
    count = 1;
  }
}

// #endregion

// #region 5. Послідовність фабрик, застосування та викликів
/*
 * Порядок виконання
 *
 * Мета: Навчитися розрізняти три моменти: виконання factory, застосування decorator, виклик
 *   обгорнутого методу.
 *
 * Стартовий код
 * const TRACE_05: string[] = [];
 *
 * function Mark05(label: string) {
 *   // TODO: запиши `factory:${label}` і поверни method decorator
 *   // Декоратор записує `apply:${label}` під час застосування
 *   // Обгортка записує `call:${label}` під час виклику методу
 * }
 *
 * class Demo05 {
 *   @Mark05("outer")
 *   @Mark05("inner")
 *   run(): string {
 *     TRACE_05.push("original");
 *     return "done";
 *   }
 * }
 *
 * const demo05 = new Demo05();
 * const result05 = demo05.run();
 *
 * Чіткі вимоги
 * У фабриці одразу додавай factory:<label> до TRACE_05.
 * У повернутому method decorator додай apply:<label> до TRACE_05.
 * Поверни обгортку, яка перед оригінальним методом додає call:<label>.
 * Журнал повинен мати точно сім записів у визначеному нижче порядку.
 * Результат run() повинен залишитися "done".
 * Не вставляй ручні записи журналу поза фабриками/декораторами/оригінальним методом.
 *
 * Очікувана поведінка
 * result05; // "done"
 * TRACE_05;
 * // [
 * //   "factory:outer",
 * //   "factory:inner",
 * //   "apply:inner",
 * //   "apply:outer",
 * //   "call:outer",
 * //   "call:inner",
 * //   "original",
 * // ]
 *
 * Runtime-тести
 * Перевір точний порядок усіх 7 повідомлень (deepEqual).
 * Після визначення класу є рівно чотири записи: factory та apply.
 * Виклик методу додає рівно три записи.
 * Метод повертає "done".
 *
 * Compile-time перевірки
 * Усі декоратори використовують сучасну двоаргументну сигнатуру (value, context).
 */

const TRACE_05: string[] = [];

function Mark05(label: string) {
  TRACE_05.push(`factory:${label}`);

  return function <This, Args extends unknown[], Result>(
    originalMethod: (this: This, ...args: Args) => Result,
    context: ClassMethodDecoratorContext<
      This, (this: This, ...args: Args) => Result
    >,
  ) {
    TRACE_05.push(`apply:${label}`);

    return function (this: This, ...args: Args): Result {
      TRACE_05.push(`call:${label}`);
      return originalMethod.apply(this, args);
    };
  };
}

class Demo05 {
  @Mark05("outer")
  @Mark05("inner")
  run(): string {
    TRACE_05.push("original");
    return "done";
  }
}

// After the class definition: factories run top-down, decorators are applied bottom-up.
assert.deepEqual(TRACE_05, [
  "factory:outer",
  "factory:inner",
  "apply:inner",
  "apply:outer",
]);

const demo05 = new Demo05();
const result05 = demo05.run();

assert.strictEqual(result05, "done");

// The call adds exactly three entries: outer wrapper, inner wrapper, original method.
assert.deepEqual(TRACE_05, [
  "factory:outer",
  "factory:inner",
  "apply:inner",
  "apply:outer",
  "call:outer",
  "call:inner",
  "original",
]);

// #endregion
