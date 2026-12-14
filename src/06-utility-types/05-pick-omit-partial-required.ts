import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 5 — Pick, Omit, Partial та Required

// #region 21. Pick + Omit — створення товару та публічний DTO
/*
 * 1. Створи типи
 * type StockProduct21 = {
 *   id: string;
 *   title: string;
 *   price: number;
 *   costPrice: number;
 *   internalComment: string;
 *   createdAt: Date;
 * };
 *
 * 2. Реалізуй
 * type CreateStockProductDto21 = Pick<...>;
 * type StockProductResponse21 = Omit<...>;
 *
 * function makeStockProduct21(
 *   input: CreateStockProductDto21,
 *   id: string,
 *   costPrice: number,
 *   createdAt: Date
 * ): StockProduct21;
 *
 * function toStockProductResponse21(
 *   entity: StockProduct21
 * ): StockProductResponse21;
 *
 * 3. Правила виконання
 * CreateStockProductDto21 має містити лише title і price.
 * StockProductResponse21 містить усі поля, крім costPrice та internalComment.
 * makeStockProduct21 створює повну сутність із вхідних аргументів,
 *   а internalComment встановлює в порожній рядок.
 * toStockProductResponse21 створює НОВИЙ об'єкт лише з публічних полів —
 *   без секретних полів навіть у runtime.
 *
 * 4. Приклад результату
 * makeStockProduct21({title:'Keyboard', price:200}, 'p-1', 120, someDate)
 * → StockProduct21 з id='p-1', costPrice=120, internalComment=''.
 * toStockProductResponse21(entity)
 * → {id:'p-1', title:'Keyboard', price:200, createdAt:someDate}
 *
 * 5. Що протестувати
 * Перевір створення повної сутності, точний об'єкт публічної відповіді,
 *   Object.hasOwn та JSON.stringify на відсутність costPrice/internalComment,
 *   незмінність оригіналу, заборону id в Create DTO.
 */

type StockProduct21 = {
  id: string;
  title: string;
  price: number;
  costPrice: number;
  internalComment: string;
  createdAt: Date;
};

type CreateStockProductDto21 = Pick<StockProduct21, "title" | "price">;
type StockProductResponse21 = Omit<
  StockProduct21,
  "costPrice" | "internalComment"
>;

function makeStockProduct21(
  input: CreateStockProductDto21,
  id: string,
  costPrice: number,
  createdAt: Date,
): StockProduct21 {
  return {
    ...input,
    id,
    costPrice,
    createdAt,
    internalComment: "",
  };
}

function toStockProductResponse21(
  entity: StockProduct21,
): StockProductResponse21 {
  return {
    id: entity.id,
    title: entity.title,
    price: entity.price,
    createdAt: entity.createdAt,
  };
}

const createdAt21 = new Date("2026-01-15T10:00:00.000Z");

// Full entity is built from the arguments, internalComment defaults to ''
const product21 = makeStockProduct21(
  { title: "Keyboard", price: 200 },
  "p-1",
  120,
  createdAt21,
);

assert.deepEqual(product21, {
  id: "p-1",
  title: "Keyboard",
  price: 200,
  costPrice: 120,
  internalComment: "",
  createdAt: createdAt21,
});
assert.equal(product21.createdAt, createdAt21);

// Public response is an exact object with public fields only
const productSnapshot21 = structuredClone(product21);
const response21 = toStockProductResponse21(product21);

assert.deepEqual(response21, {
  id: "p-1",
  title: "Keyboard",
  price: 200,
  createdAt: createdAt21,
});
assert.deepEqual(Object.keys(response21).sort(), [
  "createdAt",
  "id",
  "price",
  "title",
]);

// Secret fields are absent at runtime too
assert.equal(Object.hasOwn(response21, "costPrice"), false);
assert.equal(Object.hasOwn(response21, "internalComment"), false);

const json21 = JSON.stringify(response21);
assert.equal(json21.includes("costPrice"), false);
assert.equal(json21.includes("internalComment"), false);
assert.deepEqual(JSON.parse(json21), {
  id: "p-1",
  title: "Keyboard",
  price: 200,
  createdAt: "2026-01-15T10:00:00.000Z",
});

// A new object is returned and the original entity is untouched
assert.notEqual(response21, product21);
assert.deepEqual(product21, productSnapshot21);
assert.equal(product21.costPrice, 120);
assert.equal(product21.internalComment, "");

