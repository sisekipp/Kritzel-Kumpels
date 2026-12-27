import { erzeugeZufall, zwischen } from '../../../kern/zufall.ts';
import { maleWellkante } from '../bastelteile.ts';
import { legePappe, rechteck, wirfSchatten } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Brettmaler } from './masse.ts';

/** Brett aus zwei Lagen Pappe mit farbigem Belag. */
export const pappbrettAus =
  (farbe: string): Brettmaler =>
  (stift, { breite, hoehe }) => {
    const zufall = erzeugeZufall(breite);
    const holz = { x: RAND, y: RAND + 8, breite, hoehe: hoehe - 8 };
    legePappe(stift, {
      pfad: rechteck(holz, 5),
      rahmen: holz,
      farbe: '#d9a566',
      dicke: 5,
      zufall,
    });
    maleWellkante(stift, { x: RAND + 4, y: RAND + 16, breite: breite - 8, hoehe: hoehe - 20 });
    const belag = new Path2D();
    belag.moveTo(RAND - 4, RAND);
    belag.lineTo(RAND + breite + 4, RAND);
    for (let x = breite + 4; x > -4; x -= 13) {
      belag.lineTo(RAND + x, RAND + zwischen(zufall, 12, 21));
      belag.lineTo(RAND + x - 7, RAND + 9);
    }
    belag.closePath();
    wirfSchatten(stift, belag, 3);
    stift.fillStyle = farbe;
    stift.fill(belag);
    stift.fillStyle = 'rgb(255 255 255 / 40%)';
    stift.fillRect(RAND - 2, RAND + 1, breite + 4, 3);
  };
