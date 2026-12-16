// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { processImage } from "@/lib/images";

const photo = (w: number, h: number) => sharp({ create: { width: w, height: h, channels: 3, background: "#e4002b" } }).jpeg();

describe("fotos subidas", () => {
  it("una foto grande y girada queda derecha, de 1600 px como máximo y en WebP", async () => {
    const out = await processImage(await photo(3000, 2000).withMetadata({ orientation: 6 }).toBuffer());
    const m = await sharp(out!).metadata();
    expect(m).toMatchObject({ format: "webp", width: 1067, height: 1600 });
    expect(m.orientation ?? 1).toBe(1);
  });
  it("una foto chica no se agranda", async () => {
    expect(await sharp((await processImage(await photo(300, 200).toBuffer()))!).metadata()).toMatchObject({ width: 300, height: 200 });
  });
  it("un archivo que no es una foto se rechaza", async () => {
    expect(await processImage(Buffer.from("<html>hola</html>"))).toBeNull();
  });
});
