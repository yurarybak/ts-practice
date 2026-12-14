import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 2 — Union, Tuple та Intersection

// #region 6. String Literal Types
/*
 * Створи type OrderStatus = 'pending' | 'paid' | 'cancelled'.
 * Створи type Order з id: string і status: OrderStatus. Напиши isCompleted(order: Order): boolean, яка повертає true тільки для paid.
 *
 * Що перевірити:
 * Всі три статуси, а також неправильний статус із @ts-expect-error.
 */

type OrderStatus = "pending" | "paid" | "cancelled";
type Order = {
  id: string;
  status: OrderStatus;
};

function isCompleted(order: Order): boolean {
  return order.status === "paid";
}

const order1: Order = {
  id: "1",
  status: "cancelled",
};

const order2: Order = {
  id: "2",
  status: "paid",
};

const order3: Order = {
  id: "3",
  status: "pending",
};

const order4: Order = {
  id: "4",
  // @ts-expect-error
  status: "1234565",
};

console.log("Is completed 1", isCompleted(order1));
console.log("Is completed 2", isCompleted(order2));
console.log("Is completed 3", isCompleted(order3));

// #endregion

// #region 7. Union із примітивів
/*
 * Створи type Identifier = string | number.
 * Напиши formatIdentifier(id: Identifier): string.
 * Якщо id є числом — повертай 'ID-NUM: значення', якщо рядком — 'ID-STR: значення'.
 *
 * Що перевірити:
 * Виклики з 123, 'abc' і помилка для boolean.
 */

type Identifier = number | string;

function name(id: Identifier): string {
  return typeof id === "number" ? `ID-NUM: ${id}` : `ID-STR: ${id}`;
}

// #endregion

// #region 8. Tuple — координати
/*
 * Створи type Coordinates = [number, number].
 * Напиши formatCoordinates(coordinates: Coordinates): string, яка повертає координати у форматі 'lat: X, lng: Y'.
 *
 * Що перевірити:
 * Два набори координат. Перевір, що пропуск другого значення спричиняє помилку типізації.
 */

type Coordinates = [number, number];

function formatCoordinates(coordinates: Coordinates): string {
  const [lat, lng] = coordinates;
  return `lat: ${lat}, lng: ${lng}`;
}

console.log("Coordinates", formatCoordinates([23, 55]));
// @ts-expect-error
console.log("Coordinates", formatCoordinates([55]));

// #endregion

// #region 9. Функціональний Type Alias
/*
 * Створи type MathOperation = (a: number, b: number) => number.
 * Реалізуй add, subtract, multiply. Напиши executeOperation(operation: MathOperation, a: number, b: number): number.
 *
 * Що перевірити:
 * 5+3=8, 5-3=2, 5×3=15.
 */

type MathOperation = (a: number, b: number) => number;

function add(a: number, b: number): number {
  return a + b;
}

function subtract(a: number, b: number): number {
  return a - b;
}

function multiply(a: number, b: number): number {
  return a * b;
}

function executeOperation(
  operation: MathOperation,
  a: number,
  b: number,
): number {
  return operation(a, b);
}

console.log("Add", executeOperation(add, 5, 5));
console.log("Subtract", executeOperation(subtract, 10, 2));
console.log("Multiple", executeOperation(add, 2, 2));

// #endregion

// #region 10. Intersection Types
/*
 * Створи type Person з id: number і name: string.
 * Створи type EmployeeDetails із department: string та salary: number.
 * Створи type Employee як перетин обох типів. Напиши getEmployeeInfo(employee: Employee): string.
 *
 * Що перевірити:
 * Створи двох співробітників та переконайся, що всі поля обов'язкові.
 */

type Person = {
  id: number;
  name: string;
};

type EmployeeDetails = {
  department: string;
  salary: number;
};

type Employee = Person & EmployeeDetails;

const employee1: Employee = {
  id: 1,
  name: "John",
  department: "Police",
  salary: 1000,
};

// @ts-expect-error - property salary is required
const employee2: Employee = {
  id: 2,
  name: "John",
  department: "Police",
};

// #endregion
