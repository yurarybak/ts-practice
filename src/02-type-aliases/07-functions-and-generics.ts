import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 3 — Функції та Generics

// #region 31. Callback Type Alias
/*
 * Створи type Product з id: string, name: string, price: number.
 * Створи type ProductPredicate = (product: Product) => boolean.
 * Реалізуй filterProducts(products: Product[], predicate: ProductPredicate): Product[].
 * Створи два фільтри: ціна >= 500 та назва починається з 'S'.
 *
 * Що перевірити:
 * Масив із п'яти продуктів, серед яких один має ціну рівно 500.
 */

type Product = {
  id: string;
  name: string;
  price: number;
};

type ProductPredicate = (product: Product) => boolean;

function filterProducts(
  products: Product[],
  predicate: ProductPredicate,
): Product[] {
  return products.filter(predicate);
}

function filterPrice(product: Product): boolean {
  return product.price >= 500;
}

function filterName(product: Product): boolean {
  return product.name.startsWith("S");
}

const products: Product[] = [
  { id: "1", name: "Product_1", price: 200 },
  { id: "2", name: "S_Product_2", price: 500 },
  { id: "3", name: "Product_3", price: 700 },
  { id: "4", name: "Product_4", price: 100 },
  { id: "5", name: "Product_5", price: 550 },
];

console.log("Filter price", filterProducts(products, filterPrice));
console.log("Filter name", filterProducts(products, filterName));

// #endregion

// #region 32. Generic Container<T>
/*
 * Створи type Container<T> із value: T, createdAt: Date.
 * Реалізуй createContainer<T>(value: T): Container<T>.
 * Використай для number, string та Product.
 *
 * Що перевірити:
 * Перевір, що TypeScript сам визначає T без явного вказування параметра.
 */

type Container<T> = {
  value: T;
  createdAt: Date;
};

function createContainer<T>(value: T): Container<T> {
  return {
    value,
    createdAt: new Date(),
  };
}

createContainer(1);
createContainer("str");

const product: Product = { id: "1", name: "Product_1", price: 200 };
createContainer(product);

// #endregion

// #region 33. Discriminated Union Result<T>
/*
 * Створи type Success<T> з success: true і data: T та type Failure з success: false, error: string.
 * Створи type Result<T> = Success<T> | Failure.
 * Напиши getResultData<T>(result: Result<T>): T — повертає data або кидає Error.
 *
 * Що перевірити:
 * Успішний результат із Product, успішний із Product[] та помилковий. Для помилки використай try/catch.
 */

type Success<T> = {
  success: true;
  data: T;
};

type Failure = {
  success: false;
  error: string;
};

type Result<T> = Success<T> | Failure;

function getResultData<T>(result: Result<T>): T {
  if (result.success === false) {
    throw new Error(result.error);
  }

  return result.data;
}

const productResult: Result<Product> = {
  success: true,
  data: {
    id: "1",
    name: "Product_1",
    price: 200,
  },
};

const productsResult: Result<Product[]> = {
  success: true,
  data: [
    { id: "1", name: "Product_1", price: 200 },
    { id: "2", name: "S_Product_2", price: 500 },
  ],
};

const productsFailedResult: Result<Product[]> = {
  success: false,
  error: "Error",
};

console.log("productResult", getResultData(productResult));
console.log("productsResult", getResultData(productsResult));
try {
  getResultData(productsFailedResult);
} catch (err) {
  console.log("Err", err);
}

// #endregion

// #region 34. Generic ApiResponse<T>
/*
 * Створи type ApiResponse<T> із success: boolean, data: T, timestamp: string, message?: string.
 * Створи type Customer з id, name, email. Реалізуй logApiResponse<T>(response: ApiResponse<T>): void.
 *
 * Що перевірити:
 * Передай ApiResponse<Customer>, ApiResponse<Customer[]> та ApiResponse<number>.
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
  timestamp: string;
  message?: string;
};

type Customer = {
  id: string;
  name: string;
  email: string;
};

function logApiResponse<T>(response: ApiResponse<T>): void {
  console.log(response);
}

const customer: Customer = {
  id: "1",
  name: "John",
  email: "test@test.com",
};

const customerApiResponse: ApiResponse<Customer> = {
  success: true,
  data: customer,
  timestamp: new Date().toISOString(),
  message: "Message",
};

console.log("customerApiResponse", logApiResponse(customerApiResponse));

const customers: Customer[] = [
  {
    id: "1",
    name: "John",
    email: "test@test.com",
  },
  {
    id: "2",
    name: "Lane",
    email: "test2@test.com",
  },
];

const customersApiResponse: ApiResponse<Customer[]> = {
  success: true,
  data: customers,
  timestamp: new Date().toISOString(),
  message: "Message",
};

console.log("customersApiResponse", logApiResponse(customersApiResponse));

const numberApiResponse: ApiResponse<number> = {
  success: true,
  data: 555,
  timestamp: new Date().toISOString(),
  message: "Message",
};

console.log("numberApiResponse", logApiResponse(numberApiResponse));

// #endregion

// #region 35. Pagination
/*
 * Створи type PaginationMeta з page, limit, total, totalPages та type PaginatedResult<T> з data: T[] і meta: PaginationMeta.
 * Реалізуй paginate<T>(items: T[], page: number, limit: number): PaginatedResult<T>.
 *
 * Що перевірити:
 * Перевір Customer[] та Product[], page=2, limit=2, порожній масив, 0, 1.5, NaN та Infinity. totalPages для порожнього масиву = 0.
 */

type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type PaginationResult<T> = {
  data: T[];
  meta: PaginationMeta;
};

function paginate<T>(
  items: T[],
  page: number,
  limit: number,
): PaginationResult<T> {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a positive integer starting from 1");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Limit must be a positive integer starting from 1");
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const end = start + limit;
  const data = items.slice(start, end);
  const totalPages = Math.ceil(total / limit);

  const meta = {
    page,
    limit,
    total,
    totalPages,
  };
  return {
    data,
    meta,
  };
}

paginate(customers, 2, 2);
paginate(products, 2, 2);

// #endregion
