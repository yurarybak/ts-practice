// Type Alias — це спосіб створити власну назву для будь-якого типу в TypeScript.

import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 1 — Основи Type Aliases

// #region 1. Примітивні Type Aliases
/*
 * Створи типи UserId = string, UserAge = number та IsActive = boolean.
 * Створи по дві змінні кожного типу. Спробуй присвоїти UserId число і зафіксуй помилку TypeScript.
 *
 * Що перевірити:
 * Правильні присвоєння працюють, неправильне — @ts-expect-error.
 */

type User = string;
type UserAge = number;
type IsActive = boolean;

const user1: User = "1";
const user2: User = "2";
// @ts-expect-error
const user3: User = 3;

const age1: UserAge = 1;
const age2: UserAge = 2;

const isActive1: IsActive = true;
const isActive2: IsActive = true;

// #endregion

// #region 2. Об'єкт через type
/*
 * Створи type User із id: number, name: string, email: string та isActive: boolean.
 * Створи масив із трьох користувачів. Напиши getActiveUsers(users: User[]): User[], що повертає активних.
 *
 * Що перевірити:
 * Двоє активних користувачів, один неактивний.
 */

type User1 = {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
};

const users: User1[] = [
  {
    id: 1,
    name: "John Doe1",
    email: "test1@test.com",
    isActive: true,
  },
  {
    id: 2,
    name: "John Doe2",
    email: "test2@test.com",
    isActive: true,
  },
  {
    id: 3,
    name: "John Doe3",
    email: "test3@test.com",
    isActive: true,
  },
];

function getActiveUsers(users: User1[]): User1[] {
  return users.filter((user) => user.isActive);
}

const activeUsers = getActiveUsers(users);
console.log("active users", activeUsers);

// #endregion

// #region 3. Optional та Readonly
/*
 * Створи type Product з readonly id: string, name: string, price: number, description?: string.
 * Створи два продукти. Зміни price, спробуй переприсвоїти id.
 * Напиши getDescription(product: Product): string із запасним значенням «No description».
 *
 * Що перевірити:
 * Продукт з описом і без нього, перевірка readonly.
 */

type Product = {
  readonly id: string;
  name: string;
  price: number;
  description?: string;
};

const product1: Product = {
  id: "1",
  name: "Product1",
  price: 25,
  description: "Description",
};

// @ts-expect-error
product1.id = 4;

const product2: Product = {
  id: "2",
  name: "Product2",
  price: 25,
};

function getDescription(product: Product): string {
  return product.description ?? "No description";
}

console.log("Desc1", getDescription(product1));
console.log("Desc2", getDescription(product2));

// #endregion

// #region 4. Вкладені Type Aliases
/*
 * Створи type Address з city, street, postalCode (усі string).
 * Створи type Customer із id, name, address: Address.
 * Напиши getCustomerCity(customer: Customer): string.
 *
 * Що перевірити:
 * Два клієнти з різними адресами.
 */

type Address = {
  city: string;
  street: string;
  postalCode: string;
};

type Customer = {
  id: number;
  name: string;
  address: Address;
};

const customer1: Customer = {
  id: 1,
  name: "John",
  address: {
    city: "Lviv",
    street: "Shevchenko 7",
    postalCode: "81130",
  },
};

const customer2: Customer = {
  id: 2,
  name: "Jane",
  address: {
    city: "Lviv",
    street: "Shevchenko 10",
    postalCode: "81130",
  },
};

function getCustomerCity(customer: Customer): string {
  return customer.address.city;
}

console.log("Customer city 1", getCustomerCity(customer1));
console.log("Customer city 2", getCustomerCity(customer2));

// #endregion

// #region 5. Масиви та обчислення
/*
 * Створи type CartItem з productId: string, quantity: number, price: number.
 * Створи type Cart з id: string та items: CartItem[]. Напиши calculateTotal(cart: Cart): number через reduce().
 *
 * Що перевірити:
 * Товари 2 × 100 і 3 × 50 → 350. Порожній кошик → 0
 */

type CartItem = {
  productId: string;
  quantity: number;
  price: number;
};

type Cart = {
  id: string;
  items: CartItem[];
};

const cart: Cart = {
  id: "1",
  items: [
    {
      productId: "1",
      quantity: 2,
      price: 10,
    },
    {
      productId: "2",
      quantity: 3,
      price: 5,
    },
  ],
};

function calculateTotal(cart: Cart): number {
  return cart.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);
}

console.log("Cart total", calculateTotal(cart));

// #endregion