// Even with a non-empty internalComment, it never reaches the response
const commented21: StockProduct21 = {
  ...product21,
  id: "p-2",
  internalComment: "supplier discount",
};
const commentedResponse21 = toStockProductResponse21(commented21);
assert.equal(Object.hasOwn(commentedResponse21, "internalComment"), false);
assert.equal(
  JSON.stringify(commentedResponse21).includes("supplier discount"),
  false,
);

// Compile-time checks
makeStockProduct21(
  // @ts-expect-error - id is not part of CreateStockProductDto21
  { id: "p-3", title: "Mouse", price: 50 },
  "p-3",
  30,
  createdAt21,
);

// @ts-expect-error - price is required in CreateStockProductDto21
const noPrice21: CreateStockProductDto21 = { title: "Mouse" };

// @ts-expect-error - costPrice is omitted from StockProductResponse21
response21.costPrice;

// @ts-expect-error - internalComment is omitted from StockProductResponse21
response21.internalComment;

// #endregion

// #region 22. Partial + Pick — контрольоване оновлення складського запису
/*
 * 1. Створи типи
 * type WarehouseBox22 = {
 *   id: string;
 *   label: string;
 *   quantity: number;
 *   aisle: string;
 *   lastAuditAt: Date;
 * };
 *
 * 2. Реалізуй
 * type BoxPatch22 = Partial<
 *   Pick<WarehouseBox22, 'label' | 'quantity' | 'aisle'>
 * >;
 *
 * function updateWarehouseBox22(
 *   box: WarehouseBox22,
 *   patch: BoxPatch22
 * ): WarehouseBox22;
 *
 * 3. Правила виконання
 * Оновлюй тільки label, quantity, aisle.
 * Поверни новий об'єкт, не змінюючи box.
 * id і lastAuditAt повинні залишатися початковими.
 * undefined у patch означає «не оновлювати».
 * quantity=0 допустиме, а від'ємні, дробові, NaN/Infinity — помилка Error.
 * Навіть якщо в runtime-patch сторонній ключ id, він не повинен змінювати оригінальний id.
 *
 * 4. Приклад результату
 * box: {id:'b-1', label:'A', quantity:5, aisle:'X', lastAuditAt:date}
 * patch: {quantity:0, aisle:'Y'}
 * → {id:'b-1', label:'A', quantity:0, aisle:'Y', lastAuditAt:date}
 *
 * 5. Що протестувати
 * Один і кілька ключів;
 * порожній patch;
 * undefined;
 * 0;
 * негативна, дробова, NaN/Infinity quantity;
 * new reference;
 * незмінність box;
 * TypeScript-заборона id/lastAuditAt;
 * захист від зайвого runtime id.
 */

type WarehouseBox22 = {
  id: string;
  label: string;
  quantity: number;
  aisle: string;
  lastAuditAt: Date;
};

type BoxPatch22 = Partial<Pick<WarehouseBox22, "label" | "quantity" | "aisle">>;

function updateWarehouseBox22(
  box: WarehouseBox22,
  patch: BoxPatch22,
): WarehouseBox22 {
  if (
    patch.quantity !== undefined &&
    (patch.quantity < 0 ||
      !Number.isInteger(patch.quantity) ||
      !Number.isFinite(patch.quantity))
  ) {
    throw new Error("quantity is not correct");
  }

  return {
    ...box,
    label: patch.label ?? box.label,
    quantity: patch.quantity ?? box.quantity,
    aisle: patch.aisle ?? box.aisle,
  };
}

const lastAuditAt = new Date();

assert.deepEqual(
  updateWarehouseBox22(
    {
      id: "b-1",
      label: "A",
      quantity: 5,
      aisle: "X",
      lastAuditAt,
    },
    { quantity: 0, aisle: "Y" },
  ),
  {
    id: "b-1",
    label: "A",
    quantity: 0,
    aisle: "Y",
    lastAuditAt,
  },
);

const box22: WarehouseBox22 = {
  id: "b-1",
  label: "A",
  quantity: 5,
  aisle: "X",
  lastAuditAt,
};
const boxSnapshot22 = structuredClone(box22);

// Single key
assert.deepEqual(updateWarehouseBox22(box22, { label: "B" }), {
  ...box22,
  label: "B",
});

// Several keys at once
assert.deepEqual(
  updateWarehouseBox22(box22, { label: "C", quantity: 10, aisle: "Z" }),
  { ...box22, label: "C", quantity: 10, aisle: "Z" },
);

