import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 1 — Основи

// #region 21. Employee Profile
/*
 * Створи type EmployeeId = string і type Employee з id: EmployeeId, name: string, department: string, salary: number, isActive: boolean.
 * Створи масив із чотирьох співробітників. Напиши getActiveEmployees(employees: Employee[]): Employee[].
 *
 * Що перевірити:
 * Двоє активних, двоє неактивних. Перевір, що повернулися лише активні.
 */

type EmployeeId = string;
type Employee = {
  id: EmployeeId;
  name: string;
  department: string;
  salary: number;
  isActive: boolean;
};

const employees: Employee[] = [
  {
    id: "1",
    name: "Employee_1",
    department: "Department_1",
    salary: 12,
    isActive: true,
  },
  {
    id: "2",
    name: "Employee_2",
    department: "Department_2",
    salary: 112,
    isActive: false,
  },
  {
    id: "3",
    name: "Employee_3",
    department: "Department_3",
    salary: 122,
    isActive: true,
  },
  {
    id: "4",
    name: "Employee_4",
    department: "Department_4",
    salary: 55,
    isActive: false,
  },
];

function getActiveEmployees(employees: Employee[]): Employee[] {
  return employees.filter((employee) => employee.isActive);
}

const activeEmployee = getActiveEmployees(employees);

// #endregion

// #region 22. Optional та Readonly
/*
 * Створи type Laptop з readonly serialNumber: string, brand: string, model: string, price: number, warrantyYears?: number.
 * Напиши getWarrantyInfo(laptop: Laptop): string, яка повертає кількість років гарантії або 'No warranty information'.
 * Перевір переприсвоєння serialNumber.
 *
 * Що перевірити:
 * Два ноутбуки: з warrantyYears і без. Зміни price. Перевір readonly через @ts-expect-error.
 */

type Laptop = {
  readonly serialNumber: string;
  brand: string;
  model: string;
  price: number;
  warrantyYears?: number;
};

function getWarrantyInfo(laptop: Laptop): string {
  return String(laptop.warrantyYears ?? "No warranty information");
}

const laptop1: Laptop = {
  serialNumber: "s_1",
  brand: "Brand name",
  model: "Model",
  price: 1000,
  warrantyYears: 3,
};

const laptop2: Laptop = {
  serialNumber: "s_2",
  brand: "Brand name",
  model: "Model",
  price: 1000,
};

laptop1.price = 500;
// @ts-expect-error - Error: Cannot assign to 'serialNumber' because it is a read-only property.
laptop1.serialNumber = "s_3";

console.log("laptop1", getWarrantyInfo(laptop1));
console.log("laptop2", getWarrantyInfo(laptop2));

// #endregion

// #region 23. Вкладені Type Aliases
/*
 * Створи type ContactInfo з email: string, phone?: string.
 * Створи type Company із id: string, name: string, contact: ContactInfo.
 * Напиши getCompanyEmail(company: Company): string і hasPhone(company: Company): boolean.
 *
 * Що перевірити:
 * Створи дві компанії, одну з телефоном, іншу без. Перевір результати обох функцій.
 */

type ContactInfo = {
  email: string;
  phone?: string;
};

type Company = {
  id: string;
  name: string;
  contact: ContactInfo;
};

function getCompanyEmail(company: Company): string {
  return company.contact.email;
}

function hasPhone(company: Company): boolean {
  return !!company.contact.phone;
}

const company1: Company = {
  id: "1",
  name: "Company name",
  contact: {
    email: "test@test.com",
    phone: "+389456132",
  },
};

const company2: Company = {
  id: "2",
  name: "Company name 2",
  contact: {
    email: "test2@test.com",
    phone: "+3465456654",
  },
};

console.log("Company email 1", getCompanyEmail(company1));
console.log("Company email 2", getCompanyEmail(company2));
console.log("Company phone 1", getCompanyEmail(company1));
console.log("Company phone 2", getCompanyEmail(company2));

// #endregion

// #region 24. Invoice Calculator
/*
 * Створи type InvoiceItem з productId: string, quantity: number, price: number.
 * Створи type Invoice з readonly id: string та items: InvoiceItem[].
 * Напиши calculateInvoice(invoice: Invoice): number через reduce().
 *
 * Що перевірити:
 * 2 × 120 + 3 × 40 = 360. Порожній масив повертає 0.
 */

type InvoiceItem = {
  productId: string;
  quantity: number;
  price: number;
};

type Invoice = {
  readonly id: string;
  items: InvoiceItem[];
};

function calculateInvoice(invoice: Invoice): number {
  return invoice.items.reduce((accum, item) => {
    return accum + item.price * item.quantity;
  }, 0);
}

const invoice = {
  id: "1",
  items: [
    {
      productId: "1",
      quantity: 2,
      price: 120,
    },
    {
      productId: "1",
      quantity: 3,
      price: 40,
    },
  ],
};

console.log("calculateInvoice", calculateInvoice(invoice));

// #endregion

// #region 25. Readonly Tuple
/*
 * Створи type Point = readonly [number, number].
 * Реалізуй getX(point: Point): number, getY(point: Point): number і formatPoint(point: Point): string.
 * Спробуй змінити point[0] та додати елемент через push().
 *
 * Що перевірити:
 * Обидві мутації забороняються TypeScript. Перевір результати для двох точок.
 */

type Point = readonly [number, number];

function getX(point: Point): number {
  return point[0];
}

function getY(point: Point): number {
  return point[1];
}

function formatPoint(point: Point): string {
  return `X: ${point[0]}, Y: ${point[1]}`;
}

const point: Point = [22, 44];

// @ts-expect-error - Error: Cannot assign to '0' because it is a read-only property.
point[0] = 11;

// @ts-expect-error - Error: Property 'push' does not exist on type 'Point'.
point.push(55);

console.log("getX", getX(point));
console.log("getY", getY(point));
console.log("formatPoint", formatPoint(point));

// #endregion
