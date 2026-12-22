import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { klebeBand, maleWellkante, rundung } from './bastelteile.ts';
import { legePappe, rechteck, streueFasern, vieleck, wirfSchatten } from './papier.ts';
import type { Rahmen } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

const BUNT = ['#e4505a', '#f59b32', '#ffd043', '#57b95d', '#3d94d6', '#9a62c4'] as const;

function stelleBecher(stift: Stift, x: number, y: number, farbe: string): void {
  const [breite, hoehe] = [104, 92];
  const mantel = vieleck([x - 36, y], [x + 36, y], [x + 52, y + hoehe], [x - 52, y + hoehe]);
  const rahmen = { x: x - 52, y, breite, hoehe: hoehe + 8 };
  wirfSchatten(stift, mantel, 6);
  stift.save();
  stift.fillStyle = farbe;
  stift.fill(mantel);
  streueFasern(stift, mantel, erzeugeZufall(Math.round(y)), rahmen);
  stift.clip(mantel);
  stift.fillStyle = 'rgb(255 255 255 / 80%)';
  for (const [dx, dy] of [
    [-24, 30],
    [6, 52],
    [30, 26],
    [-34, 68],
    [34, 72],
  ] as const) {
    stift.beginPath();
    stift.arc(x + dx, y + dy, 8, 0, 2 * Math.PI);
    stift.fill();
  }
  rundung(stift, rahmen);
  stift.restore();
  stift.fillStyle = '#fffdf5';
  stift.fill(rechteck({ x: x - 55, y: y + hoehe - 6, breite: 110, hoehe: 11 }, 6));
}

/** Turm aus umgedrehten Pappbechern, der Boden liegt bei y = hoehe. */
export function stapleBecher(stift: Stift, hoehe: number): void {
  stelleBecher(stift, 68, hoehe - 104, BUNT[4]);
  stelleBecher(stift, 176, hoehe - 104, BUNT[2]);
  stelleBecher(stift, 122, hoehe - 200, BUNT[0]);
}

/** Zaun aus aufgestellten Buntstiften mit einer Schnur quer darüber. */
export function stelleStiftzaun(
  stift: Stift,
  { breite, hoehe }: Pick<Rahmen, 'breite' | 'hoehe'>,
): void {
  const zufall = erzeugeZufall(5);
  const dicke = 34;
  for (let i = 0; i * (dicke + 9) + dicke < breite - 10; i += 1) {
    const [x, oben] = [8 + i * (dicke + 9), zwischen(zufall, 6, 26)];
    const farbe = BUNT[i % BUNT.length] ?? BUNT[0];
    const schaft = rechteck({ x, y: oben + 40, breite: dicke, hoehe: hoehe - oben - 40 }, 1);
    wirfSchatten(stift, schaft, 5);
    stift.fillStyle = '#efcf9f';
    stift.fill(vieleck([x, oben + 44], [x + dicke / 2, oben], [x + dicke, oben + 44]));
    stift.fillStyle = farbe;
    stift.fill(
      vieleck([x + dicke * 0.33, oben + 15], [x + dicke / 2, oben], [x + dicke * 0.67, oben + 15]),
    );
    stift.fill(schaft);
    stift.fillStyle = 'rgb(255 255 255 / 30%)';
    stift.fillRect(x + dicke * 0.3, oben + 40, dicke * 0.2, hoehe);
    rundung(stift, { x, y: oben + 40, breite: dicke, hoehe: hoehe - oben - 40 });
  }
  stift.strokeStyle = '#fff6e0';
  stift.lineWidth = 6;
  stift.beginPath();
  stift.moveTo(4, hoehe * 0.6);
  stift.quadraticCurveTo(breite / 2, hoehe * 0.7, breite - 14, hoehe * 0.58);
  stift.stroke();
}

/** Karton, auf dem eine Figur stehen kann. */
export function stelleKiste(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const zufall = erzeugeZufall(9);
  const front = { x, y: y + 20, breite: breite - 26, hoehe: hoehe - 20 };
  const deckel = vieleck([x, y + 20], [x + 26, y], [x + breite, y], [x + breite - 26, y + 20]);
  const seite = vieleck(
    [x + breite - 26, y + 20],
    [x + breite, y],
    [x + breite, y + hoehe - 20],
    [x + breite - 26, y + hoehe],
  );
  legePappe(stift, {
    pfad: seite,
    rahmen: { x, y, breite, hoehe },
    farbe: '#a9773f',
    dicke: 2,
    zufall,
  });
  legePappe(stift, { pfad: rechteck(front), rahmen: front, farbe: '#d3a060', dicke: 2, zufall });
  legePappe(stift, {
    pfad: deckel,
    rahmen: { x, y, breite, hoehe: 24 },
    farbe: '#ecc48c',
    dicke: 1,
    zufall,
  });
  maleWellkante(stift, { x, y: y + 20, breite: breite - 26, hoehe: 12 });
  klebeBand(
    stift,
    { x: x + 14, y: y + hoehe * 0.58, laenge: breite - 58, winkel: -0.06, farbe: '#ef6f7b' },
    zufall,
  );
}