// quantity=0 is allowed and does not fall back to the old value
assert.equal(updateWarehouseBox22(box22, { quantity: 0 }).quantity, 0);

// Empty patch returns an equal but new object
const emptyPatched22 = updateWarehouseBox22(box22, {});
assert.deepEqual(emptyPatched22, box22);
assert.notEqual(emptyPatched22, box22);

// undefined means "do not update"
assert.deepEqual(
  updateWarehouseBox22(box22, {
    label: undefined,
    quantity: undefined,
    aisle: undefined,
  }),
  box22,
);
assert.equal(updateWarehouseBox22(box22, { label: undefined }).label, "A");

// Negative, fractional, NaN and Infinity quantity throw Error
for (const quantity of [-1, 1.5, NaN, Infinity, -Infinity]) {
  assert.throws(() => updateWarehouseBox22(box22, { quantity }), Error);
}

// New reference, id and lastAuditAt keep their original values
const updated22 = updateWarehouseBox22(box22, { aisle: "Y" });
assert.notEqual(updated22, box22);
assert.equal(updated22.id, "b-1");
assert.equal(updated22.lastAuditAt, lastAuditAt);

// The original box is untouched after all the updates above
assert.deepEqual(box22, boxSnapshot22);

// Extra runtime keys in the patch do not leak into the result
// (a non-literal object skips TypeScript's excess property check)
const runtimePatch22 = {
  quantity: 7,
  id: "hacked",
  lastAuditAt: new Date(0),
};
const guarded22 = updateWarehouseBox22(box22, runtimePatch22);
assert.equal(guarded22.id, "b-1");
assert.equal(guarded22.lastAuditAt, lastAuditAt);
assert.equal(guarded22.quantity, 7);

// Compile-time checks
// @ts-expect-error - id is not part of BoxPatch22
updateWarehouseBox22(box22, { id: "b-2" });

// @ts-expect-error - lastAuditAt is not part of BoxPatch22
updateWarehouseBox22(box22, { lastAuditAt: new Date() });

// #endregion

// #region 23. Required — нормалізація необов’язкової конфігурації
/*
 * 1. Створи типи
 * type AuditOptions23 = {
 *   enabled?: boolean;
 *   maxEntries?: number;
 *   storagePath?: string;
 *   flushIntervalMs?: number;
 * };
 *
 * 2. Реалізуй
 * type NormalizedAuditOptions23 = Required<AuditOptions23>;
 *
 * function normalizeAuditOptions23(
 *   options: AuditOptions23
 * ): NormalizedAuditOptions23;
 *
 * 3. Правила виконання
 * Заповни значення за замовчуванням:
 *   enabled=false, maxEntries=100, storagePath='./logs', flushIntervalMs=5000.
 * Якщо поле задане, залиш його.
 * Використовуй ?? (а не ||), щоб false, 0 і '' зберігалися.
 * Перевіряти діапазони чисел у цій вправі не потрібно.
 *
 * 4. Приклад результату
 * normalizeAuditOptions23({enabled:true, maxEntries:0})
 * → {enabled:true, maxEntries:0, storagePath:'./logs', flushIntervalMs:5000}
 *
 * 5. Що протестувати
 * Порожні налаштування, часткові/повні, false, 0, порожній рядок, незмінність входу,
 *   помилка TypeScript для неповного NormalizedAuditOptions23.
 */

type AuditOptions23 = {
  enabled?: boolean;
  maxEntries?: number;
  storagePath?: string;
  flushIntervalMs?: number;
};

type NormalizedAuditOptions23 = Required<AuditOptions23>;

function normalizeAuditOptions23(
  options: AuditOptions23,
): NormalizedAuditOptions23 {
  return {
    enabled: options.enabled ?? false,
    maxEntries: options.maxEntries ?? 100,
    storagePath: options.storagePath ?? "./logs",
    flushIntervalMs: options.flushIntervalMs ?? 5000,
  };
}

assert.deepEqual(normalizeAuditOptions23({ enabled: true, maxEntries: 0 }), {
  enabled: true,
  maxEntries: 0,
  storagePath: "./logs",
  flushIntervalMs: 5000,
});

assert.deepEqual(normalizeAuditOptions23({}), {
  enabled: false,
  maxEntries: 100,
  storagePath: "./logs",
  flushIntervalMs: 5000,
});

