import sharp from 'sharp';
import { deckkraft } from './zuschnitt.ts';
import type { Ausschnitt } from './bild.ts';

/** Gearbeitet wird doppelt so fein, damit Kanten nach dem Verkleinern glatt sind. */
export const UEBERFEIN = 2;
const DICKE = 7;
const KANTE = [176, 160, 138] as const;
const PAPIERWEISS = [255, 252, 244] as const;

/** Wie stark die Pappe unter einem Punkt hervorschaut. */
function pappeUnter(vorne: Float64Array, i: number, breite: number): number {
  let pappe = 0;
  for (let tiefe = 1; tiefe <= DICKE; tiefe += 1) {
    pappe = Math.max(pappe, vorne[i - Math.round(tiefe * 0.6) - tiefe * breite] ?? 0);
  }
  return pappe;
}

function faerbe({ bild, maske }: Ausschnitt): Uint8Array {
  const { breite, hoehe, farben } = bild;
  const vorne = deckkraft(maske);
  const ergebnis = new Uint8Array(breite * hoehe * 4);
  vorne.forEach((deckt, i) => {
    const licht = 1 - 0.07 * (Math.floor(i / breite) / hoehe);
    PAPIERWEISS.forEach((weiss, kanal) => {
      const farbe = ((farben[i * 3 + kanal] ?? 0) * weiss * licht) / 255;
      ergebnis[i * 4 + kanal] = farbe * deckt + (KANTE[kanal] ?? 0) * (1 - deckt);
    });
    ergebnis[i * 4 + 3] = Math.max(deckt, pappeUnter(vorne, i, breite)) * 255;
  });
  return ergebnis;
}

/** Setzt den Ausschnitt auf eine dickere Pappe, die rechts und unten hervorschaut. */
export async function klebeAufPappe(ausschnitt: Ausschnitt): Promise<Buffer> {
  const { breite, hoehe } = ausschnitt.bild;
  const roh = { raw: { width: breite, height: hoehe, channels: 4 as const } };
  const zugeschnitten = await sharp(faerbe(ausschnitt), roh)
    .trim({ threshold: 1 })
    .png()
    .toBuffer();
  const { width } = await sharp(zugeschnitten).metadata();
  return sharp(zugeschnitten)
    .resize({ width: Math.round(width / UEBERFEIN), kernel: 'lanczos3' })
    .png()
    .toBuffer();
}
