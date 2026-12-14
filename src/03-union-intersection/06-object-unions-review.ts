import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 2 — Union об'єктів

// #region 26. Delivery Methods
/*
 * Створи CourierDelivery з method: 'courier', address: string, cost: number;
 * PickupDelivery з method: 'pickup', storeId: string;
 * PostalDelivery з method: 'postal', trackingNumber: string, cost: number.
 * Створи Delivery як Union цих типів.
 * Реалізуй describeDelivery(delivery: Delivery): string.
 *
 * Що перевірити:
 * Перевір усі три способи доставки через switch(delivery.method).
 */

type CourierDelivery = {
  method: "courier";
  address: string;
  cost: number;
};

type PickupDelivery = {
  method: "pickup";
  storeId: string;
};

type PostalDelivery = {
  method: "postal";
  trackingNumber: string;
  cost: number;
};

type Delivery = CourierDelivery | PickupDelivery | PostalDelivery;

function describeDelivery(delivery: Delivery) {
  switch (delivery.method) {
    case "courier": {
      return `address: ${delivery.address}, cost: ${delivery.cost}`;
    }
    case "pickup": {
      return `storeId: ${delivery.storeId}`;
    }
    default: {
      return `trackingNumber: ${delivery.trackingNumber}, cost: ${delivery.cost}`;
    }
  }
}

const delivery1: Delivery = {
  method: "courier",
  address: "Super address",
  cost: 15,
};

const delivery2: Delivery = {
  method: "pickup",
  storeId: "Store_1",
};

const delivery3: Delivery = {
  method: "postal",
  trackingNumber: "Number_1",
  cost: 15,
};

console.log("describeDelivery delivery1", describeDelivery(delivery1));
console.log("describeDelivery delivery2", describeDelivery(delivery2));
console.log("describeDelivery delivery3", describeDelivery(delivery3));

// #endregion

// #region 27. User Roles та Permissions
/*
 * Створи Admin з role: 'admin', permissions: string[];
 * Manager з role: 'manager', department: string;
 * Customer з role: 'customer', bonusPoints: number.
 * Кожен має id: string.
 * Створи User як Union.
 * Напиши getUserDetails(user: User): string, яка коректно обробляє три ролі.
 *
 * Що перевірити:
 * Перевір кожну роль та спробу звернутися до специфічного поля без звуження типу.
 */

type Admin = {
  id: string;
  role: "admin";
  permissions: string[];
};

type Manager = {
  id: string;
  role: "manager";
  department: string;
};

type Customer = {
  id: string;
  role: "customer";
  bonusPoints: number;
};

type User = Admin | Manager | Customer;

function getUserDetails(user: User): string {
  switch (user.role) {
    case "admin": {
      return `id: ${user.id}, permissions: ${user.permissions}`;
    }
    case "manager": {
      return `id: ${user.id}, permissions: ${user.department}`;
    }
    default: {
      return `id: ${user.id}, permissions: ${user.bonusPoints}`;
    }
  }
}

const user1: User = {
  id: "1",
  role: "admin",
  permissions: ["read", "write"],
};

const user2: User = {
  id: "2",
  role: "manager",
  department: "Test department",
};

const user3: User = {
  id: "3",
  role: "customer",
  bonusPoints: 15,
};

console.log("describeDelivery user1", getUserDetails(user1));
console.log("describeDelivery user2", getUserDetails(user2));
console.log("describeDelivery user3", getUserDetails(user3));

// #endregion

// #region 28. Webhook Events
/*
 * Створи UserCreatedEvent з event: 'user.created', userId: string, email: string;
 * UserDeletedEvent з event: 'user.deleted', userId: string;
 * OrderPaidEvent з event: 'order.paid', orderId: string, amount: number.
 * Об'єднай у WebhookEvent.
 * Напиши processWebhook(event: WebhookEvent): string, яка повертає опис події.
 *
 * Що перевірити:
 * Перевір усі три події, а також помилку типізації для невідомого event.
 */

type UserCreatedEvent = {
  event: "user.created";
  userId: string;
  email: string;
};

type UserDeletedEvent = {
  event: "user.deleted";
  userId: string;
};

