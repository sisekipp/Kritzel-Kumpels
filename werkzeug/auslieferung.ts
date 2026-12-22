import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Plugin } from 'vite-plus';

export const DIENST = 'dienst.js';
const PLATZHALTER = 'AUSLIEFERUNG';

/** Cloudflare liefert `index.html` nur unter `/` aus und leitet den Dateinamen dorthin um. */
function alsPfad(datei: string): string {
  return datei === 'index.html' ? '/' : `/${datei}`;
}

/** Trägt in den fertigen Service Worker ein, welche Dateien zu dieser Fassung gehören. */
function trageAuslieferungEin(ordner: string): void {
  const dateien = readdirSync(ordner, { recursive: true, withFileTypes: true })
    .filter((eintrag) => eintrag.isFile() && eintrag.name !== DIENST)
    .map(({ name, parentPath }) => relative(ordner, join(parentPath, name)))
    .sort();
  const pruefwert = createHash('sha256');
  for (const datei of dateien) {
    pruefwert.update(datei).update(readFileSync(join(ordner, datei)));
  }
  const fassung = pruefwert.digest('hex').slice(0, 12);
  const dienst = join(ordner, DIENST);
  const text = readFileSync(dienst, 'utf8');
  if (!text.includes(PLATZHALTER)) {
    throw new Error(`In ${dienst} fehlt der Platz für die Dateiliste`);
  }
  if (/\bimport\b/u.test(text)) {
    throw new Error(`${dienst} lädt Dateien nach; Service Worker und Spiel dürfen nichts teilen`);
  }
  const liste = JSON.stringify({ fassung, dateien: dateien.map(alsPfad) });
  writeFileSync(
    dienst,
    text.replace(PLATZHALTER, () => liste),
  );
}

/** Bauschritt für den Service Worker. Nur der Teil für den Browser hat einen. */
export function auslieferung(): Plugin {
  return {
    name: 'kritzel-kumpels:auslieferung',
    apply: 'build',
    applyToEnvironment: ({ name }) => name === 'client',
    writeBundle: {
      order: 'post',
      sequential: true,
      handler: ({ dir }) => {
        if (dir !== undefined) {
          trageAuslieferungEin(dir);
        }
      },
    },
  };
}
