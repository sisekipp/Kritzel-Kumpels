import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Alles, was ein Gerät höchstens laden muss, siehe design.md, Budgets. */
const HOECHSTENS_MB = 12;
const BYTES_JE_MB = 1_000_000;
const AUSLIEFERUNG = new URL('../.cloudflare/output/v1/workers/default/assets/', import.meta.url);

const dateien = readdirSync(AUSLIEFERUNG, { recursive: true, withFileTypes: true })
  .filter((eintrag) => eintrag.isFile())
  .map(({ name, parentPath }) => ({ name, bytes: statSync(`${parentPath}/${name}`).size }));
const megabyte = dateien.reduce((summe, { bytes }) => summe + bytes, 0) / BYTES_JE_MB;
const ergebnis = `Download: ${megabyte.toFixed(2)} MB von höchstens ${HOECHSTENS_MB} MB`;

if (dateien.length === 0 || megabyte > HOECHSTENS_MB) {
  process.stderr.write(`${ergebnis}: überschritten oder leer in ${fileURLToPath(AUSLIEFERUNG)}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`${ergebnis}\n`);
}