type OrderPaidEvent = {
  event: "order.paid";
  orderId: string;
  amount: number;
};

type WebhookEvent = UserCreatedEvent | UserDeletedEvent | OrderPaidEvent;

function processWebhook(webhookEvent: WebhookEvent): string {
  switch (webhookEvent.event) {
    case "user.created": {
      return `userId: ${webhookEvent.userId}, email: ${webhookEvent.email}`;
    }
    case "user.deleted": {
      return `userId: ${webhookEvent.userId}`;
    }
    default: {
      return `orderId: ${webhookEvent.orderId}, amount: ${webhookEvent.amount}`;
    }
  }
}

const event1: WebhookEvent = {
  event: "user.created",
  userId: "1",
  email: "test@test.com",
};

const event2: WebhookEvent = {
  event: "user.deleted",
  userId: "2",
};

const event3: WebhookEvent = {
  event: "order.paid",
  orderId: "3",
  amount: 15,
};

const fakeEvent: WebhookEvent = {
  // @ts-expect-error - Error: Type '"order.cancelled"' is not assignable to type '"user.created" | "user.deleted" | "order.paid"'.
  // The expected type comes from property 'event' which is declared here on type 'WebhookEvent'
  event: "order.cancelled",
  orderId: "3",
  amount: 15,
};

console.log("processWebhook event1", processWebhook(event1));
console.log("processWebhook event2", processWebhook(event2));
console.log("processWebhook event3", processWebhook(event3));

// #endregion

// #region 29. Payment Result
/*
 * Створи PaymentSuccess із status: 'success', transactionId: string, amount: number;
 * PaymentFailure із status: 'failed', errorCode: number, message: string;
 * PaymentPending із status: 'pending', paymentId: string.
 * Створи PaymentResult як Union.
 * Реалізуй getPaymentMessage(result: PaymentResult): string.
 *
 * Що перевірити:
 * Усі три статуси. Використовуй switch без as та any.
 */

type PaymentSuccess = {
  status: "success";
  transactionId: string;
  amount: number;
};

type PaymentFailure = {
  status: "failed";
  errorCode: number;
  message: string;
};

type PaymentPending = {
  status: "pending";
  paymentId: string;
};

type PaymentResult = PaymentSuccess | PaymentFailure | PaymentPending;

function getPaymentMessage(result: PaymentResult): string {
  switch (result.status) {
    case "success": {
      return `transactionId: ${result.transactionId}, amount: ${result.amount}`;
    }
    case "failed": {
      return `errorCode: ${result.message}, message: ${result.message}`;
    }
    default: {
      return `paymentId: ${result.paymentId}`;
    }
  }
}

const payment1: PaymentResult = {
  status: "success",
  transactionId: "transaction_1",
  amount: 15,
};

const payment2: PaymentResult = {
  status: "failed",
  errorCode: 404,
  message: "Not found",
};

const payment3: PaymentResult = {
  status: "pending",
  paymentId: "1",
};

console.log("getPaymentMessage payment1", getPaymentMessage(payment1));
console.log("getPaymentMessage payment2", getPaymentMessage(payment2));
console.log("getPaymentMessage payment3", getPaymentMessage(payment3));

// #endregion

// #region 30. Intersection Conflict
/*
 * Створи type A = { value: string }, type B = { value: number }, type C = A & B.
 * Перевір, який тип має C['value'].
 * Потім створи type D = { id: string; enabled: boolean }
 * і type E = { id: string; name: string }, type F = D & E та коректний об'єкт F.
 *
 * Що перевірити:
 * Продемонструй конфлікт never та успішне об'єднання сумісних структур. Поясни різницю коментарями.
 */

type A = { value: string };
type B = { value: number };
type C = A & B;

type ConflictedValue = C["value"]; // never

// @ts-expect-error - Error: Type 'number' is not assignable to type 'never'.
const res: C = { value: 1 };

type D = { id: string; enabled: boolean };
type E = { id: string; name: string };
type F = D & E;

// Correct object
const res2: F = {
  id: "1",
  enabled: true,
  name: "test",
};

// #endregion
