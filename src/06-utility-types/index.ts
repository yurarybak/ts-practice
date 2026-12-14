import "./01-basics";
import "./02-combining-and-record";
import "./03-union-and-function-types";
import "./04-backend-practice";
import "./05-pick-omit-partial-record";
import "./05-pick-omit-partial-required";
import "./06-record-and-combining";
import "./07-extract-exclude-returntype-awaited";
import "./08-backend-practice-review";

// Partial<T> — робимо всі поля необов'язковими
// Required<T> — робимо всі поля обов'язковими
// Readonly<T> — забороняємо зміни властивостей
// Pick<T, K> — вибираємо потрібні поля
// Omit<T, K> — виключаємо певні поля
// Record<K, V> — типізовані словники - Record створює об'єкт, ключами якого є K, а значеннями — V.
// Exclude, Extract, NonNullable — робота з Union Types
//        - Exclude<T, U>  - Виключає з Union типи, сумісні з U.
//        - Extract<T, U>  - Залишає з Union лише типи, сумісні з U.
//        - NonNullable<T> - Виключає null та undefined.
// Parameters<T>, ReturnType<T> та Awaited<T> - Ці інструменти дозволяють отримувати типи з функцій, не дублюючи їхні контракти.

