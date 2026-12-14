import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 3 — Discriminated Union та never

// #region 31. Exhaustive Switch
/*
 * Створи type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled'.
 * Напиши getTaskStatusLabel(status: TaskStatus): string через switch.
 * Додай функцію assertNever(value: never): never та використовуй її в default для перевірки повноти обробки.
 *
 * Що перевірити:
 * Перевір усі статуси. Тимчасово додай 'paused' до TaskStatus і подивися, яку помилку TypeScript покаже до додавання обробки цього статусу.
 */

type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";

function getTaskStatusLabel(status: TaskStatus): string {
  switch (status) {
    case "todo": {
      return `LABEL_${status}`;
    }
    case "in_progress": {
      return `LABEL_${status}`;
    }
    case "done": {
      return `LABEL_${status}`;
    }
    case "cancelled": {
      return `LABEL_${status}`;
    }
    default: {
      return assertNever(status);
    }
  }
}

function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}

console.log("getTaskStatusLabel todo", getTaskStatusLabel("todo"));
console.log(
  "getTaskStatusLabel in_progress",
  getTaskStatusLabel("in_progress"),
);
console.log("getTaskStatusLabel done", getTaskStatusLabel("done"));
console.log("getTaskStatusLabel cancelled", getTaskStatusLabel("cancelled"));
assert.throws(
  // @ts-expect-error - Error: Argument of type '"paused"' is not assignable to parameter of type 'TaskStatus'.
  () => getTaskStatusLabel("paused"),
  /Unexpected value: paused/,
);

// #endregion

// #region 32. Service Result<T>
/*
 * Створи type ServiceSuccess<T> із success: true, data: T та type ServiceFailure із success: false, error: string, code: number.
 * Об'єднай у ServiceResult<T>.
 * Напиши getServiceData<T>(result: ServiceResult<T>): T, яка повертає дані або кидає Error.
 *
 * Що перевірити:
 * Успішний Product, успішний Product[] і помилка. Застосуй assert.deepEqual та assert.throws.
 */

type ServiceSuccess<T> = {
  success: true;
  data: T;
};

type ServiceFailure = {
  success: false;
  error: string;
  code: number;
};

type ServiceResult<T> = ServiceSuccess<T> | ServiceFailure;

function getServiceData<T>(result: ServiceResult<T>): T {
  if (result.success === false) {
    throw new Error(result.error);
  }

  return result.data;
}

type Product = {
  id: string;
  name: string;
};

const product1: Product = {
  id: "1",
  name: "Product_1",
};

const product2: Product = {
  id: "2",
  name: "Product_2",
};

const successRes1: ServiceResult<Product> = {
  success: true,
  data: product1,
};

const successRes2: ServiceResult<Product[]> = {
  success: true,
  data: [product1, product2],
};

const failedRes: ServiceResult<Product> = {
  success: false,
  code: 409,
  error: "some_error",
};

const serviceData1 = getServiceData(successRes1);
const serviceData2 = getServiceData(successRes2);

assert.deepEqual(serviceData1, product1);
assert.deepEqual(serviceData2, [product1, product2]);
assert.throws(() => getServiceData(failedRes), { message: "some_error" });

// #endregion

// #region 33. Audit Information
/*
 * Створи type AuditInfo з createdAt: Date, createdBy: string.
 * Створи Article з type: 'article', title, body та Video з type: 'video', title, durationSeconds.
 * Створи Content = (Article | Video) & AuditInfo.
 * Реалізуй describeContent(content: Content): string.
 *
 * Що перевірити:
 * Створи статтю та відео, перевір специфічні поля, а також доступність createdAt для обох.
 */

type AuditInfo = {
  createdAt: Date;
  createdBy: string;
};

type Article = {
  type: "article";
  title: string;
  body: string;
};

type Video = {
  type: "video";
  title: string;
  durationSeconds: number;
};

type Content = (Article | Video) & AuditInfo;

function describeContent(content: Content): string {
  if (content.type === "article") {
    return `
      title: ${content.title}, 
      body: ${content.body}, 
      createdAt: ${content.createdAt} 
      createdBy: ${content.createdBy}
    `;
  }

  return `
    title: ${content.title},
    durationSeconds: ${content.durationSeconds},
    createdAt: ${content.createdAt} 
    createdBy: ${content.createdBy}
  `;
}

const article: Content = {
  type: "article",
  title: "Article",
  body: "Some body",
  createdAt: new Date(),
  createdBy: "user_id",
};

