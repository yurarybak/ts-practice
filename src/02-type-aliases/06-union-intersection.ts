import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 2 — Union та Intersection

// #region 26. Order Status Union
/*
 * Створи type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled'.
 * Створи type Order із id: string, status: OrderStatus.
 * Напиши isFinished(order: Order): boolean, яка повертає true для delivered та cancelled.
 *
 * Що перевірити:
 * Перевір усі п'ять статусів і неправильний статус через @ts-expect-error.
 */

type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";
type Order = {
  id: string;
  status: OrderStatus;
};

function isFinished(order: Order): boolean {
  return order.status === "delivered" || order.status === "cancelled";
}

const order1: Order = {
  id: "1",
  status: "new",
};
const order2: Order = {
  id: "2",
  status: "processing",
};
const order3: Order = {
  id: "3",
  status: "shipped",
};
const order4: Order = {
  id: "4",
  status: "delivered",
};
const order5: Order = {
  id: "5",
  status: "cancelled",
};

const order6: Order = {
  id: "6",
  // @ts-expect-error - Error: Type '"fake"' is not assignable to type 'OrderStatus'.
  status: "fake",
};

console.log("order1", isFinished(order1));
console.log("order2", isFinished(order2));
console.log("order3", isFinished(order3));
console.log("order4", isFinished(order4));
console.log("order5", isFinished(order5));

// #endregion

// #region 27. String або Number ID
/*
 * Створи type EntityId = string | number.
 * Напиши normalizeId(id: EntityId): string, яка для числового ID повертає 'NUM-123', а для рядкового — 'STR-abc'.
 * Використай typeof для розрізнення типів.
 *
 * Що перевірити:
 * Перевір 123, 'abc', 0 та помилку типізації для boolean.
 */

type EntityId = string | number;

function normalizeId(id: EntityId): string {
  if (typeof id === "number") {
    return `NUM-${id}`;
  }
  return `STR-${id}`;
}

const numId: EntityId = 123;
const strId: EntityId = "1abc";

normalizeId(numId);
normalizeId(strId);
normalizeId(0);
// @ts-expect-error - Error: Argument of type 'boolean' is not assignable to parameter of type 'EntityId'.
normalizeId(true);

// #endregion

// #region 28. Employee Intersection
/*
 * Створи type Person з id: string, name: string, age: number.
 * Створи type Employment з company: string, position: string, salary: number.
 * Створи type Employee = Person & Employment.
 * Реалізуй formatEmployee(employee: Employee): string.
 *
 * Що перевірити:
 * Створи двох співробітників. Спробуй створити Employee без salary та перевір помилку.
 */

type Person = {
  id: string;
  name: string;
  age: number;
};

type Employment = {
  company: string;
  position: string;
  salary: number;
};

type Employee = Person & Employment;

function formatEmployee(employee: Employee): string {
  return `
  id: ${employee.id}, 
  name: ${employee.name},
  age: ${employee.age},
  company: ${employee.company},
  position: ${employee.position},
  salary: ${employee.salary}
  `;
}

const employee1: Employee = {
  id: "1",
  name: "John",
  age: 35,
  company: "Company name",
  position: "Position",
  salary: 12,
};

const employee2: Employee = {
  id: "2",
  name: "Jane",
  age: 22,
  company: "Company name",
  position: "Position",
  salary: 400,
};

// @ts-expect-error - 'salary' is declared here.
const employee3: Employee = {
  id: "2",
  name: "Jane",
  age: 22,
  company: "Company name",
  position: "Position",
};

console.log("formatEmployee1", formatEmployee(employee1));
console.log("formatEmployee2", formatEmployee(employee2));

// #endregion

// #region 29. Delivery Tuple
/*
 * Створи type DeliveryLocation = [latitude: number, longitude: number].
 * Створи type Delivery з id: string, address: string, location: DeliveryLocation.
 * Напиши getLocation(delivery: Delivery): DeliveryLocation.
 *
 * Що перевірити:
 * Дві доставки. Перевір, що неправильна кількість координат або рядок замість числа забороняється.
 */

type DeliveryLocation = [latitude: number, longitude: number];

type Delivery = {
  id: string;
  address: string;
  location: DeliveryLocation;
};

function getLocation(delivery: Delivery): DeliveryLocation {
  return delivery.location;
}

const delivery1: Delivery = {
  id: "1",
  address: "Test address",
  location: [12, 55],
};

const delivery2: Delivery = {
  id: "2",
  address: "Test address",
  location: [77, 88],
};

const delivery3: Delivery = {
  id: "3",
  address: "Test address",
  // @ts-expect-error - Source has 3 element(s) but target allows only 2
  location: [77, 88, 77],
};

console.log("getLocation delivery1", getLocation(delivery1));
console.log("getLocation delivery2", getLocation(delivery2));

// #endregion

// #region 30. User Permissions
/*
 * Створи type UserRole = 'admin' | 'manager' | 'user'.
 * Створи type BaseUser із id, name, role: UserRole та type Permissions із permissions: string[].
 * Створи type UserWithPermissions = BaseUser & Permissions.
 * Напиши canDeleteUsers(user: UserWithPermissions): boolean — true лише якщо роль admin і серед permissions є 'users.delete'.
 *
 * Що перевірити:
 * Перевір admin із дозволом, admin без дозволу, manager із дозволом та звичайного user.
 */

type UserRole = "admin" | "manager" | "user";

type BaseUser = {
  id: string;
  name: string;
  role: UserRole;
};

type Permissions = {
  permissions: string[];
};

type UserWithPermissions = BaseUser & Permissions;

function canDeleteUsers(user: UserWithPermissions): boolean {
  return user.role === "admin" && user.permissions.includes("users.delete");
}

const user1: UserWithPermissions = {
  id: "1",
  name: "User 1",
  role: "admin",
  permissions: ["users.delete"],
};

const user2: UserWithPermissions = {
  id: "2",
  name: "User 2",
  role: "manager",
  permissions: ["users.read"],
};

const user3: UserWithPermissions = {
  id: "3",
  name: "User 3",
  role: "user",
  permissions: [],
};

console.log('canDeleteUsers true', canDeleteUsers(user1));
console.log('canDeleteUsers false', canDeleteUsers(user2));
console.log('canDeleteUsers false', canDeleteUsers(user3));

// #endregion