assert.deepEqual(
  normalizeAuditOptions23({
    enabled: false,
    maxEntries: 0,
    storagePath: "",
    flushIntervalMs: 100,
  }),
  {
    enabled: false,
    maxEntries: 0,
    storagePath: "",
    flushIntervalMs: 100,
  },
);

// #endregion

// #region 24. Readonly + Pick — публічний DTO виплати
/*
 * 1. Створи типи
 * type PayoutRecord24 = {
 *   payoutId: string;
 *   recipient: string;
 *   amount: number;
 *   createdAt: Date;
 *   bankAccount: string;
 *   internalRiskNote: string;
 * };
 *
 * 2. Реалізуй
 * type PublicPayout24 = Readonly<
 *   Pick<PayoutRecord24,
 *     'payoutId' | 'recipient' | 'amount' | 'createdAt'>
 * >;
 *
 * function toPublicPayout24(
 *   payout: PayoutRecord24
 * ): PublicPayout24;
 *
 * 3. Правила виконання
 * Створи новий об'єкт лише з чотирма дозволеними полями.
 * bankAccount і internalRiskNote повинні бути відсутні не тільки в TypeScript-типі,
 *   але й у реальному об'єкті.
 * Readonly забороняє переприсвоєння на рівні TS.
 * Не приховуй приватні поля одним лише `as PublicPayout24`.
 *
 * 4. Приклад результату
 * payout має bankAccount:'UA123' і internalRiskNote:'risk'.
 * PublicPayout24 містить лише payoutId, recipient, amount, createdAt.
 *
 * 5. Що протестувати
 * Точна структура, Object.hasOwn для двох приватних ключів, Date, незмінність payout,
 *   @ts-expect-error при зміні amount.
 */

type PayoutRecord24 = {
  payoutId: string;
  recipient: string;
  amount: number;
  createdAt: Date;
  bankAccount: string;
  internalRiskNote: string;
};

type PublicPayout24 = Readonly<
  Pick<PayoutRecord24, "payoutId" | "recipient" | "amount" | "createdAt">
>;

function toPublicPayout24(payout: PayoutRecord24): PublicPayout24 {
  return {
    payoutId: payout.payoutId,
    recipient: payout.recipient,
    amount: payout.amount,
    createdAt: payout.createdAt,
  };
}

const createdAt = new Date();

const publicPayout: PublicPayout24 = toPublicPayout24({
  payoutId: "1",
  recipient: "test@test.com",
  amount: 100,
  createdAt,
  bankAccount: "2",
  internalRiskNote: "",
});

// Never called: the check is type-only, so the runtime value stays 100.
const mutatePublicPayout = () => {
  // @ts-expect-error - Error: Cannot assign to 'amount' because it is a read-only property.
  publicPayout.amount = 10;
};
void mutatePublicPayout;

assert.deepEqual(publicPayout, {
  payoutId: "1",
  recipient: "test@test.com",
  amount: 100,
  createdAt,
});

assert.equal(Object.hasOwn(publicPayout, "bankAccount"), false);
assert.equal(Object.hasOwn(publicPayout, "internalRiskNote"), false);

// #endregion

// #region 25. Partial + Pick — редагування замовлення за правилами
/*
 * 1. Створи типи
 * type OrderRevision25 = {
 *   id: string;
 *   customerId: string;
 *   status: 'draft' | 'confirmed' | 'cancelled';
 *   note: string;
 *   discountPercent: number;
 *   createdAt: Date;
 * };
 *
 * 2. Реалізуй
 * type OrderRevisionPatch25 = Partial<
 *   Pick<OrderRevision25, 'note' | 'discountPercent'>
 * >;
 *
 * function reviseOrder25(
 *   order: OrderRevision25,
 *   patch: OrderRevisionPatch25
 * ): OrderRevision25;
 *
 * 3. Правила виконання
 * Редагування дозволене ТІЛЬКИ при status='draft';
 * інакше Error.
 * Оновлювати можна лише note та discountPercent.
 * Знижка — скінченне число в межах 0..100 включно.
 * Відсутнє/undefined поле не оновлюється.
 * Поверни новий об'єкт;
 * id, status та createdAt залиш без змін.
 * Зайві runtime-поля повинні ігноруватися.
 *
 * 4. Приклад результату
 * draft зі знижкою 15 + {discountPercent:0, note:'Updated'} → оновлений draft зі знижкою 0.
 * confirmed з таким самим patch → Error.
 *
 * 5. Що протестувати
 * Заміна note і discountPercent, 0/100/-1/101/NaN, порожній patch, статуси confirmed/cancelled,
 *   нове посилання, незмінність оригіналу, захищені поля, негативний TS-тест для status.
 */

