import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

interface Identifiable {
  readonly id: string;
}

interface Customer extends Identifiable {
  name: string;
  email: string;
  isActive: boolean;
  phone?: string;
}

interface Product extends Identifiable {
  name: string;
  price: number;
  isAvailable: boolean;
}

interface OrderItem {
  readonly productId: string;
  readonly productName: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly lineTotal: number;
}

interface Order extends Identifiable {
  customerId: string;
  readonly items: OrderItem[];
  total: number;
  status: "pending" | "paid" | "cancelled";
  createdAt: Date;
  transactionId: string;
}

interface Repository<T extends Identifiable> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
}

class InMemoryRepository<T extends Identifiable> implements Repository<T> {
  private storage: Map<string, T> = new Map();

  async findById(id: string): Promise<T | null> {
    return this.storage.get(id) || null;
  }

  async findAll(): Promise<T[]> {
    return Array.from(this.storage.values());
  }

  async save(entity: T): Promise<void> {
    this.storage.set(entity.id, entity);
  }
}

const inMemoryCustomerRepository = new InMemoryRepository();

const customer1: Customer = {
  id: "1",
  name: "Alice",
  email: "alice@example.com",
  isActive: true,
};

const customer2: Customer = {
  id: "2",
  name: "Alice",
  email: "alice2@example.com",
  isActive: true,
};

inMemoryCustomerRepository.save(customer1);
inMemoryCustomerRepository.save(customer2);

const customers = await inMemoryCustomerRepository.findAll();
const customer1Data = await inMemoryCustomerRepository.findById(customer1.id);
const missingCustomerData = await inMemoryCustomerRepository.findById("33");

console.log("customers", customers);
console.log("customer1Data", customer1Data);
console.log("missingCustomerData", missingCustomerData);

const inMemoryOrderRepository = new InMemoryRepository();

const order1: Order = {
  id: "1",
  customerId: "1",
  total: 1,
  items: [
    {
      productId: "1",
      productName: "product_1",
      quantity: 1,
      unitPrice: 10,
      lineTotal: 10,
    },
  ],
  status: "pending",
  createdAt: new Date(),
  transactionId: "1",
};

const order2: Order = {
  id: "2",
  customerId: "2",
  total: 2,
  items: [
    {
      productId: "1",
      productName: "product_1",
      quantity: 1,
      unitPrice: 10,
      lineTotal: 10,
    },
    {
      productId: "1",
      productName: "product_1",
      quantity: 1,
      unitPrice: 10,
      lineTotal: 10,
    },
  ],
  status: "paid",
  createdAt: new Date(),
  transactionId: "2",
};

inMemoryOrderRepository.save(order1);
inMemoryOrderRepository.save(order2);

const orders = await inMemoryCustomerRepository.findAll();
const order1Data = await inMemoryCustomerRepository.findById(order1.id);
const missingOrderData = await inMemoryCustomerRepository.findById("33");

console.log("orders", orders);
console.log("order1Data", order1Data);
console.log("missingOrderData", missingOrderData);

const inMemoryProductRepository = new InMemoryRepository();

const product1: Product = {
  id: "1",
  name: "Product1",
  price: 34,
  isAvailable: true,
};

const product2: Product = {
  id: "2",
  name: "Product2",
  price: 55,
  isAvailable: false,
};

inMemoryProductRepository.save(product1);
inMemoryProductRepository.save(product2);

const products = await inMemoryProductRepository.findAll();
const product1Data = await inMemoryProductRepository.findById(product1.id);
const missingProductData = await inMemoryProductRepository.findById("33");

console.log("products", products);
console.log("product1Data", product1Data);
console.log("missingProductData", missingProductData);

interface PaymentGateway {
  pay(amount: number): Promise<string>;
  getProviderName(): string;
}

class CardPaymentGateway implements PaymentGateway {
  async pay(amount: number): Promise<string> {
    if (Number.isNaN(amount) || !Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a finite positive number");
    }

    const timestamp = Date.now();

    return `cart_id_${timestamp}`;
  }

  getProviderName(): string {
    return "Provide CardPaymentGateway";
  }
}

class CashPaymentGateway implements PaymentGateway {
  async pay(amount: number): Promise<string> {
    if (Number.isNaN(amount) || !Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a finite positive number");
    }

    const timestamp = Date.now();

    return `cart_id_${timestamp}`;
  }

