// Статусы заказа и оплаты + русские подписи. Значения совпадают со строками в БД.

export const ORDER_STATUSES = [
  "NEW",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "READY_FOR_PICKUP",
  "COMPLETED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Новый",
  PAID: "Оплачен",
  PROCESSING: "В обработке",
  SHIPPED: "Отправлен",
  READY_FOR_PICKUP: "В пункте выдачи",
  COMPLETED: "Завершён",
  CANCELLED: "Отменён",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  NEW: "bg-surface text-foreground",
  PAID: "bg-success/10 text-success",
  PROCESSING: "bg-accent text-accent-foreground",
  SHIPPED: "bg-primary text-primary-foreground",
  READY_FOR_PICKUP: "bg-accent text-accent-foreground",
  COMPLETED: "bg-success/10 text-success",
  CANCELLED: "bg-destructive/10 text-destructive",
};

export const PAYMENT_STATUSES = [
  "PENDING",
  "WAITING_FOR_CAPTURE",
  "SUCCEEDED",
  "CANCELLED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Ожидает оплаты",
  WAITING_FOR_CAPTURE: "Ожидает подтверждения",
  SUCCEEDED: "Оплачен",
  CANCELLED: "Отменён",
};

export const SITE = {
  name: "RST AERO SYSTEMS",
  tagline: "FPV-дроны, тинивупы и комплектующие",
  phone: "+7 (988) 652-22-52",
  email: "rst-aero@mail.ru",
  /** Логин бота для чата с менеджером; переопределяется NEXT_PUBLIC_TELEGRAM_BOT_USERNAME. */
  telegramBot: "rst_aero_bot",
};

/** Продавец — реквизиты для подвала, «Контактов», политики и фидов. */
export const SELLER = {
  name: "Индивидуальный предприниматель Анохина Юлия Сергеевна",
  shortName: "ИП Анохина Юлия Сергеевна",
  address: "353924, Россия, Краснодарский край, г. Новороссийск, пр-кт Ленина, д. 99, кв. 213",
  inn: "422003136590",
  ogrnip: "325237500247660",
};

/** Характеристика товара (хранится в Product.attributes как JSON). */
export type ProductAttribute = { name: string; value: string };

export function parseAttributes(json: string | null | undefined): ProductAttribute[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) return parsed.filter((a) => a?.name && a?.value);
    return [];
  } catch {
    return [];
  }
}

export type ProductSource = {
  label: string;
  url: string;
  type: "OFFICIAL_PRODUCT" | "OFFICIAL_MANUAL" | "DISTRIBUTOR" | "OTHER";
};

export function parseProductSources(json: string | null | undefined): ProductSource[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (source): source is ProductSource =>
        typeof source?.label === "string" &&
        typeof source?.url === "string" &&
        typeof source?.type === "string",
    );
  } catch {
    return [];
  }
}
