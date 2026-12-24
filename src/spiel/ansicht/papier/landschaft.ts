import { erzeugeZufall } from '../../kern/zufall.ts';
import { HERBST, LAUBGRUEN, stelleBaum, stelleTanne } from './baum.ts';
import { stelleHaus } from './haus.ts';
import { huegelpfad, KACHELBREITE, kammhoehe, ueberDieNaht } from './kachel.ts';
import type { Welle } from './kachel.ts';
import { legePappe } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

interface Huegel {
  readonly welle: Welle;
  readonly hoehe: number;
  readonly farbe: string;
  readonly saat: number;
  readonly kante?: string;
}

export function stelleHuegel(
  stift: Stift,
  { welle, hoehe, farbe, saat, kante = '#e6cfa6' }: Huegel,
): void {
  legePappe(stift, {
    pfad: huegelpfad(welle, hoehe),
    rahmen: { x: -80, y: 0, breite: KACHELBREITE + 160, hoehe },
    farbe,
    dicke: 9,
    kante,
    zufall: erzeugeZufall(saat),
  });
}

/** Zwei blasse Hügelreihen weit hinten, durch die Unschärfe wie im Foto. */
export function maleFerneHuegel(stift: Stift, hoehe: number): void {
  const hinten = { mitte: 110, hub: 62, wellen: 2, versatz: 1 };
  const vorne = { mitte: 230, hub: 46, wellen: 3, versatz: 0.2 };
  stelleHuegel(stift, { welle: hinten, hoehe, farbe: '#9fd4cf', saat: 21 });
  stelleHuegel(stift, { welle: vorne, hoehe, farbe: '#7cc7a2', saat: 23 });
}

const DORF = { mitte: 330, hub: 34, wellen: 2, versatz: 2.2 };

/** Kleines Dorf im Mittelgrund: Häuser aus Getränkepackungen zwischen Bäumen aus Papprollen. */
export function maleDorf(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, DORF) + 22;
  ueberDieNaht(stift, (versetzt) => {
    stelleTanne(versetzt, { x: 60, y: auf(60), hoehe: 230 });
    stelleHaus(
      versetzt,
      { x: 180, y: auf(260) - 210, breite: 170, hoehe: 210 },
      { wand: '#f7e3c0', seite: '#d9b98a', dach: '#e2595b', band: '#58b7c9' },
    );
    stelleBaum(versetzt, { x: 440, y: auf(440), hoehe: 270, saat: 51 }, LAUBGRUEN);
    stelleTanne(versetzt, { x: 610, y: auf(610), hoehe: 200 });
    stelleHaus(
      versetzt,
      { x: 760, y: auf(840) - 240, breite: 160, hoehe: 240 },
      { wand: '#cfe6f2', seite: '#93b9d1', dach: '#4d79c0', band: '#f4b63f' },
    );
    stelleBaum(versetzt, { x: 1010, y: auf(1010), hoehe: 250, saat: 52 }, HERBST);
    stelleTanne(versetzt, { x: 1170, y: auf(1170), hoehe: 260 });
    stelleBaum(versetzt, { x: 1275, y: auf(1275), hoehe: 200, saat: 53 }, LAUBGRUEN);
  });
  stelleHuegel(stift, { welle: DORF, hoehe, farbe: '#8fcf5f', saat: 22 });
}
