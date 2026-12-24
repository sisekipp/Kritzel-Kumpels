import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';
import { beschreibe, druckeBogen, ordneAn } from './bogen.ts';
import type { Teil } from './bogen.ts';
import { ladeGelenke } from './gelenke.ts';
import { baueGliederbogen } from './gliederbogen.ts';
import { druckeSymbole } from './symbole.ts';
import { klebeAufPappe, UEBERFEIN } from './papierfigur.ts';
import { schneideFoto, schneideZeichnung } from './zuschnitt.ts';
import type { Ausschnitt } from './bild.ts';

/**
 * Schneidet alle Zeichnungen aus `zeichnungen/` aus und legt sie auf den Bogen,
 * den das Spiel lädt. Nur nötig, wenn sich eine Zeichnung ändert.
 */
const ZEICHNUNGEN = 'zeichnungen';
const ZIEL = join(ZEICHNUNGEN, 'bogen');
/** Die Startfigur steht auch auf dem App-Symbol. */
const SYMBOLFIGUR = 'original1';
const SYMBOLE = join('public', 'symbole');
const SCAN = 0.275 * UEBERFEIN;
const FOTO = 0.24 * UEBERFEIN;

async function bereiteAuf(
  ordner: string,
  schneide: (pfad: string) => Promise<Ausschnitt>,
): Promise<Teil[]> {
  const dateien = (await readdir(join(ZEICHNUNGEN, ordner))).filter((datei) =>
    datei.endsWith('.jpg'),
  );
  return Promise.all(
    dateien.map(async (datei) => {
      const bild = await klebeAufPappe(await schneide(join(ZEICHNUNGEN, ordner, datei)));
      const { width, height } = await sharp(bild).metadata();
      return { name: basename(datei, extname(datei)), bild, breite: width, hoehe: height };
    }),
  );
}

const zeichnungen = await bereiteAuf('figuren', (pfad) => schneideZeichnung(pfad, SCAN));
const fotos = await bereiteAuf('fotos', (pfad) => schneideFoto(pfad, FOTO));
const plaetze = ordneAn([...zeichnungen, ...fotos]);
await mkdir(ZIEL, { recursive: true });
await writeFile(join(ZIEL, 'figuren.json'), beschreibe(plaetze));
await druckeBogen(plaetze, join(ZIEL, 'figuren.webp'));
const glieder = await baueGliederbogen(
  [...zeichnungen, ...fotos],
  await ladeGelenke(join(ZEICHNUNGEN, 'gelenke.json')),
);
await writeFile(join(ZIEL, 'glieder.json'), glieder.beschreibung);
await druckeBogen(glieder.plaetze, join(ZIEL, 'glieder.webp'));
const symbolfigur = fotos.find(({ name }) => name === SYMBOLFIGUR);
if (symbolfigur === undefined) {
  throw new Error(`Für die App-Symbole fehlt ${SYMBOLFIGUR}`);
}
await druckeSymbole(symbolfigur, SYMBOLE);
process.stdout.write(`${plaetze.length} Figuren in ${ZIEL}\n`);
