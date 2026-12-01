import { readProductImage } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Отдаёт фото, загруженные из админки: `next start` видит в public/ только файлы времени сборки. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const image = await readProductImage(file);
  if (!image) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(image.length),
      // Имя файла уникально и не переиспользуется
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
