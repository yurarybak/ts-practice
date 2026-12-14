import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Рівень 4 — Backend-практика

// #region 16. Notification Types
/*
 * Створи EmailNotification з type: 'email', email: string, message: string та SmsNotification з type: 'sms', phone: string, message: string.
 * Створи Notification як Union.
 * Реалізуй sendNotification(notification: Notification): Promise<boolean>, яка імітує відправлення.
 *
 * Що перевірити:
 * Перевір email і SMS. Для порожнього email/phone повертай false. Застосуй await.
 */

type EmailNotification = {
  type: "email";
  email: string;
  message: string;
};

type SmsNotification = {
  type: "sms";
  phone: string;
  message: string;
};

type Notification = EmailNotification | SmsNotification;

async function sendNotification(notification: Notification): Promise<boolean> {
  if (notification.type === "email" && !notification.email.trim()) {
    return false;
  }
  if (notification.type === "sms" && !notification.phone.trim()) {
    return false;
  }

  console.log("Send notification");

  return true;
}

const emailNotificationData: Notification = {
  type: "email",
  email: "test@test.com",
  message: "Some email message",
};

const smsNotificationData: Notification = {
  type: "sms",
  phone: "+37894652313",
  message: "Some email message",
};

await sendNotification(emailNotificationData);
await sendNotification(smsNotificationData);

// #endregion

// #region 17. Generic Repository + Intersection
/*
 * Створи type Identifiable з readonly id: string та type Repository<T extends Identifiable> з асинхронними findById, findAll, save.
 * Створи UserEntity і ProductEntity за допомогою Intersection з Identifiable. Реалізуй InMemoryRepository<T> через Map.
 *
 * Що перевірити:
 * Перевір два типи сутностей, відсутній id та оновлення за наявним id. Використай assert і await.
 */

type Identifiable = {
  readonly id: string;
};

type Repository<T extends Identifiable> = {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
};

type UserEntity = Identifiable & {
  name: string;
  email: string;
};

type ProductEntity = Identifiable & {
  name: string;
  price: number;
};

class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private storage: Map<string, T> = new Map();

  async findAll(): Promise<T[]> {
    return Array.from(this.storage.values());
  }

  async findById(id: string): Promise<T | null> {
    return this.storage.get(id) ?? null;
  }

  async save(entity: T): Promise<void> {
    this.storage.set(entity.id, entity);
  }
}

async function runTests() {
  const user1: UserEntity = {
    id: "u1",
    name: "Олена Коваль",
    email: "olena@example.com",
  };

  const user2: UserEntity = {
    id: "u2",
    name: "Іван",
    email: "ivan@example.com",
  };

  const product1: ProductEntity = {
    id: "p1",
    name: "Ноутбук",
    price: 100,
  };

  const product2: ProductEntity = {
    id: "p2",
    name: "Ноутбук Pro",
    price: 35000,
  };

  // 1. Перевірка UserEntity
  const userRepo = new InMemoryRepository<UserEntity>();

  await userRepo.save(user1);
  await userRepo.save(user2);

  const allUsers = await userRepo.findAll();
  assert.equal(allUsers.length, 2);

  // Перевірка відсутнього id
  const missingUser = await userRepo.findById("u999");
  assert.equal(missingUser, null);

  // Перевірка оновлення за наявним id
  await userRepo.save(user1);
  const updatedUser = await userRepo.findById(user1.id);
  assert.equal(updatedUser?.name, "Олена Коваль");
  assert.equal((await userRepo.findAll()).length, 2); // Кількість записів не збільшилась

  // 2. Перевірка ProductEntity
  const productRepo = new InMemoryRepository<ProductEntity>();

  await productRepo.save(product1);
  const foundProduct = await productRepo.findById(product1.id);
  assert.deepEqual(foundProduct, product1);

  // Перевірка відсутнього id
  assert.equal(await productRepo.findById("p999"), null);

  // Перевірка оновлення за наявним id
  await productRepo.save(product2);
  const updatedProduct = await productRepo.findById(product2.id);
  assert.equal(updatedProduct?.price, 35000);

  console.log("Усі перевірки успішно пройдені!");
}

runTests();

// #endregion

// #region 18. Backend Service Result
/*
 * Створи type ServiceSuccess<T> із status: 'success', data: T та type ServiceError із status: 'error', message: string.
 * Створи ServiceResult<T> як Union.
 * Напиши UserService з методом getUser(id): Promise<ServiceResult<UserEntity>>, використовуючи репозиторій із задачі 17.
 *
 * Що перевірити:
 * Якщо користувач знайдений — success, якщо ні — error. Перевір обидва варіанти.
 */

type ServiceSuccess<T> = {
  status: "success";
  data: T;
};

type ServiceError = {
  status: "error";
  message: string;
};

type ServiceResult<T> = ServiceSuccess<T> | ServiceError;

class UserService {
  constructor(private readonly repository: Repository<UserEntity>) {}

  async getUser(id: string): Promise<ServiceResult<UserEntity>> {
    const user = await this.repository.findById(id);

    if (!user) {
      return {
        status: "error",
        message: "USer was not found",
      };
    }

    return {
      status: "success",
      data: user,
    };
  }
}

async function runUserServiceTests() {
  const userRepo = new InMemoryRepository<UserEntity>();

  await userRepo.save({ id: "1", name: "Name1", email: "test@test.com" });

  const userService = new UserService(userRepo);

  await userService.getUser("1");
}

runUserServiceTests();

// #endregion

