import type { Stift } from './zeichenblatt.ts';

/** Weicher runder Bausch für Papierstaub und Pupswolken; die Farbe kommt erst beim Zeichnen dazu. */
export function maleBausch(stift: Stift, groesse: number): void {
  const mitte = groesse / 2;
  for (const [dx, dy, anteil] of [
    [0, 0, 0.36],
    [-0.16, 0.08, 0.27],
    [0.18, 0.04, 0.27],
    [0.02, -0.16, 0.26],
  ] as const) {
    const [x, y, radius] = [mitte + dx * groesse, mitte + dy * groesse, anteil * groesse];
    const weich = stift.createRadialGradient(x, y, 0, x, y, radius);
    weich.addColorStop(0, 'rgb(255 255 255 / 95%)');
    weich.addColorStop(0.65, 'rgb(255 255 255 / 80%)');
    weich.addColorStop(1, 'rgb(255 255 255 / 0%)');
    stift.fillStyle = weich;
    stift.fillRect(0, 0, groesse, groesse);
  }
}

/** Geschwungener Strich, mit dem der Wind sichtbar wird. */
export function maleWindstrich(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
): void {
  stift.strokeStyle = 'rgb(255 255 255 / 85%)';
  stift.lineWidth = 7;
  stift.beginPath();
  stift.moveTo(8, hoehe * 0.7);
  stift.bezierCurveTo(breite * 0.3, hoehe * 0.35, breite * 0.55, hoehe, breite * 0.8, hoehe * 0.55);
  stift.bezierCurveTo(breite, hoehe * 0.2, breite * 0.86, 0, breite * 0.77, hoehe * 0.3);
  stift.stroke();
}
