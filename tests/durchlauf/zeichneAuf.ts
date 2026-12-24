import { writeFileSync } from 'node:fs';
import type { Aufzeichnung } from '../../src/spiel/kern/aufzeichnung.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { allesFinden, KOENNER, nurDurch } from './etappen.ts';
import type { Etappe } from './etappen.ts';
import { liesLevel, NUMMERN } from './karten.ts';
import { neuePartie, tausche } from './partie.ts';
import type { Partie } from './partie.ts';
import { sucheWeg } from './suche.ts';

function zeichneAuf(level: Level, plan: readonly Etappe[], beginn: Partie): Aufzeichnung {
  const aufzeichnung: Aufzeichnung[number][] = [];
  let partie = beginn;
  for (const etappe of plan) {
    // Beim Umweg über einen Schalter oder Zauber ist manches schon nebenbei erreicht
    if (etappe.erreicht(partie) && partie.figur.koerper.amBoden) {
      continue;
    }
    if (partie.figur.koerper.kennung !== etappe.mit && !etappe.erreicht(partie)) {
      partie = tausche(level, partie, etappe.mit);
      aufzeichnung.push(etappe.mit);
    }
    const ergebnis = sucheWeg(level, partie, etappe);
    if (ergebnis === undefined) {
      throw new Error(`Kein Weg zu x = ${etappe.x}, y = ${etappe.y} mit ${etappe.mit}`);
    }
    partie = ergebnis.partie;
    aufzeichnung.push(...ergebnis.weg);
  }
  return aufzeichnung;
}

/** Ohne Angabe alle Level, sonst nur die genannten: `pnpm durchlauf 3 4`. */
const gewaehlt = process.argv.slice(2).map(Number);
for (const nummer of gewaehlt.length > 0 ? gewaehlt : NUMMERN) {
  const level = liesLevel(nummer);
  const bekannte = nummer === 1 ? [] : KOENNER;
  for (const [name, plan] of [
    [level.team.length > 0 ? 'mit-team' : 'nur-startfigur', nurDurch(level)],
    ['alles-gefunden', allesFinden(nummer, level)],
  ] as const) {
    const ziel = new URL(`../../karten/durchlauf/level${nummer}-${name}.json`, import.meta.url);
    const aufzeichnung = zeichneAuf(level, plan, neuePartie(level, bekannte));
    writeFileSync(ziel, `${JSON.stringify(aufzeichnung)}\n`);
  }
}
