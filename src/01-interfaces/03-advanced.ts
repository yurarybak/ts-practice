// Рівень 3 — Поглиблений TypeScript

import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 11. Index Signatures
/*
 * Створи інтерфейс StudentGrades, де ключ — довільна назва предмета (string), а значення — оцінка (number).
 * Створи об'єкт із 4 предметами. Напиши getAverageGrade(grades: StudentGrades): number.
 * Для порожнього об'єкта повертай 0.
 */

interface StudentGrades {
  [subject: string]: number;
}

const grades: StudentGrades = {
  math: 90,
  english: 85,
  science: 92,
  history: 88,
};

function getAverageGrade(grades: StudentGrades): number {
  const subjects = Object.keys(grades);

  if (subjects.length === 0) {
    return 0;
  }

  const total = subjects.reduce((sum, subject) => sum + grades[subject], 0);
  return total / subjects.length;
}

getAverageGrade(grades); // 88.75

// #endregion

// #region 12. Interface + class implements
/*
 * Створи Logger з методами log(message: string): void, error(message: string): void.
 * Реалізуй ConsoleLogger implements Logger та PrefixLogger implements Logger.
 *  PrefixLogger повинен додавати заданий у конструкторі префікс. Напиши функцію runTask(logger: Logger), яка працює з обома класами.
 */

interface Logger {
  log(message: string): void;
  error(message: string): void;
}

class ConsoleLogger implements Logger {
  log(message: string): void {
    console.log(`LOG: ${message}`);
  }
  error(message: string): void {
    console.error(`ERROR: ${message}`);
  }
}

class PrefixLogger implements Logger {
  private prefix: string;
  constructor(prefix: string) {
    this.prefix = prefix;
  }
  log(message: string): void {
    console.log(`${this.prefix} LOG: ${message}`);
  }
  error(message: string): void {
    console.error(`${this.prefix} ERROR: ${message}`);
  }
}

function runTask(logger: Logger): void {
  logger.log("Task started");
  // Simulate task
  try {
    // Simulate error
    throw new Error("Something went wrong");
  } catch (e) {
    logger.error((e as Error).message);
  }
}

const consoleLogger = new ConsoleLogger();
const prefixLogger = new PrefixLogger("[MyApp]");

runTask(consoleLogger);
runTask(prefixLogger);

// #endregion

// #region 13. Structural Typing
/*
 * Оголоси інтерфейси UserInfo та EmployeeInfo з однаковими полями id: number і name: string.
 * Створи EmployeeInfo та присвой його змінній UserInfo.
 * Потім додай salary до об'єктного літерала, переданого прямо як UserInfo, і порівняй із присвоєнням через попередньо створену змінну.
 * Поясни результат.
 */

interface UserInfo {
  id: number;
  name: string;
}

interface EmployeeInfo {
  id: number;
  name: string;
}

const employee: EmployeeInfo = {
  id: 1,
  name: "Alice",
};

const user: UserInfo = employee; // OK, structural typing allows this

const userWithSalary: UserInfo = {
  id: 2,
  name: "Bob",
  // @ts-expect-error
  salary: 50000, // Error: Object literal may only specify known properties, and 'salary' does not exist in type 'UserInfo'.
};

// #endregion

// #region 14. Declaration Merging
/*
 * Двічі оголоси interface AppConfig в одному файлі: спочатку з port: number, потім з host: string і debug: boolean.
 * Створи об'єкт AppConfig. Спробуй зробити аналогічне з двома type AppConfigType та поясни різницю.
 */

interface AppConfig {
  port: number;
}

interface AppConfig {
  host: string;
  debug: boolean;
}

const config: AppConfig = {
  port: 3000,
  host: "localhost",
  debug: true,
};

// @ts-expect-error
type AppConfigType = {
  port: number;
};

// @ts-expect-error
type AppConfigType = {
  host: string;
  debug: boolean;
};

const configType: AppConfigType = {
  port: 3000,
  // @ts-expect-error
  host: "localhost",
  debug: true,
}; // Error: Duplicate identifier 'AppConfigType'.

// #endregion

// #region 15. Generic Interface ApiResponse<T>
/*
 * Створи ApiResponse<T> із success: boolean, data: T, message?: string.
 * Створи UserResponse, ProductResponse та UsersResponse, передаючи відповідно User, Product і User[] як параметри типу.
 * Напиши printResponse<T>(response: ApiResponse<T>): void.
 */

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface User {
  id: number;
  name: string;
  email: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
}

function printResponse<T>(response: ApiResponse<T>): void {
  console.log("Success:", response.success);
  console.log("Data:", response.data);
  if (response.message) {
    console.log("Message:", response.message);
  }
}

const userResponse: ApiResponse<User> = {
  success: true,
  data: { id: 1, name: "Alice", email: "alice@example.com" },
  message: "User retrieved successfully"
};

const productResponse: ApiResponse<Product> = {
  success: true,
  data: { id: "p1", name: "Laptop", price: 1200 },
};

printResponse(userResponse);
printResponse(productResponse);

// #endregion

// #region 16. Generic пагінація
/*
 * Створи PaginationMeta (page, limit, total, totalPages) і PaginatedResponse<T> із items: T[] та meta: PaginationMeta.
 * Реалізуй paginate<T>(items: T[], page: number, limit: number): PaginatedResponse<T>.
 * Page і limit — цілі числа від 1; для інших значень кидай Error.
 * Протестуй на масиві User і Product.
 */

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

function paginate<T>(items: T[], page: number, limit: number): PaginatedResponse<T> {
  if (page < 1 || limit < 1) {
    throw new Error("Page and limit must be positive integers.");
  }
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedItems = items.slice(start, start + limit);

  return {
    items: paginatedItems,
    meta: {
      page,
      limit,
      total,
      totalPages
    }
  };
}

const users: User[] = [
  { id: 1, name: "Alice", email: "alice@example.com" },
  { id: 2, name: "Bob", email: "bob@example.com" },
  { id: 3, name: "Charlie", email: "charlie@example.com" }
];

const products: Product[] = [
  { id: "p1", name: "Laptop", price: 1200 },
  { id: "p2", name: "Phone", price: 800 },
  { id: "p3", name: "Tablet", price: 600 }
];

const paginatedUsers = paginate(users, 1, 2);
console.log(paginatedUsers);

const paginatedProducts = paginate(products, 1, 2);
console.log(paginatedProducts);

// #endregion
