import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { expect, it } from 'vite-plus/test';

it('packt alle Figuren auf einen Bogen mit genau 2048 × 2048 Bildpunkten', async () => {
  const bogen = new URL('../../zeichnungen/bogen/figuren.webp', import.meta.url);
  const { width, height } = await sharp(fileURLToPath(bogen)).metadata();
  expect({ width, height }).toEqual({ width: 2048, height: 2048 });
});
