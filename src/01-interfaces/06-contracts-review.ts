import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 26. Методи інтерфейсу
/*
 * Створи interface Counter із value: number та методами increment(): void, decrement(): void, reset(): void, getValue(): number.
 * Реалізуй об'єкт counter. Значення не повинно ставати меншим за 0.
 *
 * Що перевірити:
 * Збільш на 3, зменш на 1, скинь значення. Спробуй decrement() при нулі.
 */

interface Counter {
  value: number;
  increment(): void;
  decrement(): void;
  reset(): void;
  getValue(): number;
}

const counter: Counter = {
  value: 0,
  increment() {
    this.value++;
  },
  decrement() {
    if (this.value > 0) {
      this.value--;
    }
  },
  reset() {
    this.value = 0;
  },
  getValue() {
    return this.value;
  },
};

counter.increment();
counter.increment();
counter.increment();
console.log("Counter Value:", counter.getValue()); // 3
counter.decrement();
console.log("Counter Value:", counter.getValue()); // 2
counter.reset();
console.log("Counter Value:", counter.getValue()); // 0
counter.decrement(); // Should not go below 0

// #endregion

// #region 27. Callable Interface
/*
 * Створи interface Product із id: number, name: string, price: number.
 * Оголоси interface ProductFilter як функцію, що отримує Product та повертає boolean.
 * Реалізуй фільтр продуктів із ціною понад 1000 і застосуй через products.filter().
 *
 * Що перевірити:
 * Використай чотири товари з різними цінами, включно з товаром за 1000.
 */

interface Product {
  id: number;
  name: string;
  price: number;
}

interface ProductFilter {
  (product: Product): boolean;
}

const productsFilter: ProductFilter = (product) => product.price > 1000;

const products: Product[] = [
  { id: 1, name: "Laptop", price: 1200 },
  { id: 2, name: "Mouse", price: 25 },
  { id: 3, name: "Keyboard", price: 75 },
  { id: 4, name: "Monitor", price: 1000 },
];

const filteredProducts = products.filter(productsFilter);
console.log("Filtered Products:", filteredProducts);

// #endregion

// #region 28. Наслідування extends
/*
 * Створи interface BaseEmployee з id, name, email.
 * Створи Developer extends BaseEmployee із programmingLanguages: string[] і Designer extends BaseEmployee із designTools: string[].
 * Напиши printEmployeeInfo(employee: BaseEmployee): void та виклич для обох типів.
 *
 * Що перевірити:
 * Перевір, що функція працює і з Developer, і з Designer.
 */

interface Person {
  id: number;
  name: string;
  email: string;
}

interface Developer extends Person {
  programmingLanguages: string[];
}

interface Designer extends Person {
  designTools: string[];
}

function printEmployeeInfo(employee: Person): void {
  console.log(
    `ID: ${employee.id}, Name: ${employee.name}, Email: ${employee.email}`,
  );
}

const developer: Developer = {
  id: 1,
  name: "Alice",
  email: "alice@test.com",
  programmingLanguages: ["TypeScript", "JavaScript"],
};

const designer: Designer = {
  id: 2,
  name: "Bob",
  email: "bob@test.com",
  designTools: ["Photoshop", "Illustrator"],
};

printEmployeeInfo(developer);
printEmployeeInfo(designer);

// #endregion

// #region 29. Множинне наслідування
/*
 * Створи interface Person із name, age; interface Worker із company, salary.
 * Створи interface Manager extends Person, Worker із teamSize: number.
 * Напиши isSeniorManager(manager: Manager): boolean, яка повертає true, якщо teamSize >= 10.
 *
 * Що перевірити:
 * Перевір менеджерів із командами 5, 10 та 15 осіб.
 */

interface Person1 {
  name: string;
  age: number;
}

interface Worker {
  company: string;
  salary: number;
}

interface Manager extends Person1, Worker {
  teamSize: number;
}

function isSeniorManager(manager: Manager): boolean {
  return manager.teamSize >= 10;
}

const manager1: Manager = {
  name: "John",
  age: 35,
  company: "TechCorp",
  salary: 80000,
  teamSize: 5,
};

const manager2: Manager = {
  name: "John",
  age: 32,
  company: "TechCorp",
  salary: 20000,
  teamSize: 10,
};

const manager3: Manager = {
  name: "John",
  age: 31,
  company: "TechCorp",
  salary: 10000,
  teamSize: 15,
};

isSeniorManager(manager1);
isSeniorManager(manager2);
isSeniorManager(manager3);

// #endregion

// #region 30. Nested Readonly
/*
 * Створи interface ServerConfig із readonly host: string та readonly database: { readonly name: string; readonly port: number }.
 * Створи конфігурацію.
 * Спробуй змінити host, database.port і повністю переприсвоїти database. Поясни поведінку readonly.
 *
 * Що перевірити:
 * Перевір усі три помилки TypeScript. Далі прибери readonly з port і перевір різницю.
 */

interface ServerConfig {
  readonly host: string;
  readonly database: {
    readonly name: string;
    readonly port: number;
  };
}

const serverConfig: ServerConfig = {
  host: "localhost",
  database: {
    name: "db_name",
    port: 5743,
  },
};

// @ts-expect-error
serverConfig.host = "prod";

// @ts-expect-error
serverConfig.database.name = "db_name_1";
// @ts-expect-error
serverConfig.database.port = 3000;

// @ts-expect-error
serverConfig.database = {
  name: "test",
  port: 3001,
};

// #endregion
