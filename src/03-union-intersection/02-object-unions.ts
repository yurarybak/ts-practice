import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// Рівень 2 — Union об'єктів

// #region 6. Об'єднання структур користувачів
/*
 * Створи type Admin із id, name, permissions: string[] та type Customer із id, name, bonusPoints: number.
 * Створи type Account = Admin | Customer.
 * Напиши getAccountName(account: Account): string.
 *
 * Що перевірити:
 * Передай обидва типи користувачів. Спробуй звернутися до permissions без звуження типу.
 */

type Admin = {
  id: string;
  name: string;
  permissions: string[];
};

type Customer = {
  id: string;
  name: string;
  bonusPoints: number;
};

type Account = Admin | Customer;

function getAccountName(account: Account): string {
  // @ts-expect-error - permissions без звуження типу
  const permissions = account.permissions;

  return account.name;
}

const account1: Account = {
  id: "1",
  name: "Name_1",
  permissions: ["read", "write"],
};

console.log("Get account name", getAccountName(account1));

// #endregion

// #region 7. Оператор in
/*
 * Використай Account із задачі 6. Напиши getAccountDetails(account: Account): string.
 * Для Admin повертай кількість permissions, а для Customer — bonusPoints.
 * Використай оператор in.
 *
 * Що перевірити:
 * Перевір адміністратора з двома дозволами та клієнта зі 100 бонусами.
 */

function getAccountDetails(account: Account): string {
  if ("permissions" in account) {
    return `Permissions length: ${account.permissions.length}`;
  }
  return `Bonus points: ${account.bonusPoints}`;
}

const account2: Account = {
  id: "2",
  name: "Name_2",
  bonusPoints: 100,
};

console.log("Permissions length", getAccountDetails(account1));
console.log("Bonus points", getAccountDetails(account2));

// #endregion

// #region 8. Payment Union
/*
 * Створи CardPayment з type: 'card', cardNumber: string та CashPayment з type: 'cash', receivedAmount: number.
 * Створи Payment = CardPayment | CashPayment. Реалізуй describePayment(payment: Payment): string.
 *
 * Що перевірити:
 * Перевір обидва типи. Звертайся до специфічних полів лише після перевірки type.
 */

type CardPayment = {
  type: "card";
  cartNumber: string;
};

type CashPayment = {
  type: "cash";
  receivedAmount: number;
};

type Payment = CardPayment | CashPayment;

function describePayment(payment: Payment): string {
  if (payment.type === "card") {
    return `Card number: ${payment.cartNumber}`;
  }
  return `Received amount: ${payment.receivedAmount}`;
}

const payment1: Payment = {
  type: "card",
  cartNumber: "1234567",
};

const payment2: Payment = {
  type: "cash",
  receivedAmount: 120,
};

console.log("Describe payment 1", describePayment(payment1));
console.log("Describe payment 2", describePayment(payment2));

// #endregion

// #region 9. Intersection із readonly
/*
 * Створи type Identifiable з readonly id: string та type ProductData із name, price, isAvailable.
 * Створи type ProductEntity = Identifiable & ProductData.
 * Напиши updateProductPrice(product: ProductEntity, price: number): ProductEntity, яка повертає новий об'єкт.
 *
 * Що перевірити:
 * Перевір, що початковий product не змінюється. Для некоректної ціни кидай Error.
 */

type Identifiable = {
  readonly id: string;
};

type ProductData = {
  name: string;
  price: number;
  isAvailable: boolean;
};

type ProductEntity = Identifiable & ProductData;

function updateProductPrice(
  product: ProductEntity,
  price: number,
): ProductEntity {
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Price must be a finite positive number");
  }
  return {
    ...product,
    price,
  };
}

const product1: ProductEntity = {
  id: "1",
  name: "Product 1",
  price: 10,
  isAvailable: true,
};

const product2 = updateProductPrice(product1, 20);

console.log("Product 1", product1);
console.log("Product 2", product2);

// #endregion

// #region 10. Union масивів
/*
 * Створи type User з id, name та type Product з id, price.
 * Оголоси type HomogeneousCollection = User[] | Product[] і type MixedCollection = (User | Product)[].
 * Створи коректні масиви кожного типу.
 *
 * Що перевірити:
 * Створи MixedCollection з користувачем і товаром. Напиши функцію, яка приймає MixedCollection та повертає масив усіх id.
 */

type User = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  price: number;
};

type HomogeneousCollection = User[] | Product[];
type MixedCollection = (User | Product)[];

const collectionA: HomogeneousCollection = [
  {
    id: "1",
    name: "Name 1",
  },
  {
    id: "2",
    name: "Name 2",
  },
];

const collectionB: MixedCollection = [
  {
    id: "1",
    name: "Name 1",
  },
  {
    id: "2",
    price: 12,
  },
];

function getIds(collection: MixedCollection): string[] {
  return collection.map((item) => item.id);
}

console.log("Ids", getIds(collectionB));

// #endregion
