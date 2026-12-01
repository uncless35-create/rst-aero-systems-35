import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { UPLOADS_URL_PREFIX } from "@/lib/product-image-url";

// Фото товаров, загруженные из админки. Лежат на диске сервера вне папки релиза
// (UPLOADS_DIR=/srv/rst/shared/uploads), иначе пропадали бы при каждой выкладке.

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

const MAX_SIDE_PX = 2000;
const MAX_INPUT_PIXELS = 100_000_000;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "heif"]);
const FILE_NAME = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.jpg$/;

export class UnsupportedImageError extends Error {}

/** Папка загрузок или null, если она не настроена: в проде без UPLOADS_DIR фото терялись бы при выкладке. */
function productUploadsDir(): string | null {
  const root =
    process.env.UPLOADS_DIR?.trim() || (process.env.NODE_ENV === "production" ? null : "uploads");
  return root ? path.resolve(/* turbopackIgnore: true */ root, "products") : null;
}

export function isUploadsConfigured(): boolean {
  return productUploadsDir() !== null;
}

/**
 * Приводит любое фото к виду для витрины: поворот по EXIF, не больше 2000 px, белый фон вместо
 * прозрачности, JPEG. Перекодирование заодно убирает метаданные (координаты съёмки с телефона).
 */
export async function normalizeProductImage(input: Buffer): Promise<Buffer> {
  try {
    const image = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS });
    const { format } = await image.metadata();
    // SVG и прочее sharp тоже открывает, но нам нужны только фото.
    if (!format || !ALLOWED_FORMATS.has(format)) throw new UnsupportedImageError(format);
    return await image
      .autoOrient()
      .resize(MAX_SIDE_PX, MAX_SIDE_PX, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer();
  } catch (e) {
    if (e instanceof UnsupportedImageError) throw e;
    throw new UnsupportedImageError("Не удалось прочитать изображение", { cause: e });
  }
}

/** Сохраняет фото товара и возвращает его адрес на сайте. */
export async function saveProductImage(input: Buffer): Promise<string> {
  const dir = productUploadsDir();
  if (!dir) throw new Error("UPLOADS_DIR не задан");

  const jpeg = await normalizeProductImage(input);
  await mkdir(dir, { recursive: true });

  const name = `${randomUUID()}.jpg`;
  const target = path.join(dir, name);
  const temp = `${target}.tmp`;
  try {
    await writeFile(temp, jpeg);
    await rename(temp, target); // файл появляется на сайте только целиком
  } catch (e) {
    await rm(temp, { force: true });
    throw e;
  }
  return `${UPLOADS_URL_PREFIX}${name}`;
}

/** Читает загруженное фото по имени файла; null — имя чужое или файла нет. */
export async function readProductImage(name: string): Promise<Buffer | null> {
  const dir = productUploadsDir();
  if (!dir || !FILE_NAME.test(name)) return null;
  try {
    return await readFile(path.join(dir, name));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}
