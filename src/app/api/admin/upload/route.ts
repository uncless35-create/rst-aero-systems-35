import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  MAX_UPLOAD_BYTES,
  UnsupportedImageError,
  isUploadsConfigured,
  saveProductImage,
} from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Роут, а не Server Action: у экшенов лимит тела 1 МБ на все сразу, а фото с телефона больше.
// Здесь права проверяются до чтения файла, поэтому большие запросы доступны только админу.

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return fail("Войдите в админку заново", 401);

  if (!isUploadsConfigured()) return fail("На сервере не задана папка для фото (UPLOADS_DIR)", 503);

  // Запас на обёртку multipart вокруг самого файла
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 64 * 1024) {
    return fail("Файл больше 15 МБ", 413);
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return fail("Файл не выбран", 400);
  }
  if (!(file instanceof File) || file.size === 0) return fail("Файл не выбран", 400);
  if (file.size > MAX_UPLOAD_BYTES) return fail("Файл больше 15 МБ", 413);

  try {
    const url = await saveProductImage(Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url });
  } catch (e) {
    if (e instanceof UnsupportedImageError) {
      return fail("Не получилось открыть фото. Подойдут JPG, PNG, WebP или AVIF", 415);
    }
    console.error("Загрузка фото товара:", e);
    return fail("Не удалось сохранить фото на сервере", 500);
  }
}
