import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Teil } from './bogen.ts';

const HIMMEL = '#a9d6ee';
/** Android beschneidet Symbole rund; sicher sichtbar ist nur ein Kreis mit 80 % Durchmesser. */
const FIGURENANTEIL = 0.68;
/** 180 verlangt iOS, 192 und 512 verlangt Chrome. */
const KANTEN = [180, 192, 512];

/** App-Symbole mit einer Figur vor blauem Himmel. */
export async function druckeSymbole({ bild }: Teil, ordner: string): Promise<void> {
  await mkdir(ordner, { recursive: true });
  await Promise.all(
    KANTEN.map(async (kante) => {
      const platz = Math.round(kante * FIGURENANTEIL);
      const figur = await sharp(bild)
        .resize({ width: platz, height: platz, fit: 'inside' })
        .toBuffer();
      await sharp({ create: { width: kante, height: kante, channels: 3, background: HIMMEL } })
        .composite([{ input: figur, gravity: 'centre' }])
        .png({ compressionLevel: 9, palette: true })
        .toFile(join(ordner, `${kante}.png`));
    }),
  );
}
