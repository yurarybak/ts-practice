// Рівень 4 — Backend та Senior-практика

import { banner } from "../utils/banner";

export {};

banner(import.meta.url);

// // 17. Generic Repository Interface
// // Створи interface Identifiable з readonly id: string.
// // Оголоси Repository<T extends Identifiable> з методами findById(id: string): Promise<T | null>, findAll(): Promise<T[]>, save(entity: T): Promise<void>.
// // Створи UserEntity extends Identifiable та ProductEntity extends Identifiable.
// // Оголоси змінні типів Repository<UserEntity> і Repository<ProductEntity> без реалізації.

// interface Identifiable {
//   readonly id: string;
// }

// interface Repository<T extends Identifiable> {
//   findById(id: string): Promise<T | null>;
//   findAll(): Promise<T[]>;
//   save(entity: T): Promise<void>;
// }

// interface UserEntity extends Identifiable {
//   email: string;
//   name: string;
//   isActive: boolean;
//   role: "admin" | "user";
// }

// interface ProductEntity extends Identifiable {
//   name: string;
//   price: number;
// }

// let userRepository: Repository<UserEntity>;
// let productRepository: Repository<ProductEntity>;

// // 18. Сумісність методів та контрактів
// // Створи interface PaymentGateway з pay(amount: number): Promise<string> та refund(transactionId: string): Promise<boolean>.
// // Реалізуй StripeGateway і MockGateway, а також функцію processPayment(gateway: PaymentGateway, amount: number).
// // Покажи, що функції байдуже, яку реалізацію їй передали. Для amount <= 0 кидай Error.

// interface PaymentGateway {
//   pay(amount: number): Promise<string>;
//   refund(transactionId: string): Promise<boolean>;
// }

// class StripeGateway implements PaymentGateway {
//   async pay(amount: number): Promise<string> {
//     if (amount <= 0) {
//       throw new Error("Amount must be greater than zero.");
//     }
//     // Simulate payment processing
//     return `stripe_txn_${Date.now()}`;
//   }

//   async refund(transactionId: string): Promise<boolean> {
//     // Simulate refund processing
//     return true;
//   }
// }

// class MockGateway implements PaymentGateway {
//   async pay(amount: number): Promise<string> {
//     if (amount <= 0) {
//       throw new Error("Amount must be greater than zero.");
//     }
//     // Simulate mock payment processing
//     return `mock_txn_${Date.now()}`;
//   }
//   async refund(transactionId: string): Promise<boolean> {
//     // Simulate mock refund processing
//     return true;
//   }
// }

// async function processPayment(
//   gateway: PaymentGateway,
//   amount: number,
// ): Promise<void> {
//   try {
//     const transactionId = await gateway.pay(amount);
//     console.log(`Payment successful. Transaction ID: ${transactionId}`);
//   } catch (error) {
//     console.error("Payment failed:", error);
//   }
// }

// const stripeGateway = new StripeGateway();
// const mockGateway = new MockGateway();

// processPayment(stripeGateway, 100);
// processPayment(mockGateway, 50);
// processPayment(stripeGateway, -10); // This will throw an error

// // 19. InMemoryRepository
// // Використай Repository<T extends Identifiable> із задачі 17.
// // Реалізуй class InMemoryRepository<T extends Identifiable> implements Repository<T>, що зберігає об'єкти у Map<string, T>.
// // findById повертає null, якщо запису немає; save вставляє або оновлює за id; findAll повертає масив. Протестуй з UserEntity.

// class InMemoryRepository<T extends Identifiable> implements Repository<T> {
//   private storage: Map<string, T> = new Map();

//   async findById(id: string): Promise<T | null> {
//     return this.storage.get(id) || null;
//   }

//   async findAll(): Promise<T[]> {
//     return Array.from(this.storage.values());
//   }

//   async save(entity: T): Promise<void> {
//     this.storage.set(entity.id, entity);
//   }
// }

// // Testing InMemoryRepository with UserEntity
// const userRepo = new InMemoryRepository<UserEntity>();
// userRepo.save({
//   id: "1",
//   email: "user1@example.com",
//   name: "User 1",
//   isActive: true,
//   role: "user",
// });
// userRepo.save({
//   id: "2",
//   email: "user2@example.com",
//   name: "User 2",
//   isActive: true,
//   role: "user",
// });

// userRepo.findById("1").then((user) => console.log("Found user:", user));
// userRepo.findAll().then((users) => console.log("All users:", users));

// // 20. Мініпроєкт: User Management Service
// // Побудуй UserService, який через конструктор отримує Repository<UserEntity> із задачі 17.
// // UserEntity має id, email, name, isActive, role: 'admin' | 'user'.
// // Реалізуй async getUser(id): Promise<UserEntity | null>, getActiveUsers(): Promise<UserEntity[]>, deactivateUser(id): Promise<boolean>.
// // Останній метод повертає false, якщо користувача немає; інакше змінює isActive на false, зберігає через repository.save() і повертає true.
// // Протестуй з InMemoryRepository та поясни перевагу контракту перед залежністю від конкретного класу.

// class UserService {
//   constructor(private repository: Repository<UserEntity>) {}

//   async getUser(id: string): Promise<UserEntity | null> {
//     return this.repository.findById(id);
//   }

//   async getActiveUsers(): Promise<UserEntity[]> {
//     const allUsers = await this.repository.findAll();
//     return allUsers.filter((user) => user.isActive);
//   }

//   async deactivateUser(id: string): Promise<boolean> {
//     const user = await this.repository.findById(id);
//     if (!user) {
//       return false;
//     }

//     await this.repository.save({
//       ...user,
//       isActive: false,
//     });

//     return true;
//   }
// }

// // Testing UserService with InMemoryRepository
// const userService = new UserService(userRepo);

// const user1 = await userService.getUser("1");
// console.log("Get user 1:", user1);

// const activeUsers = await userService.getActiveUsers();
// console.log("Active users:", activeUsers);

// await userService.deactivateUser("1");

// const activeUsersAfterDeactivation = await userService.getActiveUsers();
// console.log("Active users after deactivation:", activeUsersAfterDeactivation);
