import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { ladeBild, RAND } from './bild.ts';
import type { Ausschnitt, Bild } from './bild.ts';
import { gleicheLichtAus } from './licht.ts';
import { abstand, erweitere, ohneLoecher, umkehren } from './maske.ts';
import type { Maske } from './maske.ts';

const PAPIERRAND = 17;
const LUECKE = 42;
const TINTE = 222;
/** So weit rückt die Kante nach innen, damit kein dunkler Untergrund sichtbar wird. */
const SICHERHEIT = 4;

function findeStriche({ breite, hoehe, farben }: Bild): Maske {
  const punkte = new Uint8Array(breite * hoehe);
  for (let i = 0; i < punkte.length; i += 1) {
    punkte[i] = Math.min(...farben.subarray(i * 3, i * 3 + 3)) < TINTE ? 1 : 0;
  }
  return { breite, hoehe, punkte };
}

/** Gescannte Zeichnung: Papierrand um alle Striche, nahe Einzelteile hängen zusammen. */
export async function schneideZeichnung(pfad: string, massstab: number): Promise<Ausschnitt> {
  const bild = await ladeBild(pfad, massstab, '#ffffff');
  const verbunden = erweitere(erweitere(findeStriche(bild), PAPIERRAND + LUECKE), -LUECKE);
  return { bild, maske: ohneLoecher(verbunden) };
}

/** Die Schnittkante steht neben dem Foto in einer SVG-Punktliste in Fotokoordinaten. */
async function leseUmriss(pfad: string, massstab: number, bild: Bild): Promise<Maske> {
  const punkte = (await readFile(pfad.replace(/\.jpg$/, '.txt'), 'utf8')).trim();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${bild.breite}" height="${bild.hoehe}">
    <polygon points="${punkte}" fill="#fff" transform="translate(${RAND} ${RAND}) scale(${massstab})"/>
  </svg>`;
  const weiss = await sharp(Buffer.from(svg)).extractChannel('alpha').raw().toBuffer();
  const maske = Uint8Array.from(weiss, (wert) => (wert > 127 ? 1 : 0));
  return { breite: bild.breite, hoehe: bild.hoehe, punkte: maske };
}

/** Foto eines schon ausgeschnittenen Originals: Die echte Schnittkante bleibt erhalten. */
export async function schneideFoto(pfad: string, massstab: number): Promise<Ausschnitt> {
  const bild = await ladeBild(pfad, massstab, '#000000');
  const maske = erweitere(await leseUmriss(pfad, massstab, bild), -SICHERHEIT);
  return { bild: gleicheLichtAus(bild, maske), maske };
}

/** Weiche Deckkraft an der Schnittkante, positiv innen. */
export function deckkraft(maske: Maske): Float64Array {
  const innen = abstand(umkehren(maske));
  const aussen = abstand(maske);
  return innen.map((weite, i) => Math.min(1, Math.max(0, weite - (aussen[i] ?? 0) + 0.5)));
}
