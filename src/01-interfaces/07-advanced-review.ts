import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// #region 31. Index Signatures
/*
 * Створи interface ProductStock, де ключ — довільний productId (string), значення — кількість на складі (number).
 * Напиши getTotalStock(stock: ProductStock): number, яка підсумовує всі кількості,
 * і getProductStock(stock: ProductStock, id: string): number, яка повертає 0, якщо продукт відсутній.
 *
 * Що перевірити:
 * Чотири продукти, відсутній productId та порожній склад.
 */

interface ProductStock {
  [productId: string]: number;
}

const stock: ProductStock = {
  productA: 1,
  productB: 5,
};

function getTotalStock(stock: ProductStock): number {
  const values = Object.values(stock);

  return values.reduce((value, item) => {
    return value + item;
  }, 0);
}

function getProductStock(stock: ProductStock, productId: string): number {
  const isExists = stock.hasOwnProperty(productId);

  if (!isExists) {
    return 0;
  }

  return stock[productId];
}

const total = getTotalStock(stock);
const product = getProductStock(stock, "productA");
const missingProduct = getProductStock(stock, "productC");

console.log("total", total);
console.log("product", product);
console.log("missingProduct", missingProduct);

// #endregion

// #region 32. Class implements Interface
/*
 * Створи interface NotificationService з методами send(message: string): void та getProviderName(): string.
 * Реалізуй EmailNotificationService і SmsNotificationService.
 * Напиши notify(service: NotificationService, message: string): void, яка викликає send і виводить назву провайдера.
 *
 * Що перевірити:
 * Передай обидва класи в одну функцію. Перевір повідомлення в консолі.
 */

interface NotificationService {
  send(message: string): void;
  getProviderName(): string;
}

class EmailNotificationService implements NotificationService {
  send(message: string): void {
    console.log("Send message from EmailNotificationService", message);
  }

  getProviderName(): string {
    return "Email Notification Provider";
  }
}

class SmsNotificationService {
  send(message: string): void {
    console.log("Send message from SmsNotificationService", message);
  }

  getProviderName(): string {
    return "Sms Notification Provider";
  }
}

function notify(service: NotificationService, message: string): void {
  service.send(message);

  const provider = service.getProviderName();

  console.log("Provide name:", provider);
}

const emailNotificationService: NotificationService =
  new EmailNotificationService();
const smsNotificationService: NotificationService =
  new SmsNotificationService();

notify(emailNotificationService, "Message 1");
notify(smsNotificationService, "Message 2");

// #endregion

// #region 33. Structural Typing
/*
 * Створи interface PublicProduct з id: number і name: string.
 * Створи interface InternalProduct із тими ж полями, а також costPrice: number.
 * Створи InternalProduct і присвой його змінній типу PublicProduct.
 * Потім спробуй пряме присвоєння об'єктного літерала з costPrice до PublicProduct.
 *
 * Що перевірити:
 * Продемонструй різницю між присвоєнням через змінну і прямим об'єктним літералом. Поясни Excess Property Checking.
 */

interface PublicProduct {
  id: number;
  name: string;
}

interface InternalProduct {
  id: number;
  name: string;
  costPrice: number;
}

const internalProduct: InternalProduct = {
  id: 1,
  name: "Product",
  costPrice: 55,
};

const publicProduct: PublicProduct = internalProduct;
const publicProduct1: PublicProduct = {
  id: 2,
  name: "Product",
  // @ts-expect-error 'costPrice' is an internal field and cannot be passed directly to PublicProduct
  costPrice: 12,
};

// #endregion

// #region 34. Declaration Merging
/*
 * Двічі оголоси interface DatabaseConfig: перший раз із host: string і port: number, другий — з username: string і password: string.
 * Створи об'єкт, який відповідає об'єднаному інтерфейсу. Спробуй зробити те саме з двома оголошеннями type.
 *
 * Що перевірити:
 * Покажи, де працює Declaration Merging, а де виникає Duplicate identifier.
 */

interface DatabaseConfig {
  host: string;
  port: number;
}

interface DatabaseConfig {
  username: string;
  password: string;
}

const config: DatabaseConfig = {
  host: "localhost",
  port: 5437,
  username: "test",
  password: "pass",
};

console.log("config", config);

// @ts-expect-error Error: Duplicate identifier 'DatabaseConfigType'.
type DatabaseConfigType = {
  host: string;
  port: number;
};

// @ts-expect-error Error: Duplicate identifier 'DatabaseConfigType'.
type DatabaseConfigType = {
  username: string;
  password: string;
};

// #endregion

// #region 35. Generic ApiResponse<T>
/*
 * Створи interface ApiResponse<T> із data: T, success: boolean, timestamp: string.
 * Створи interface Customer та interface Order.
 * Оголоси customerResponse: ApiResponse<Customer>, orderResponse: ApiResponse<Order> і customersResponse: ApiResponse<Customer[]>.
 * Напиши logResponse<T>(response: ApiResponse<T>): void.
 *
 * Що перевірити:
 * Створи всі три відповіді та передай їх у logResponse().
 */

interface ApiResponse<T> {
  data: T;
  success: boolean;
  timestamp: string;
}

interface Customer {
  id: number;
  name: string;
  email: string;
}

interface Order {
  id: number;
  number: string;
}

const customerResponse: ApiResponse<Customer> = {
  data: {
    id: 1,
    name: "John Doe",
    email: "john@test.com",
  },
  success: true,
  timestamp: "2026-11-12T13:40:01.887Z",
};

const orderResponse: ApiResponse<Order> = {
  data: {
    id: 1,
    number: "qwerty",
  },
  success: true,
  timestamp: "2026-11-12T13:40:01.887Z",
};

const customersResponse: ApiResponse<Customer[]> = {
  data: [
    {
      id: 1,
      name: "John Doe",
      email: "john@test.com",
    },
    {
      id: 1,
      name: "jane Doe",
      email: "jane@test.com",
    },
  ],
  success: true,
  timestamp: "2026-11-12T13:40:01.887Z",
};

function logResponse<T>(response: ApiResponse<T>): void {
  console.log(response);
}

logResponse(customerResponse);
logResponse(orderResponse);
logResponse(customersResponse);

// #endregion