  getProviderName(): string {
    return "Provide CashPaymentGateway";
  }
}

const cardPaymentGateway = new CardPaymentGateway();
const cashPaymentGateway = new CashPaymentGateway();

function processPayment(
  gateway: PaymentGateway,
  amount: number,
): Promise<string> {
  return gateway.pay(amount);
}

processPayment(cardPaymentGateway, 10);
processPayment(cashPaymentGateway, 10);

class OrderService {
  constructor(
    private readonly customerRepository: Repository<Customer>,
    private readonly productRepository: Repository<Product>,
    private readonly orderRepository: Repository<Order>,
    private readonly paymentGateway: PaymentGateway,
  ) {}

  private validateItems(
    items: { productId: string; quantity: number }[],
    products: Product[],
  ): { isValid: boolean; message: string } {
    const error = {
      isValid: true,
      message: "",
    };
    if (!items.length) {
      error.isValid = false;
      error.message = "Order items is empty";

      return error;
    }

    const productMapIds = products.reduce<Record<string, Product>>(
      (accum, product) => {
        return {
          ...accum,
          [product.id]: product,
        };
      },
      {},
    );

    const itemIds = new Set();

    for (let item of items) {
      if (!!Number.isInteger(item.quantity) || item.quantity <= 0) {
        error.isValid = false;
        error.message = "Quantity should be positive integer number";
        return error;
      }

      const product = productMapIds[item.productId];
      if (!product || !product.isAvailable) {
        error.isValid = false;
        error.message = "Some product is not available";
        return error;
      }

      if (itemIds.has(item.productId)) {
        error.isValid = false;
        error.message = "Product duplicate";
        return error;
      }
      itemIds.add(item.productId);
    }

    return error;
  }

  private formatOrderItems(
    items: { productId: string; quantity: number }[],
    products: Product[],
  ): OrderItem[] {
    const productMap = new Map(products.map((p) => [p.id, p]));

    const formattedOrderItems: OrderItem[] = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) continue;

      formattedOrderItems.push({
        productId: item.productId,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        lineTotal: product.price * item.quantity,
      });
    }

    return formattedOrderItems;
  }

  async createOrder(
    customerId: string,
    items: { productId: string; quantity: number }[],
  ): Promise<Order> {
    const customer = await this.customerRepository.findById(customerId);
    if (!customer || !customer.isActive)
      throw new Error("Customer was not found or customer is not active");

    const products = await this.productRepository.findAll();

    const error = this.validateItems(items, products);
    if (!error.isValid) {
      throw new Error(error.message);
    }

    const formatOrderItems = this.formatOrderItems(items, products);

    const order: Order = {
      id: "3",
      customerId,
      total: formatOrderItems.length,
      items: formatOrderItems,
      status: "pending",
      createdAt: new Date(),
      transactionId: "3",
    };

    await this.orderRepository.save(order);

    return order;
  }

  async payOrder(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);

    if (!order) {
      throw new Error("Error was not found");
    }

    if (order.status !== "pending") {
      throw new Error("Order status is not pending");
    }

    const amount = order.items.reduce((accum, item) => {
      return accum + item.lineTotal;
    }, 0);

    await this.paymentGateway.pay(amount);

    return order;
  }

  async cancelOrder(orderId: string): Promise<boolean> {
    const order = await this.orderRepository.findById(orderId);

    if (!order || order.status === "cancelled") {
      return false;
    }

    if (order.status === "paid") {
      throw new Error("Order already paid");
    }

    const canceledOrderData: Order = {
      ...order,
      status: "cancelled",
    };

    await this.orderRepository.save(canceledOrderData);

    return true;
  }
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

function paginate<T>(
  items: T[],
  page: number,
  limit: number,
): PaginatedResult<T> {
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a positive integer starting from 1");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Limit must be a positive integer starting from 1");
  }

  const total = items.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const end = start + limit;
  const data = items.slice(start, end);

  return {
    items: data,
    meta: {
      total,
      totalPages,
      limit,
      page,
    },
  };
}

interface OrderFilter {
  (order: Order): boolean;
}

const orderFiler: OrderFilter = (order) => {
  return order.status === "paid";
};
