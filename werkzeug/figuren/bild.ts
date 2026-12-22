import sharp from 'sharp';
import type { Maske } from './maske.ts';

export interface Bild {
  readonly breite: number;
  readonly hoehe: number;
  /** Rot, Grün und Blau je Bildpunkt. */
  readonly farben: Uint8Array;
}

export interface Ausschnitt {
  readonly bild: Bild;
  readonly maske: Maske;
}

/** Freier Rand um jedes Bild, damit Papierkante und Pappe Platz haben. */
export const RAND = 90;

export async function ladeBild(pfad: string, massstab: number, grund: string): Promise<Bild> {
  const { width, autoOrient } = await sharp(pfad).metadata();
  const { data, info } = await sharp(pfad)
    .autoOrient()
    .resize({ width: Math.round((autoOrient.width ?? width) * massstab) })
    .extend({ top: RAND, bottom: RAND, left: RAND, right: RAND, background: grund })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { breite: info.width, hoehe: info.height, farben: new Uint8Array(data) };
}