// #region 19. Order Payment Method
/*
 * Створи type CardMethod із method: 'card', cardLast4: string і type CashMethod із method: 'cash'.
 * Створи PaymentMethod як Union.
 * Створи type OrderData з id, total та type OrderWithPayment = OrderData & { payment: PaymentMethod }.
 * Напиши processOrderPayment(order): Promise<string>.
 *
 * Що перевірити:
 * Перевір обидва методи оплати, позитивну суму та некоректну суму.
 * Для різних методів повертай різні префікси транзакцій.
 */

type CardMethod = {
  method: "card";
  cardLast4: string;
};

type CashMethod = {
  method: "cash";
};

type PaymentMethod = CardMethod | CashMethod;

type OrderData = {
  id: string;
  total: number;
};

type OrderWithPayment = OrderData & {
  payment: PaymentMethod;
};

async function processOrderPayment(order: OrderWithPayment): Promise<string> {
  if (order.total <= 0) {
    throw new Error("total should be positive");
  }
  if (order.payment.method === "card") {
    return `CARD_TRANSACTION_${order.id}`;
  }

  return `CASH_TRANSACTION_${order.id}`;
}

async function runOrderTests() {
  const order1: OrderWithPayment = {
    id: "1",
    total: 12,
    payment: {
      method: "card",
      cardLast4: "1234",
    },
  };

  const order2: OrderWithPayment = {
    id: "2",
    total: 44,
    payment: {
      method: "cash",
    },
  };

  const orderRes1 = await processOrderPayment(order1);
  assert.equal(orderRes1, "CARD_TRANSACTION_1");

  const orderRes2 = await processOrderPayment(order2);
  assert.equal(orderRes2, "CASH_TRANSACTION_2");
}

runOrderTests();

// #endregion

// #region 20. Мініпроєкт — Order Processing
/*
 * Створи типи OrderPending, OrderPaid та OrderCancelled через Discriminated Union зі спільним status.
 * Pending має id, total; Paid додатково transactionId; Cancelled — cancellationReason.
 * Реалізуй OrderService з методами getOrder(id), payOrder(id), cancelOrder(id).
 * Використай Repository<Order> та PaymentGateway, визначені через type.
 *
 * Що перевірити:
 * Перевір створене pending-замовлення, оплату, повторну оплату, скасування pending, заборону скасування paid і відсутній ID. Тести через assert і await.
 */

type OrderPending = {
  id: string;
  status: "pending";
  total: number;
};

type OrderPaid = {
  id: string;
  status: "paid";
  total: number;
  transactionId: string;
};

type OrderCancelled = {
  id: string;
  status: "cancelled";
  total: number;
  cancellationReason: string;
};

type Order = OrderPending | OrderPaid | OrderCancelled;

type PaymentGateway = {
  charge(orderId: string, total: number): Promise<string>;
};

class StripePaymentGateway implements PaymentGateway {
  async charge(orderId: string, total: number): Promise<string> {
    return `stripe_tx_${Date.now()}`;
  }
}

class OrderService {
  constructor(
    private readonly repository: Repository<Order>,
    private readonly paymentGateway: PaymentGateway,
  ) {}

  async getOrder(id: string): Promise<Order | null> {
    return this.repository.findById(id);
  }

  async payOrder(id: string): Promise<ServiceResult<OrderPaid>> {
    const order = await this.repository.findById(id);

    if (!order) {
      return { status: "error", message: "Order not found" };
    }

    if (order.status !== "pending") {
      return {
        status: "error",
        message: `Cannot pay order with status '${order.status}'`,
      };
    }

    const transactionId = await this.paymentGateway.charge(
      order.id,
      order.total,
    );

    const paidOrder: OrderPaid = {
      id: order.id,
      status: "paid",
      total: order.total,
      transactionId,
    };

    await this.repository.save(paidOrder);

    return { status: "success", data: paidOrder };
  }

  async cancelOrder(id: string): Promise<ServiceResult<OrderCancelled>> {
    const order = await this.repository.findById(id);

    if (!order) {
      return { status: "error", message: "Order not found" };
    }

    if (order.status === "paid") {
      return { status: "error", message: "Cannot cancel a paid order" };
    }

    if (order.status === "cancelled") {
      return { status: "error", message: "Order is already cancelled" };
    }

    const cancelledOrder: OrderCancelled = {
      id: order.id,
      status: "cancelled",
      total: order.total,
      cancellationReason: "Some reason",
    };

    await this.repository.save(cancelledOrder);

    return { status: "success", data: cancelledOrder };
  }
}

async function runOrderServiceTests() {
  const order1: Order = {
    id: "1",
    total: 12,
    status: "pending",
  };

  const order2: Order = {
    id: "2",
    total: 55,
    status: "pending",
  };

  const order3: Order = {
    id: "3",
    total: 11,
    status: "pending",
  };

  const orderRepo = new InMemoryRepository<Order>();
  const stripePaymentGateway = new StripePaymentGateway();

  await orderRepo.save(order1);
  await orderRepo.save(order2);
  await orderRepo.save(order3);

  const orderService = new OrderService(orderRepo, stripePaymentGateway);

  const paid = await orderService.payOrder("1");

  assert.equal(paid.status, "success");
  assert.equal((await orderService.getOrder("1"))?.status, "paid");

  const secondPayment = await orderService.payOrder("1");
  assert.equal(secondPayment.status, "error");

  const cancelPaid = await orderService.cancelOrder("1");
  assert.equal(cancelPaid.status, "error");

  const cancelPending = await orderService.cancelOrder("2");
  assert.equal(cancelPending.status, "success");

  assert.equal((await orderService.getOrder("2"))?.status, "cancelled");

  const missingOrder = await orderService.getOrder("999");
  assert.equal(missingOrder, null);
}

runOrderServiceTests();

// #endregion
