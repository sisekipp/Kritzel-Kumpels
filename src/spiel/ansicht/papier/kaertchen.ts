import { erzeugeZufall } from '../../kern/zufall.ts';
import { klebeBand } from './bastelteile.ts';
import { stern } from './fundsachen.ts';
import { legePappe, rechteck, vieleck } from './papier.ts';
import { RAND } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

export const KAERTCHEN = { breite: 460, hoehe: 520 } as const;

/** Aufgestelltes Kärtchen aus hellem Karton, auf dem die Figuren zu Hause sind. */
export function maleKaertchen(stift: Stift): void {
  const { breite, hoehe } = KAERTCHEN;
  const zufall = erzeugeZufall(24);
  const stuetze = vieleck(
    [RAND + breite * 0.7, RAND + 60],
    [RAND + breite + 34, RAND + hoehe],
    [RAND + breite * 0.7, RAND + hoehe],
  );
  const rahmen = { x: RAND, y: RAND, breite, hoehe };
  legePappe(stift, { pfad: stuetze, rahmen, farbe: '#b98a58', dicke: 4, zufall });
  legePappe(stift, { pfad: rechteck(rahmen, 16), rahmen, farbe: '#fff6df', dicke: 8, zufall });
  stift.strokeStyle = '#e4505a';
  stift.lineWidth = 7;
  stift.setLineDash([22, 14]);
  stift.stroke(
    rechteck({ x: RAND + 18, y: RAND + 18, breite: breite - 36, hoehe: hoehe - 36 }, 10),
  );
  stift.setLineDash([]);
  const farben = ['#f59b32', '#57b95d', '#3d94d6', '#9a62c4'];
  farben.forEach((farbe, i) => {
    stift.fillStyle = farbe;
    stift.fill(stern(RAND + 60 + i * 113, RAND + 54, 17));
  });
  for (const [x, winkel] of [
    [RAND - 8, -0.6],
    [RAND + breite - 78, 0.6],
  ] as const) {
    klebeBand(stift, { x, y: RAND + 22, laenge: 92, winkel, farbe: '#4fb3d9' }, zufall);
  }
}
