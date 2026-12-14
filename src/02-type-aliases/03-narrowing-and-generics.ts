import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 3 — Type Narrowing та Generics

// #region 11. Type Alias vs Interface
/*
 * Опиши User через interface, а Product через type.
 * Створи type UserProductPair з user: User, product: Product.
 * Створи один такий об'єкт. Потім спробуй двічі оголосити type AppConfig з однаковою назвою.
 *
 * Що перевірити:
 * Перевір Duplicate identifier і поясни різницю з declaration merging інтерфейсів.
 */

interface User {
  id: number;
  name: string;
  email: string;
}

type Product = {
  id: number;
  name: string;
};

type UserProductPair = {
  user: User;
  product: Product;
};

const userProduct = {
  user: {
    id: 1,
    name: "John",
    email: "test@test.com",
  },
  product: {
    id: 1,
    name: "product",
  },
};

// @ts-expect-error - Error: Duplicate identifier 'AppConfig'.
type AppConfig = {
  host: string;
};

// @ts-expect-error - Error: Duplicate identifier 'AppConfig'.
type AppConfig = {
  port: 8000;
};

// #endregion

// #region 12. Union і Type Narrowing
/*
 * Створи type ApiValue = string | number | boolean.
 * Напиши describeValue(value: ApiValue): string.
 * Для string повертай довжину, для number — число з двома десятковими знаками, для boolean — 'Enabled' або 'Disabled'.
 *
 * Що перевірити:
 * Рядок 'Hello', число 12.345, true і false.
 */

type ApiValue = string | number | boolean;

function describeValue(value: ApiValue): string {
  if (typeof value === "string") {
    return `Length ${value.length}`;
  }
  if (typeof value === "number") {
    return `Number ${value.toFixed(2)}`;
  }
  return value ? "Enabled" : "Disabled";
}

console.log("String", describeValue("Hello"));
console.log("Number", describeValue(12.345));
console.log("Boolean true", describeValue(true));
console.log("Boolean false", describeValue(false));

// #endregion

// #region 13. Intersection для Backend
/*
 * Створи type BaseEntity з readonly id: string, createdAt: Date.
 * Створи type UserData з email: string, name: string.
 * Створи type UserEntity = BaseEntity & UserData.
 * Напиши createUserEntity(id: string, email: string, name: string): UserEntity.
 *
 * Що перевірити:
 * Створення сутності, перевірка createdAt та readonly id.
 */

type BaseEntity = {
  readonly id: string;
  createdAt: Date;
};

type UserData = {
  email: string;
  name: string;
};

type UserEntity = BaseEntity & UserData;

function createUserEntity(id: string, email: string, name: string): UserEntity {
  return {
    id,
    email,
    name,
    createdAt: new Date(),
  };
}

const user = createUserEntity("1", "test@test.com", "John");
// @ts-expect-error - Error: Cannot assign to 'id' because it is a read-only property.
user.id = "2";

// #endregion

// #region 14. Readonly Tuple
/*
 * Створи type GeoPoint = readonly [number, number].
 * Створи дві координати та напиши getLatitude(point: GeoPoint): number.
 * Спробуй змінити point[0] і викликати point.push(10).
 *
 * Що перевірити:
 * Обидві операції зміни повинні спричиняти помилки TS.
 */

type GeoPoint = readonly [number, number];

const point: GeoPoint = [22, 44];

function getLatitude(point: GeoPoint): number {
  return point[0];
}

// @ts-expect-error - Error: Cannot assign to '0' because it is a read-only property.
point[0] = 10;

// @ts-expect-error - Error: Property 'push' does not exist on type 'GeoPoint'.
point.push(10);

console.log("Latitude", getLatitude(point));

// #endregion

// #region 15. Generic Type Alias
/*
 * Створи type ApiResponse<T> із success: boolean, data: T, message?: string.
 * Створи type Customer з id, name, email та type Product з id, name, price.
 * Оголоси ApiResponse<Customer>, ApiResponse<Product> і ApiResponse<Customer[]>.
 *
 * Що перевірити:
 * Створи всі три відповіді та виведи їхні data.
 */

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

type Customer = {
  id: string;
  name: string;
  email: string;
};

type Product1 = {
  id: string;
  name: string;
  price: number;
};

const customerRes: ApiResponse<Customer> = {
  success: true,
  data: {
    id: "1",
    name: "John",
    email: "test@test.com",
  },
  message: "Test",
};

const productRes: ApiResponse<Product1> = {
  success: true,
  data: {
    id: "1",
    name: "John",
    price: 10,
  },
  message: "Test",
};

const customersRes: ApiResponse<Customer[]> = {
  success: true,
  data: [
    {
      id: "1",
      name: "John",
      email: "test@test.com",
    },
    {
      id: "2",
      name: "Jane",
      email: "test@test.com",
    },
  ],
  message: "Test",
};

console.log('Customer res', customerRes);
console.log('Product res', productRes);
console.log('Customers res', customersRes);

// #endregion
