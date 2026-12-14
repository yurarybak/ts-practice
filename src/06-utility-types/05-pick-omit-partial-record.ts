import assert from "node:assert/strict";
import { banner } from "../utils/banner";
export {};

banner(import.meta.url);

// Урок 5 — Pick, Omit, Partial, Record

// #region 21. ProductDto — створення, редагування, публічна відповідь
/*
 * Pick, Omit, Partial
 *
 * 1. Початкові типи / дані
 * type CatalogProduct21 = {
 *   id: string;
 *   name: string;
 *   price: number;
 *   active: boolean;
 *   costPrice: number;
 *   createdAt: Date;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type CreateProductDto21 = Pick<CatalogProduct21, 'name' | 'price'>;
 * type ProductPatchDto21 = Partial<Pick<CatalogProduct21, 'name' | 'price' | 'active'>>;
 * type PublicProductDto21 = Omit<CatalogProduct21, 'costPrice'>;
 * function updateProduct21(
 *   current: CatalogProduct21,
 *   patch: ProductPatchDto21
 * ): CatalogProduct21;
 * function toPublicProduct21(
 *   entity: CatalogProduct21
 * ): PublicProductDto21;
 *
 * 3. Правила роботи
 * updateProduct21 оновлює лише name/price/active й повертає нову копію.
 * Поля id, costPrice, createdAt не можна змінити навіть через зайві runtime-ключі у patch.
 * Значення price=0 і active=false дозволені;
 * undefined трактуй як відсутність зміни.
 * toPublicProduct21 явно відбирає всі поля, крім costPrice.
 *
 * 4. Приклад результату
 * patch={price:0,active:false} → оновлено тільки ці поля;
 * public DTO → {id,name,price,active,createdAt}
 *
 * 5. Обов’язкові перевірки
 * Дві зміни, {}, 0/false/undefined, зайвий id у runtime-об'єкті, незмінність входу, відсутній
 *   costPrice в JSON, @ts-expect-error для id у ProductPatchDto21.
 */

// #endregion

// #region 22. AccountRoles — повний словник дозволів
/*
 * Record, Readonly
 *
 * 1. Початкові типи / дані
 * type AccountRole22 = 'admin' | 'support' | 'viewer';
 * type AccountPermission22 = 'read' | 'edit' | 'delete';
 *
 * 2. Що оголосити й реалізувати
 * type PermissionTable22 = Readonly<Record<
 *   AccountRole22,
 *   Readonly<Record<AccountPermission22, boolean>>
 * >>;
 * const PERMISSIONS_22: PermissionTable22 = /* заповни *\/;
 * function checkAccess22(
 *   role: AccountRole22,
 *   permission: AccountPermission22
 * ): boolean;
 *
 * 3. Правила роботи
 * Права: admin — все;
 * support — read/edit, без delete;
 * viewer — лише read.
 * Функція повертає значення із таблиці.
 * Забезпеч compile-time readonly для таблиці й вкладених permission.
 * Runtime-заморожування не потрібне.
 *
 * 4. Приклад результату
 * checkAccess22('support','delete') → false
 * checkAccess22('viewer','read') → true
 *
 * 5. Обов’язкові перевірки
 * Перевір усі 9 комбінацій, compile-time неправильна роль, неправильний дозвіл, пропущений
 *   role/permission у Record, спроба змінити readonly.
 */

// #endregion

