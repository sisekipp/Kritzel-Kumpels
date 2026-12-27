import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import type { Brettmaler } from './bretter/masse.ts';
import { block, klebe, oval, strich } from './formen.ts';
import { legePappe, rechteck } from './papier.ts';
import { RAND } from './pappteile.ts';
import type { Groesse } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

/** Ein Brett dieser Welt mit Rissen, das nicht lange hält. */
export function maleBroeselbrett(stift: Stift, groesse: Groesse, brett: Brettmaler): void {
  const { breite, hoehe } = groesse;
  const zufall = erzeugeZufall(breite + 1);
  brett(stift, groesse);
  for (let x = 16; x < breite - 10; x += 26) {
    const mitte = [RAND + x + zwischen(zufall, -8, 8), RAND + hoehe * 0.5] as const;
    strich(stift, ['rgb(60 35 25 / 80%)', 3], [RAND + x, RAND + 2], mitte, [
      RAND + x + 5,
      RAND + hoehe - 2,
    ]);
  }
}

/** Ein Brett dieser Welt mit Schild und Rollen: Es fährt. */
export function maleFahrbrett(stift: Stift, groesse: Groesse, brett: Brettmaler): void {
  const { breite, hoehe } = groesse;
  for (const x of [RAND + 26, RAND + breite - 26]) {
    klebe(stift, oval([x, RAND + hoehe], 13, 13), '#4b5a7a', 3);
  }
  brett(stift, groesse);
  klebe(stift, block([RAND + breite / 2 - 48, RAND + 1], 96, hoehe - 2, 11), '#5bb8d6', 2);
  for (const seite of [-1, 1]) {
    const x = RAND + breite / 2 + seite * 26;
    const [vorne, y] = [x + seite * 16, RAND + hoehe / 2];
    strich(stift, ['#fffaf0', 5], [x, y - 8], [vorne, y], [x, y + 8]);
  }
}

/** Nur mit Zauber fest: ein Brett aus Regenbogenpapier. */
export function maleZauberbrett(stift: Stift, { breite, hoehe }: Groesse): void {
  const rahmen = { x: RAND, y: RAND, breite, hoehe };
  const pfad = rechteck(rahmen, 12);
  legePappe(stift, { pfad, rahmen, farbe: '#ffffff', dicke: 3, zufall: erzeugeZufall(8) });
  const bogen = stift.createLinearGradient(RAND, 0, RAND + breite, 0);
  ['#ff8a92', '#ffc27a', '#fff09a', '#9ce0a0', '#8fc9f0', '#caa0ea'].forEach((farbe, i) =>
    bogen.addColorStop(i / 5, farbe),
  );
  stift.fillStyle = bogen;
  stift.fill(pfad);
}

/** Glatte Eisfläche; das Bild wiederholt sich zur Seite. */
export function maleEis(stift: Stift, { breite, hoehe }: Groesse): void {
  stift.fillStyle = '#a5dcf5';
  stift.fillRect(0, 0, breite, hoehe);
  stift.fillStyle = '#f2fcff';
  stift.fillRect(0, 0, breite, 6);
  for (let x = 14; x < breite; x += 50) {
    strich(stift, ['rgb(255 255 255 / 80%)', 5], [x, hoehe - 8], [x + 20, 14]);
  }
}

/** Laufband mit Pfeilen nach rechts, ebenfalls zum Aneinanderreihen. */
export function maleLaufband(stift: Stift, { breite, hoehe }: Groesse): void {
  stift.fillStyle = '#3f465c';
  stift.fillRect(0, 0, breite, hoehe);
  stift.fillStyle = '#6d7690';
  stift.fillRect(0, 0, breite, 5);
  for (let x = 12; x < breite; x += 50) {
    const mitte = hoehe / 2 + 2;
    strich(stift, ['#ffd043', 6], [x, mitte - 9], [x + 13, mitte], [x, mitte + 9]);
  }
}

/** Weiche Lichtsäule: an den Seiten und oben durchsichtig. */
export function maleSaeule(stift: Stift, { breite, hoehe }: Groesse): void {
  const quer = stift.createLinearGradient(0, 0, breite, 0);
  quer.addColorStop(0, 'rgb(255 255 255 / 0%)');
  quer.addColorStop(0.5, 'rgb(255 255 255 / 60%)');
  quer.addColorStop(1, 'rgb(255 255 255 / 0%)');
  stift.fillStyle = quer;
  stift.fillRect(0, 0, breite, hoehe);
}
