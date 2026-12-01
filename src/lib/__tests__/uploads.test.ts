import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAllowedProductImageUrl } from "@/lib/product-image-url";
import {
  UnsupportedImageError,
  isUploadsConfigured,
  normalizeProductImage,
  readProductImage,
  saveProductImage,
} from "@/lib/uploads";

function solid(width: number, height: number, alpha = 1) {
  return sharp({ create: { width, height, channels: 4, background: { r: 200, g: 0, b: 0, alpha } } });
}

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "rst-uploads-"));
  vi.stubEnv("UPLOADS_DIR", dir);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dir, { recursive: true, force: true });
});

describe("normalizeProductImage", () => {
  it("shrinks large photos to 2000 px and converts them to JPEG", async () => {
    const meta = await sharp(await normalizeProductImage(await solid(4000, 3000).png().toBuffer())).metadata();
    expect(meta).toMatchObject({ format: "jpeg", width: 2000, height: 1500 });
  });

  it("does not enlarge small photos", async () => {
    const meta = await sharp(await normalizeProductImage(await solid(300, 200).webp().toBuffer())).metadata();
    expect(meta).toMatchObject({ format: "jpeg", width: 300, height: 200 });
  });

  it("accepts AVIF", async () => {
    const meta = await sharp(await normalizeProductImage(await solid(64, 64).avif().toBuffer())).metadata();
    expect(meta.format).toBe("jpeg");
  });

  it("applies EXIF orientation and drops metadata", async () => {
    const source = await solid(400, 200).jpeg().withExif({ IFD0: { Copyright: "secret" } })
      .withMetadata({ orientation: 6 }).toBuffer();
    const meta = await sharp(await normalizeProductImage(source)).metadata();
    expect(meta).toMatchObject({ width: 200, height: 400 });
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
  });

  it("puts transparent images on white", async () => {
    const jpeg = await normalizeProductImage(await solid(32, 32, 0).png().toBuffer());
    const { data } = await sharp(jpeg).raw().toBuffer({ resolveWithObject: true });
    expect([...data.subarray(0, 3)]).toEqual([255, 255, 255]);
  });

  it("rejects SVG, other files and broken images", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script/></svg>');
    const broken = (await solid(400, 400).jpeg().toBuffer()).subarray(0, 100);
    for (const input of [svg, Buffer.from("<html></html>"), Buffer.alloc(0), broken]) {
      await expect(normalizeProductImage(input)).rejects.toBeInstanceOf(UnsupportedImageError);
    }
  });
});

describe("saveProductImage / readProductImage", () => {
  it("saves a photo under an address allowed for products and reads it back", async () => {
    const url = await saveProductImage(await solid(50, 50).png().toBuffer());
    expect(url).toMatch(/^\/uploads\/products\/[0-9a-f-]{36}\.jpg$/);
    expect(isAllowedProductImageUrl(url)).toBe(true);

    const saved = await readProductImage(url.split("/").pop()!);
    expect((await sharp(saved!).metadata()).format).toBe("jpeg");
    expect(await readdir(path.join(dir, "products"))).toHaveLength(1);
  });

  it("does not read files outside the uploads folder", async () => {
    for (const name of ["../../.env", "..%2F.env", ".env", "photo.jpg", "a/b.jpg", ""]) {
      expect(await readProductImage(name)).toBeNull();
    }
    expect(await readProductImage("00000000-0000-0000-0000-000000000000.jpg")).toBeNull();
  });

  it("is off in production without UPLOADS_DIR", async () => {
    vi.stubEnv("UPLOADS_DIR", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(isUploadsConfigured()).toBe(false);
    await expect(saveProductImage(await solid(10, 10).png().toBuffer())).rejects.toThrow("UPLOADS_DIR");
  });
});