// #region 23. MergeSettings — Required + Partial
/*
 * Required, Partial, Pick
 *
 * 1. Початкові типи / дані
 * type NotificationSettings23 = {
 *   email?: boolean;
 *   sms?: boolean;
 *   dailyLimit?: number;
 *   locale?: 'uk' | 'en';
 * };
 *
 * 2. Що оголосити й реалізувати
 * type NormalizedNotifications23 = Required<NotificationSettings23>;
 * type NotificationPatch23 = Partial<
 *   Pick<NormalizedNotifications23, 'email' | 'sms' | 'dailyLimit'>
 * >;
 * function normalizeNotifications23(
 *   settings: NotificationSettings23
 * ): NormalizedNotifications23;
 * function patchNotifications23(
 *   settings: NormalizedNotifications23,
 *   patch: NotificationPatch23
 * ): NormalizedNotifications23;
 *
 * 3. Правила роботи
 * Defaults: email=true, sms=false, dailyLimit=10, locale='uk'.
 * normalize заповнює відсутні поля.
 * patch змінює лише email/sms/dailyLimit;
 * locale не змінюється, навіть якщо приходить як стороннє runtime-поле.
 * dailyLimit=0 дозволено, від'ємні або нескінченні значення заборонені (Error).
 * У patch значення undefined означає відсутність оновлення.
 * Обидві функції повертають нові об'єкти.
 *
 * 4. Приклад результату
 * normalizeNotifications23({email:false}) → {email:false,sms:false,dailyLimit:10,locale:'uk'}
 * patchNotifications23(normalized,{dailyLimit:0}) → dailyLimit=0
 *
 * 5. Обов’язкові перевірки
 * Defaults, false/0, {}, invalid dailyLimit, сторонній locale, незмінність оригіналу, compile-time
 *   відхилення locale у patch.
 */

// #endregion

// #region 24. SelectEntity — типізований вибір ключів
/*
 * Pick, keyof, Generics
 *
 * 1. Початкові типи / дані
 * type DeviceRecord24 = {
 *   id: string;
 *   serial: string;
 *   online: boolean;
 *   batteryPercent: number;
 * };
 *
 * 2. Що оголосити й реалізувати
 * function selectDeviceFields24<
 *   K extends keyof DeviceRecord24
 * >(
 *   device: DeviceRecord24,
 *   keys: readonly K[]
 * ): Pick<DeviceRecord24, K>;
 *
 * 3. Правила роботи
 * Повертай новий об'єкт, що містить РІВНО поля, перелічені в keys.
 * Якщо keys=[] — порожній об'єкт.
 * Не використовуй any;
 * локальне обґрунтоване приведення типу дозволене, оскільки TS не бачить повний результат
 *   динамічного циклу.
 * Не копіюй усю сутність і не покладайся лише на Pick: runtime-результат має бути відфільтрований.
 *
 * 4. Приклад результату
 * selectDeviceFields24(device,['id','online'])
 * → {id:'d1',online:true} (без serial і batteryPercent)
 *
 * 5. Обов’язкові перевірки
 * Один ключ, два, всі, [], незмінність device, Object.keys точний, @ts-expect-error невідомого
 *   ключа, правильний тип поля вибірки.
 */

// #endregion

// #region 25. ProfileChanges — обчислити змінені дозволені поля
/*
 * Partial, Pick, keyof
 *
 * 1. Початкові типи / дані
 * type CustomerPreferences25 = {
 *   id: string;
 *   language: 'uk' | 'en';
 *   marketingEnabled: boolean;
 *   maxItems: number;
 *   savedAt: Date;
 * };
 *
 * 2. Що оголосити й реалізувати
 * type PreferencesPatch25 = Partial<Pick<
 *   CustomerPreferences25,
 *   'language' | 'marketingEnabled' | 'maxItems'
 * >>;
 * type ChangesReport25 = {
 *   next: CustomerPreferences25;
 *   changed: (keyof PreferencesPatch25)[];
 * };
 * function applyPreferences25(
 *   current: CustomerPreferences25,
 *   patch: PreferencesPatch25
 * ): ChangesReport25;
 *
 * 3. Правила роботи
 * Оновлюй лише дозволені ключі.
 * undefined в patch = не змінювати.
 * Порівнюй через Object.is;
 * changed містить тільки реально змінені поля у фіксованому порядку language, marketingEnabled,
 *   maxItems.
 * Якщо змін немає, next повинен бути тим самим посиланням current;
 * якщо є — новим об'єктом.
 * id/savedAt не змінюються;
 * жодних мутацій.
 *
 * 4. Приклад результату
 * current={language:'uk',marketingEnabled:true,maxItems:5,...}
 * patch={marketingEnabled:false,maxItems:0}
 * → changed=['marketingEnabled','maxItems'], next має false/0
 *
 * 5. Обов’язкові перевірки
 * Два поля, {}, повторення тих самих значень, undefined, 0/false, порядок changed, посилання у
 *   no-op, незмінність current.
 */

// #endregion
