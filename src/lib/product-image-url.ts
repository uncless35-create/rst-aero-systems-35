/** Папка загруженных из админки фото (адрес на сайте). Файлы лежат в UPLOADS_DIR, см. uploads.ts. */
export const UPLOADS_URL_PREFIX = "/uploads/products/";

/** Какие адреса фото можно сохранить у товара: файлы сайта и домены из images.remotePatterns. */
export function isAllowedProductImageUrl(value: string): boolean {
  if (
    !value.includes("..") &&
    /^\/(products|category-covers|uploads)\/[A-Za-z0-9_./%-]+$/.test(value)
  ) {
    return true;
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    return url.hostname === "radiomasterrc.com" && url.pathname.startsWith("/cdn/shop/files/");
  } catch {
    return false;
  }
}
