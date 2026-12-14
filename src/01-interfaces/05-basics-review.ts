import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 21. Інтерфейс Book
/*
 * Створи interface Book із полями id: number, title: string, author: string, price: number, isAvailable: boolean.
 * Створи масив із трьох книг і функцію getAvailableBooks(books: Book[]): Book[], яка повертає лише доступні книги.
 *
 * Що перевірити:
 * Дві доступні книги, одна недоступна. Результат — масив із двох книг.
 */

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  isAvailable: boolean;
}

const books: Book[] = [
  {
    id: 1,
    title: "Book One",
    author: "Author A",
    price: 29.99,
    isAvailable: true,
  },
  {
    id: 2,
    title: "Book Two",
    author: "Author B",
    price: 19.99,
    isAvailable: false,
  },
  {
    id: 3,
    title: "Book Three",
    author: "Author C",
    price: 39.99,
    isAvailable: true,
  },
];

function getAvailableBooks(books: Book[]): Book[] {
  return books.filter((book) => book.isAvailable);
}

const availableBooks = getAvailableBooks(books);
console.log("Available Books:", availableBooks);

// #endregion

// #region 22. Необов'язкові властивості
/*
 * Створи interface Student із id, name, email, phone?: string, group?: string.
 * Напиши getStudentInfo(student: Student): string, яка повертає ім'я, email, телефон і групу.
 * Якщо необов'язкових полів немає — використовуй «Not specified».
 *
 * Що перевірити:
 * Студент із усіма полями та студент без необов'язкових полів.
 */

interface Student {
  id: number;
  name: string;
  email: string;
  phone?: string;
  group?: string;
}

function getStudentInfo(student: Student): string {
  return `Name: ${student.name}, Email: ${student.email}, Phone: ${student.phone ?? "Not specified"}, Group: ${student.group ?? "Not specified"}`;
}

const student1: Student = {
  id: 1,
  name: "John Doe",
  email: "john.doe@example.com",
  phone: "123-456-7890",
  group: "A1",
};

const student2: Student = {
  id: 2,
  name: "Jane Smith",
  email: "jane.smith@example.com",
};

getStudentInfo(student1); // Name: John Doe, Email: john.doe@example.com, Phone: 123-456-7890, Group: A1
getStudentInfo(student2); // Name: Jane Smith, Email: jane.smith@example.com, Phone: Not specified, Group: Not specified

// #endregion

// #region 23. Readonly
/*
 * Створи interface Car із readonly vin: string, readonly manufacturer: string, model: string, mileage: number.
 * Створи автомобіль, зміни пробіг і модель, потім спробуй змінити vin та manufacturer.
 * Поясни, чому TypeScript забороняє останні операції.
 *
 * Що перевірити:
 * Використай @ts-expect-error для навмисно неправильних присвоєнь.
 */

interface Car {
  readonly vin: string;
  readonly manufacturer: string;
  model: string;
  mileage: number;
}

const myCar: Car = {
  vin: "1HGCM82633A123456",
  manufacturer: "Honda",
  model: "Accord",
  mileage: 50000,
};

myCar.model = "Civic"; // Allowed
myCar.mileage = 55000; // Allowed

// @ts-expect-error
myCar.vin = "2HGCM82633A654321"; // Error: Cannot assign to 'vin' because it is a read-only property.
// @ts-expect-error
myCar.manufacturer = "Toyota"; // Error: Cannot assign to 'manufacturer' because it is a read-only property.

// #endregion

// #region 24. Вкладені інтерфейси
/*
 * Створи interface Coordinates із latitude: number, longitude: number.
 * Створи interface Store із id: string, name: string, address: string, coordinates: Coordinates.
 * Створи два магазини та функцію getStoreCoordinates(store: Store): Coordinates.
 *
 * Що перевірити:
 * Отримай координати обох магазинів і виведи результат.
 */

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface Store {
  id: string;
  name: string;
  address: string;
  coordinates: Coordinates;
}

function getStoreCoordinates(coordinates: Store): Coordinates {
  return coordinates.coordinates;
}

const storage1: Store = {
  id: "store1",
  name: "Store One",
  address: "123 Main St",
  coordinates: { latitude: 40.7128, longitude: -74.006 },
};

const storage2: Store = {
  id: "store2",
  name: "Store Two",
  address: "456 Elm St",
  coordinates: { latitude: 34.0522, longitude: -118.2437 },
};

console.log("Store 1 Coordinates:", getStoreCoordinates(storage1)); // { latitude: 40.7128, longitude: -74.0060 }
console.log("Store 2 Coordinates:", getStoreCoordinates(storage2)); // { latitude: 34.0522, longitude: -118.2437 }

// #endregion

// #region 25. Масиви та reduce()
/*
 * Створи interface InvoiceItem із name: string, quantity: number, unitPrice: number і interface Invoice із id: string, items: InvoiceItem[].
 * Напиши calculateInvoiceTotal(invoice: Invoice): number, яка обчислює загальну вартість.
 *
 * Що перевірити:
 * Товари: 2 × 100 та 3 × 50 → 350. Порожній масив → 0.
 */

interface InvoiceItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

interface Invoice {
  id: string;
  items: InvoiceItem[];
}

function calculateInvoiceTotal(invoice: Invoice): number {
  return invoice.items.reduce((total, item) => {
    return total + item.quantity * item.unitPrice;
  }, 0);
}

const invoice1: Invoice = {
  id: "inv1",
  items: [
    { name: "Item A", quantity: 2, unitPrice: 100 },
    { name: "Item B", quantity: 3, unitPrice: 50 },
  ],
};
const invoice2: Invoice = {
  id: "inv2",
  items: [],
};

console.log("Invoice 1 Total:", calculateInvoiceTotal(invoice1)); // 350
console.log("Invoice 2 Total:", calculateInvoiceTotal(invoice2)); // 0

// #endregion
