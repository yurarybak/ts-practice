import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 10 — Constraints, keyof та T[K]

// #region 46. pickAttributes — вибір полів об'єкта
/*
 * pickAttributes<T extends object, K extends keyof T>(record: T, keys: readonly K[]): Pick<T, K>
 *
 * Створи CourierProfile46 з id, fullName, phone, rating, isAvailable.
 * Повертай новий об'єкт лише з переданими ключами.
 * Дозволене локальне обґрунтоване приведення типу для Pick<T, K>.
 *
 * Note: Pick<T, K> - "Візьми тип T, але залиш у ньому лише поля з K"
 *
 * Що перевірити:
 * Вибір id/fullName, лише rating, порожній список ключів, незмінність оригіналу,
 *   неправильний ключ через @ts-expect-error.
 */

type CourierProfile46 = {
  id: string;
  fullName: string;
  phone: string;
  rating: number;
  isAvailable: boolean;
};

function pickAttributes<T extends object, K extends keyof T>(
  record: T,
  keys: readonly K[],
): Pick<T, K> {
  return keys.reduce(
    (accum, key) => {
      return {
        ...accum,
        [key]: record[key],
      };
    },
    {} as Pick<T, K>,
  );
}

const courier: CourierProfile46 = {
  id: "1",
  fullName: "Martin Fowler",
  phone: "+123465789",
  rating: 5,
  isAvailable: true,
};

// 1. Вибір id/fullName
assert.deepEqual(pickAttributes(courier, ["id", "fullName"]), {
  id: "1",
  fullName: "Martin Fowler",
});

// 2. Вибір лише rating
assert.deepEqual(pickAttributes(courier, ["rating"]), {
  rating: 5,
});

// 3. порожній список ключів
assert.deepEqual(pickAttributes(courier, []), {});

// 4. неправильний ключ через @ts-expect-error
// @ts-expect-error - Error: Type '"fake_key"' is not assignable to type 'keyof CourierProfile46'.
pickAttributes(courier, ["fake_key"]);

// #endregion

// #region 47. omitAttributes — виключення полів
/*
 * omitAttributes<T extends object, K extends keyof T>(record: T, keys: readonly K[]): Omit<T, K>
 *
 * Створи SessionDetails47 із sessionId, accessToken, refreshToken, expiresAt, deviceName.
 * Повертай новий об'єкт без вибраних полів.
 * Об'єднання поверхневе.
 *
 * Note: Omit<T, K> - "Візьми тип T, але прибери з нього поля з K"
 *
 * Що перевірити:
 * Видалення обох токенів, одного поля, порожній набір ключів, незмінність оригіналу,
 *   відсутність токенів у клієнтському результаті.
 */

type SessionDetails47 = {
  sessionId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  deviceName: string;
};

function omitAttributes<T extends object, K extends keyof T>(
  record: T,
  keys: readonly K[],
): Omit<T, K> {
  const result: Partial<T> = { ...record };

  for (const key of keys) {
    delete result[key];
  }

  return result as Omit<T, K>;
}

const expiresAt = new Date("2026-11-26T10:00:00.000Z");

const sessionDetails47: SessionDetails47 = {
  sessionId: "s_1",
  accessToken: "access_token",
  refreshToken: "refresh_token",
  expiresAt,
  deviceName: "laptop",
};

// 1. Видалення обох токенів
assert.deepEqual(
  omitAttributes(sessionDetails47, ["accessToken", "refreshToken"]),
  {
    sessionId: "s_1",
    expiresAt,
    deviceName: "laptop",
  },
);

// 2. Видалення одного поля
assert.deepEqual(omitAttributes(sessionDetails47, ["sessionId"]), {
  accessToken: "access_token",
  refreshToken: "refresh_token",
  expiresAt,
  deviceName: "laptop",
});

// #endregion

// #region 48. updateField — оновлення через callback
/*
 * updateField<T extends object, K extends keyof T>(record: T, key: K,
 *   updater: (current: T[K]) => T[K]): T
 *
 * Створи InvoiceLine48 з id, description, quantity, unitPrice.
 * Застосовуй updater до вибраного поля та повертай новий об'єкт, не змінюючи оригінал.
 *
 * Що перевірити:
 * Збільшення quantity, зміна description, збільшення unitPrice на 10%, нове посилання,
 *   незмінність оригіналу.
 * Заборони string як результат updater для quantity.
 */

type InvoiceLine48 = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

function updateField<T extends object, K extends keyof T>(
  record: T,
  key: K,
  updater: (current: T[K]) => T[K],
): T {
  const result: T = { ...record };

  result[key] = updater(result[key]);

  return result;
}

const invoiceLine48: InvoiceLine48 = {
  id: "1",
  description: "Some desc",
  quantity: 5,
  unitPrice: 55,
};

// 1. Збільшення quantity
assert.deepEqual(
  updateField(invoiceLine48, "quantity", (current) => {
    return current + 2;
  }),
  {
    id: "1",
    description: "Some desc",
    quantity: 7,
    unitPrice: 55,
  },
);

// 2. збільшення unitPrice на 10%
assert.deepEqual(
  updateField(invoiceLine48, "unitPrice", (current) => {
    return Math.round(current * 1.1 * 100) / 100;
  }),
  {
    id: "1",
    description: "Some desc",
    quantity: 5,
    unitPrice: 60.5,
  },
);

