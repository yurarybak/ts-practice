// Рівень 2 — Робота з контрактами

import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 6. Методи всередині interface
/*
 * Створи Wallet з balance: number і методами deposit(amount: number): void, withdraw(amount: number): boolean, getBalance(): number.
 * Реалізуй об'єкт wallet. Заборони зняття більшої суми, ніж залишок, і непозитивні операції.
 */

export interface Wallet {
  balance: number;
  deposit(amount: number): void;
  withdraw(amount: number): boolean;
  getBalance(): number;
}

const wallet: Wallet = {
  balance: 0,
  deposit(amount: number): void {
    if (amount > 0) {
      this.balance += amount;
    }
  },
  withdraw(amount: number): boolean {
    const balance = this.getBalance();
    if (amount > 0 && amount <= balance) {
      this.balance -= amount;
      return true;
    }
    return false;
  },
  getBalance(): number {
    return this.balance;
  },
};

wallet.deposit(100);
console.log(wallet.getBalance());
wallet.withdraw(50);
console.log(wallet.getBalance());

// #endregion

// #region 7. Interface для функцій
/*
 * Створи UserFilter як callable interface: функція отримує User і повертає boolean.
 * Додай до User поле age: number в окремому файлі вправи.
 * Реалізуй фільтр, який залишає користувачів від 18 років, і застосуй його через users.filter().
 */

export interface UserFilter {
  (user: User): boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  age: number;
}

const users: User[] = [
  { id: 1, name: "Alice", email: "alice@example.com", age: 25 },
  { id: 2, name: "Bob", email: "bob@example.com", age: 17 },
  {
    id: 3,
    name: "Charlie",
    email: "charlie@example.com",
    age: 30,
  },
];

const adultFilter: UserFilter = (user: User) => user.age >= 18;
const adults = users.filter(adultFilter);
console.log(adults); // Alice and Charlie

// #endregion

// #region 8. Наслідування через extends
/*
 * Створи BaseUser з id, name, email.
 * Створи Admin extends BaseUser з permissions: string[] і role: 'admin'.
 * Створи Customer extends BaseUser з bonusPoints: number і role: 'customer'.
 * Напиши printUserInfo(user: BaseUser): void та виклич для обох.
 */

interface BaseUser {
  id: number;
  name: string;
  email: string;
}

interface Admin extends BaseUser {
  permissions: string[];
  role: "admin";
}

interface Customer extends BaseUser {
  bonusPoints: number;
  role: "customer";
}

function printUserInfo(user: BaseUser): void {
  console.log(`
    ID: ${user.id}
    Name: ${user.name}
    Email: ${user.email},
  `);
}

const admin: Admin = {
  id: 1,
  name: "Admin User",
  email: "admin@example.com",
  permissions: ["read", "write", "delete"],
  role: "admin",
};

const customer: Customer = {
  id: 2,
  name: "Customer User",
  email: "customer@example.com",
  bonusPoints: 100,
  role: "customer",
};

printUserInfo(admin);
printUserInfo(customer);

// #endregion

// #region 9. Множинне наслідування
/*
 * Створи Person (name, age), Employee (employeeId, department) і Developer extends Person, Employee.
 * Додай skills: string[] і experienceYears: number.
 * Створи Developer та функцію, яка визначає, чи має він навичку 'TypeScript'.
 */

export interface Person {
  name: string;
  age: number;
}

export interface Employee {
  employeeId: number;
  department: string;
}

export interface Developer extends Person, Employee {
  skills: string[];
  experienceYears: number;
}

const developer: Developer = {
  name: "Dev User",
  age: 28,
  employeeId: 101,
  department: "Engineering",
  skills: ["JavaScript", "TypeScript", "React"],
  experienceYears: 5,
};

function hasSkill(developer: Developer, skill: string): boolean {
  return developer.skills.includes(skill);
}
console.log(hasSkill(developer, "TypeScript")); // true

// #endregion

// #region 10. Readonly і вкладені об'єкти
/*
 * Створи Config із readonly database: { host: string; port: number } і readonly appName: string.
 * Перевір, чи можна змінити database.host, а чи можна переприсвоїти database цілком.
 * Зміни контракт так, щоб host і port також не можна було переприсвоювати.
 */

interface Config {
  readonly database: {
    readonly host: string;
    readonly port: number;
  };
  readonly appName: string;
}

const config: Config = {
  database: {
    host: "localhost",
    port: 5432
  },
  appName: "My App"
};

// @ts-expect-error
config.database.host = "test"; // Error: Cannot assign to 'host' because it is a read-only property.

// @ts-expect-error
config.database = { host: "test", port: 5432 }; // Error: Cannot assign to 'database' because it is a read-only property.

// #endregion
