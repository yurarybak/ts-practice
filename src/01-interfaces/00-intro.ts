// interface — це контракт структури даних, а не об'єкт, клас чи механізм валідації під час виконання програми.

// Interfaces VS Types
// Відмінність 1. Interface підтримує Declaration Merging - Можна оголосити один інтерфейс двічі, TypeScript об'єднає ці оголошення з type так робити не можна
// Відмінність 2. Type підтримує Union Types - type ID = string | number;
// Відмінність 3. Type підтримує примітивні та tuple типи (type UserId = string;) - Interface переважно використовують для опису об'єктних структур.

import assert from "node:assert/strict";
import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

interface User0 {
  id: number;
  name: string;
  age: number;
}

function getUsersOlderThan(users: User0[], age: number): User0[] {
  return users.filter((user) => user.age > age);
}

interface User1 {
  id: number;
  email: string;
  age?: number;
  readonly name: string;
}

interface Admin extends User1 {
  role: "admin";
}
interface ApiResponse<T> {
  data: T;
  success: boolean;
}

const response: ApiResponse<Admin[]> = {
  data: [
    {
      id: 1,
      email: "admin@example.com",
      name: "Admin User",
      role: "admin",
    },
  ],
  success: true,
};

const users: User0[] = [
  { id: 1, name: "Alice", age: 25 },
  { id: 2, name: "Bob", age: 30 },
  { id: 3, name: "Charlie", age: 35 },
];

assert.deepEqual(getUsersOlderThan(users, 28), [
  { id: 2, name: "Bob", age: 30 },
  { id: 3, name: "Charlie", age: 35 },
]);
