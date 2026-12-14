// Рівень 1 — Основи

import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 1. Створи інтерфейс User
/*
 * Оголоси User з полями id: number, name: string, email: string, isActive: boolean. Створи двох користувачів,
 * що відповідають цьому контракту. Спробуй присвоїти email число та перевір помилку TS.
 */

export interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
}
const user1: User = {
  id: 1,
  name: "John Doe",
  email: "john_doe@tets.com",
  isActive: true,
};

const user2: User = {
  id: 2,
  name: "Jane Doe",
  email: "jane_doe@tets.com",
  isActive: false,
};
console.log(user1, user2);

// #endregion

// #region 2. Необов'язкові властивості
/*
 * Створи інтерфейс Employee: id, name, email — обов'язкові; phone і department — необов'язкові.
 * Напиши функцію printEmployee(employee: Employee), яка виводить ім'я та департамент, або «Не вказано», якщо департамент відсутній.
 */

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone?: string;
  department?: string;
}

function printEmployee(employee: Employee): void {
  console.log(`
    Name: ${employee.name}
    Department: ${employee.department ?? "Not specified"}
    `);
}

const employee: Employee = {
  id: 1,
  name: "Alice Smith",
  email: "alice.smith@example.com",
};
printEmployee(employee);

// #endregion

// #region 3. Readonly властивості
/*
 * Оголоси Product із readonly id: string, name: string, price: number, readonly createdAt: Date.
 * Створи продукт, зміни його ціну, а потім спробуй змінити id.
 * Поясни, чому TypeScript забороняє останню операцію.
 */

export interface Product {
  readonly id: string;
  name: string;
  price: number;
  readonly createdAt: Date;
}

const product: Product = {
  id: "p1",
  name: "Laptop",
  price: 1200,
  createdAt: new Date(),
};

// @ts-expect-error
product.id = "p2"; // Error: Cannot assign to 'id' because it is a read-only property.

// #endregion

// #region 4. Вкладені інтерфейси
/*
 * Створи Address (city, street, zipCode) і Company (id, name, address: Address).
 * Створи дві компанії. Напиши функцію getCompanyCity(company: Company): string, яка повертає місто.
 */

export interface Address {
  city: string;
  street: string;
  zipCode: string;
}

export interface Company {
  id: number;
  name: string;
  address: Address;
}

const company: Company = {
  id: 1,
  name: "Tech Solutions",
  address: {
    city: "Kyiv",
    street: "Main St",
    zipCode: "01001",
  },
};
function getCompanyCity(company: Company): string {
  return company.address.city;
}
getCompanyCity(company); // "Kyiv"

// #endregion

// #region 5. Масиви об'єктів
/*
 * Створи OrderItem з productId, name, quantity, price і Order з id, items: OrderItem[], status: 'pending' | 'paid' | 'cancelled'.
 * Напиши calculateTotal(order: Order): number, яка обчислює суму всіх товарів з урахуванням quantity.
 */

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}
export interface Order {
  id: string;
  items: OrderItem[];
  status: "pending" | "paid" | "cancelled";
}

function calculateTotal(order: Order): number {
  return order.items.reduce(
    (total, item) => total + item.quantity * item.price,
    0,
  );
}
const order: Order = {
  id: "o1",
  items: [
    { productId: "p1", name: "Laptop", quantity: 2, price: 1200 },
    { productId: "p2", name: "Mouse", quantity: 3, price: 25 },
  ],
  status: "paid",
};
console.log(calculateTotal(order)); // 2450

// #endregion