// #endregion

// #region 49. compareField — типізоване порівняння
/*
 * compareField<T extends object, K extends keyof T>(first: T, second: T, key: K):
 *   { equal: boolean; firstValue: T[K]; secondValue: T[K] }
 *
 * Створи SensorSnapshot49 із sensorId, temperature, isOnline, metadata: {location:string}.
 * Порівнюй значення через Object.is(), без рекурсивного порівняння.
 *
 * Що перевірити:
 * Однаковий sensorId, різна temperature, NaN, окремі вкладені об'єкти з однаковим вмістом
 *   і те саме metadata-посилання.
 */

type SensorSnapshot49 = {
  sensorId: string;
  temperature: number;
  isOnline: boolean;
  metadata: { location: string };
};

function compareField<T extends object, K extends keyof T>(
  first: T,
  second: T,
  key: K,
): { equal: boolean; firstValue: T[K]; secondValue: T[K] } {
  const equal: boolean = Object.is(first[key], second[key]);

  return {
    equal,
    firstValue: first[key],
    secondValue: second[key],
  };
}

const sensorSnapshot1: SensorSnapshot49 = {
  sensorId: "1",
  temperature: 55,
  isOnline: true,
  metadata: { location: "some location" },
};

const sensorSnapshot2: SensorSnapshot49 = {
  sensorId: "1",
  temperature: 65,
  isOnline: false,
  metadata: { location: "some location" },
};

// 1. Однаковий sensorId
assert.deepEqual(compareField(sensorSnapshot1, sensorSnapshot2, "sensorId"), {
  equal: true,
  firstValue: "1",
  secondValue: "1",
});

// 2. різна temperature
assert.deepEqual(
  compareField(sensorSnapshot1, sensorSnapshot2, "temperature"),
  {
    equal: false,
    firstValue: 55,
    secondValue: 65,
  },
);

// 3. NaN
assert.deepStrictEqual(
  compareField(
    {
      sensorId: "1",
      temperature: NaN,
      isOnline: true,
      metadata: { location: "some location" },
    },
    {
      sensorId: "1",
      temperature: NaN,
      isOnline: true,
      metadata: { location: "some location" },
    },
    "temperature",
  ),
  {
    equal: true,
    firstValue: NaN,
    secondValue: NaN,
  },
);

// 4. вкладені об'єкти з однаковим вмістом
assert.deepStrictEqual(
  compareField(sensorSnapshot1, sensorSnapshot2, "metadata"),
  {
    equal: false,
    firstValue: { location: "some location" },
    secondValue: { location: "some location" },
  },
);

// #endregion

// #region 50. selectByProperty — фільтрація за властивістю
/*
 * selectByProperty<T extends object, K extends keyof T>(items: readonly T[], key: K,
 *   expected: T[K]): T[]
 *
 * Створи FleetVehicle50 з vin, manufacturer, productionYear, active.
 * Поверни елементи, де вибране поле збігається з expected за Object.is().
 *
 * Що перевірити:
 * Фільтрація за manufacturer, active, productionYear;
 * відсутні збіги;
 * порожній масив;
 * заборона рядка для productionYear.
 */

type FleetVehicle50 = {
  vin: string;
  manufacturer: string;
  productionYear: number;
  active: boolean;
};

function selectByProperty<T extends object, K extends keyof T>(
  items: readonly T[],
  key: K,
  expected: T[K],
): T[] {
  return items.filter((item) => {
    const value = item[key];

    return Object.is(value, expected);
  });
}

const vehicles: FleetVehicle50[] = [
  {
    vin: "78945623",
    manufacturer: "bmw",
    productionYear: 2026,
    active: true,
  },
  {
    vin: "45612982",
    manufacturer: "bmw",
    productionYear: 2020,
    active: false,
  },
  {
    vin: "85264893",
    manufacturer: "audi",
    productionYear: 2026,
    active: false,
  },
];

// 1. Фільтрація за manufacturer
assert.deepEqual(selectByProperty(vehicles, "manufacturer", "bmw"), [
  {
    vin: "78945623",
    manufacturer: "bmw",
    productionYear: 2026,
    active: true,
  },
  {
    vin: "45612982",
    manufacturer: "bmw",
    productionYear: 2020,
    active: false,
  },
]);

// 2. Фільтрація за active
assert.deepEqual(selectByProperty(vehicles, "active", true), [
  {
    vin: "78945623",
    manufacturer: "bmw",
    productionYear: 2026,
    active: true,
  },
]);

// 3. Фільтрація за productionYear
assert.deepEqual(selectByProperty(vehicles, "productionYear", 2026), [
  {
    vin: "78945623",
    manufacturer: "bmw",
    productionYear: 2026,
    active: true,
  },
  {
    vin: "85264893",
    manufacturer: "audi",
    productionYear: 2026,
    active: false,
  },
]);

// 4, відсутні збіги
assert.deepEqual(selectByProperty(vehicles, "productionYear", 1990), []);

// 5. порожній масив;
const emptyVehicles: FleetVehicle50[] = [];
assert.deepEqual(selectByProperty(emptyVehicles, "productionYear", 2026), []);

// 6. заборона рядка для productionYear
// @ts-expect-error productionYear має тип number, а не string
selectByProperty(vehicles, "productionYear", "2026");

// #endregion
