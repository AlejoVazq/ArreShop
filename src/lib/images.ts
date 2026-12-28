import sharp from "sharp";

export const MAX_SIDE = 1600;

/** Foto lista para la web: derecha según cómo se sacó, hasta 1600 px y en WebP. null si el archivo no se puede leer. */
export async function processImage(raw: Buffer): Promise<Buffer | null> {
  try {
    return await sharp(raw, { limitInputPixels: 80_000_000 })
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }
}
