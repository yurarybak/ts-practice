import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 1 — Основи

// #region 1. ID: string або number
/*
 * Створи type EntityId = string | number.
 * Реалізуй formatId(id: EntityId): string.
 * Для string повертай 'STR-id', для number — 'NUM-id'. Використай typeof.
 *
 * Що перевірити:
 * Перевір '123', 123, 0 і помилку для boolean.
 */

type EntityId = string | number;

function formatId(id: EntityId): string {
  if (typeof id === "string") {
    return `STR-${id}`;
  }
  return `NUM-${id}`;
}

console.log("STR-id", formatId("123"));
console.log("NUM-id", formatId(123));
console.log("NUM-id", formatId(0));

// @ts-expect-error Error: Argument of type 'boolean' is not assignable to parameter of type 'EntityId'.
formatId(true);

// #endregion

// #region 2. UserStatus
/*
 * Створи type UserStatus = 'active' | 'blocked' | 'pending'.
 * Створи type User з id, name, status.
 * Напиши isUserActive(user: User): boolean та isUserBlocked(user: User): boolean.
 *
 * Що перевірити:
 * Створи три об'єкти з різними статусами, перевір усі значення.
 */

type UserStatus = "active" | "blocked" | "pending";
type User = {
  id: string;
  name: string;
  status: UserStatus;
};

function isUserActive(user: User): boolean {
  return user.status === "active";
}

function isUserBlocked(user: User): boolean {
  return user.status === "blocked";
}

const user1: User = {
  id: "1",
  name: "User_1",
  status: "active",
};

const user2: User = {
  id: "2",
  name: "User_2",
  status: "blocked",
};
const user3: User = {
  id: "1",
  name: "User_3",
  status: "pending",
};

console.log("is User1 Active", isUserActive(user1));
console.log("is User2 Active", isUserActive(user2));
console.log("is User3 Active", isUserActive(user3));

console.log("is User1 Blocked", isUserBlocked(user1));
console.log("is User2 Blocked", isUserBlocked(user2));
console.log("is User3 Blocked", isUserBlocked(user3));

// #endregion

// #region 3. Nullable Values
/*
 * Створи type NullableString = string | null.
 * Напиши getDisplayName(name: NullableString): string. Якщо name === null, повертай 'Anonymous', інакше саме ім'я.
 *
 * Що перевірити:
 * Перевір 'John', null та порожній рядок. Для '' результат повинен залишитися порожнім рядком.
 */

type NullableString = string | null;

function getDisplayName(name: NullableString): string {
  return name === null ? "Anonymous" : name;
}

console.log(getDisplayName("John"));
console.log(getDisplayName(null));
console.log(getDisplayName(""));

// #endregion

// #region 4. Базовий Intersection
/*
 * Створи type Person з name, age та type ContactInfo з email, phone?.
 * Створи type Customer = Person & ContactInfo.
 * Реалізуй getCustomerInfo(customer: Customer): string.
 *
 * Що перевірити:
 * Створи два об'єкти, один без телефону. Перевір, що всі обов'язкові поля присутні.
 */

type Person = {
  name: string;
  age: number;
};

type ContactInfo = {
  email: string;
  phone?: string;
};

type Customer = Person & ContactInfo;

function getCustomerInfo(customer: Customer): string {
  return `
  name: ${customer.name}
  age: ${customer.age}
  email: ${customer.email}
  phone: ${customer.phone}
  `;
}

const customer1: Customer = {
  name: "Customer_1",
  age: 30,
  email: "test@test.com",
  phone: "+3789456123",
};

const customer2: Customer = {
  name: "Customer_2",
  age: 29,
  email: "test@test2.com",
};

console.log("Customer info 1", getCustomerInfo(customer1));
console.log("Customer info 2", getCustomerInfo(customer2));

// #endregion

// #region 5. Employee Entity
/*
 * Створи type BaseEntity з readonly id: string і createdAt: Date.
 * Створи type EmployeeData з name, department, salary.
 * Побудуй type EmployeeEntity = BaseEntity & EmployeeData.
 *
 * Що перевірити:
 * Створи двох співробітників. Перевір readonly id і відсутнє обов'язкове поле через @ts-expect-error.
 */

type BaseEntity = {
  readonly id: string;
  createdAt: Date;
};

type EmployeeData = {
  name: string;
  department: string;
  salary: number;
};

type EmployeeEntity = BaseEntity & EmployeeData;

const employee1: EmployeeEntity = {
  id: "1",
  createdAt: new Date(),
  name: "Employee_1",
  department: "Department_1",
  salary: 120
};

// @ts-expect-error - Error: Cannot assign to 'id' because it is a read-only property.
employee1.id = "3";

// @ts-expect-error - Property 'salary' is missing in type
const employee2: EmployeeEntity = {
  id: "2",
  createdAt: new Date(),
  name: "Employee_2",
  department: "Department_2",
};

// #endregion