type OrderRevision25 = {
  id: string;
  customerId: string;
  status: "draft" | "confirmed" | "cancelled";
  note: string;
  discountPercent: number;
  createdAt: Date;
};

type OrderRevisionPatch25 = Partial<
  Pick<OrderRevision25, "note" | "discountPercent">
>;

function reviseOrder25(
  order: OrderRevision25,
  patch: OrderRevisionPatch25,
): OrderRevision25 {
  if (order.status !== "draft") {
    throw new Error("Oreder is not draft");
  }

  if (
    patch.discountPercent !== undefined &&
    (patch.discountPercent < 0 ||
      patch.discountPercent > 100 ||
      !Number.isFinite(patch.discountPercent))
  ) {
    throw new Error("Incorrect discountPercent");
  }

  return {
    ...order,
    note: patch.note ?? order.note,
    discountPercent: patch.discountPercent ?? order.discountPercent,
  };
}

const orderCreatedAt25 = new Date("2026-01-01T00:00:00Z");

function makeOrder25(
  status: OrderRevision25["status"] = "draft",
): OrderRevision25 {
  return {
    id: "order-1",
    customerId: "customer-1",
    status,
    note: "Initial note",
    discountPercent: 15,
    createdAt: orderCreatedAt25,
  };
}

// Replaces note and discountPercent (0 is a real value, not "missing")
const draft25 = makeOrder25();
const revised25 = reviseOrder25(draft25, {
  discountPercent: 0,
  note: "Updated",
});
assert.deepEqual(revised25, {
  id: "order-1",
  customerId: "customer-1",
  status: "draft",
  note: "Updated",
  discountPercent: 0,
  createdAt: orderCreatedAt25,
});

// Returns a new object and leaves the original untouched
assert.notEqual(revised25, draft25);
assert.deepEqual(draft25, makeOrder25());

// Protected fields stay the same
assert.equal(revised25.id, draft25.id);
assert.equal(revised25.customerId, draft25.customerId);
assert.equal(revised25.status, "draft");
assert.equal(revised25.createdAt, orderCreatedAt25);

// Updates only one field when the other is missing
assert.equal(
  reviseOrder25(makeOrder25(), { note: "Only note" }).discountPercent,
  15,
);
assert.equal(
  reviseOrder25(makeOrder25(), { discountPercent: 30 }).note,
  "Initial note",
);

// Discount boundaries 0 and 100 are allowed
assert.equal(
  reviseOrder25(makeOrder25(), { discountPercent: 0 }).discountPercent,
  0,
);
assert.equal(
  reviseOrder25(makeOrder25(), { discountPercent: 100 }).discountPercent,
  100,
);

// Discount outside 0..100 or not finite is rejected
for (const discountPercent of [-1, 101, NaN, Infinity, -Infinity]) {
  assert.throws(
    () => reviseOrder25(makeOrder25(), { discountPercent }),
    Error,
    `discountPercent ${discountPercent} should be rejected`,
  );
}

// Empty patch and explicit undefined change nothing but still return a new object
const emptyPatched25 = reviseOrder25(draft25, {});
assert.deepEqual(emptyPatched25, draft25);
assert.notEqual(emptyPatched25, draft25);
assert.deepEqual(
  reviseOrder25(draft25, { note: undefined, discountPercent: undefined }),
  draft25,
);

// Only draft orders can be revised
assert.throws(
  () => reviseOrder25(makeOrder25("confirmed"), { note: "Updated" }),
  Error,
);
assert.throws(
  () => reviseOrder25(makeOrder25("cancelled"), { note: "Updated" }),
  Error,
);
assert.throws(() => reviseOrder25(makeOrder25("confirmed"), {}), Error);

// Extra runtime fields in the patch are ignored
const patchWithExtras25 = {
  note: "From extras",
  id: "hacked-id",
  status: "confirmed",
  customerId: "hacked-customer",
  createdAt: new Date(0),
};
const fromExtras25 = reviseOrder25(makeOrder25(), patchWithExtras25);
assert.deepEqual(fromExtras25, { ...makeOrder25(), note: "From extras" });

// @ts-expect-error - status is not part of OrderRevisionPatch25
reviseOrder25(makeOrder25(), { status: "confirmed" });

// #endregion