const video: Content = {
  type: "video",
  title: "Video",
  durationSeconds: 120,
  createdAt: new Date(),
  createdBy: "user_id",
};

console.log("describeContent article", describeContent(article));
console.log("describeContent video", describeContent(video));

// #endregion

// #region 34. Order History Events
/*
 * Створи OrderCreated з type: 'created', orderId, createdAt;
 * OrderShipped з type: 'shipped', orderId, trackingNumber;
 * OrderCancelled з type: 'cancelled', orderId, reason.
 * Створи OrderEvent як Union.
 * Напиши getOrderEventDescription(event: OrderEvent): string.
 *
 * Що перевірити:
 * Перевір усі три події та продемонструй, що trackingNumber доступний лише для shipped.
 */

type OrderCreated = {
  type: "created";
  orderId: string;
  createdAt: Date;
};

type OrderShipped = {
  type: "shipped";
  orderId: string;
  trackingNumber: number;
};

type OrderCancelled = {
  type: "cancelled";
  orderId: string;
  reason: string;
};

type OrderEvent = OrderCreated | OrderShipped | OrderCancelled;

function getOrderEventDescription(event: OrderEvent): string {
  switch (event.type) {
    case "created": {
      // @ts-expect-error - Error: Property 'trackingNumber' does not exist on type 'OrderCreated'.
      const trackingNumber = event.trackingNumber;

      return `orderId: ${event.orderId}, createdAt: ${event.createdAt}`;
    }
    case "shipped": {
      return `orderId: ${event.orderId}, createdAt: ${event.trackingNumber}`;
    }
    default: {
      return `orderId: ${event.orderId}, createdAt: ${event.reason}`;
    }
  }
}

const orderCreated: OrderEvent = {
  type: "created",
  orderId: "1",
  createdAt: new Date(),
};

const orderShipped: OrderEvent = {
  type: "shipped",
  orderId: "2",
  trackingNumber: 555,
};

const orderCancelled: OrderEvent = {
  type: "cancelled",
  orderId: "3",
  reason: "Some reason",
};

console.log(
  "getOrderEventDescription orderCreated",
  getOrderEventDescription(orderCreated),
);
console.log(
  "getOrderEventDescription orderShipped",
  getOrderEventDescription(orderShipped),
);
console.log(
  "getOrderEventDescription orderCancelled",
  getOrderEventDescription(orderCancelled),
);

// #endregion

// #region 35. Async User Lookup
/*
 * Створи type UserEntity з readonly id, name, email.
 * Створи UserLookupResult як Discriminated Union: успіх із user: UserEntity та помилка з message: string.
 * Реалізуй async findUser(id: string): Promise<UserLookupResult>, яка шукає користувача в масиві.
 * Напиши async getUserName(id: string): Promise<string>, яка обробляє обидва варіанти.
 *
 * Що перевірити:
 * Існуючий і неіснуючий ID. У тестах використовуй await та assert.
 */

type UserEntity = {
  readonly id: string;
  name: string;
  email: string;
};

type UserLookupSuccess = {
  success: true;
  user: UserEntity;
};

type UserLookupError = {
  success: false;
  message: string;
};

type UserLookupResult = UserLookupSuccess | UserLookupError;

async function findUser(id: string): Promise<UserLookupResult> {
  const users: UserEntity[] = [
    { id: "1", name: "User_1", email: "test1@test.com" },
    { id: "2", name: "User_2", email: "test2@test.com" },
    { id: "3", name: "User_3", email: "test3@test.com" },
  ];

  const user = users.find((user) => user.id === id);

  if (!user) {
    return {
      success: false,
      message: "user was not found",
    };
  }

  return {
    success: true,
    user,
  };
}

async function getUserName(id: string): Promise<string> {
  const result = await findUser(id);

  if (!result.success) {
    throw new Error(result.message);
  }

  return result.user.name;
}

async function runTests() {
  const user1 = await findUser("1");
  assert.deepEqual(user1, {
    success: true,
    user: { id: "1", name: "User_1", email: "test1@test.com" },
  });

  const missingUser = await findUser("4");
  assert.deepEqual(missingUser, {
    success: false,
    message: "user was not found",
  });

  const userName1 = await getUserName("1");
  assert.deepEqual(userName1, "User_1");

  await assert.rejects(() => getUserName("4"), {
    message: "user was not found",
  });
}

runTests();

// #endregion
