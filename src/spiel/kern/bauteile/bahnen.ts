import type { Punkt } from '../welt.ts';
import type { Fahrbrett, Fahrt, Riesenrad } from './teile.ts';

/** Weicher Weg hin und zurück: an den Enden langsam, in der Mitte schnell. */
export function unterwegs({ ort, weg, dauer }: Fahrt, uhr: number): Punkt {
  const anteil = (1 - Math.cos((uhr / dauer) * 2 * Math.PI)) / 2;
  return { x: ort.x + weg.x * anteil, y: ort.y + weg.y * anteil };
}

/** Linkes Ende der Oberkante zur Zeit `uhr`, gemessen in Zeitschritten seit Levelbeginn. */
export function ortDesFahrbretts(brett: Fahrbrett, uhr: number): Punkt {
  if (brett.kreis === undefined) {
    return unterwegs(brett, uhr);
  }
  const { radius, versatz } = brett.kreis;
  const winkel = (uhr / brett.dauer + versatz) * 2 * Math.PI;
  return { x: brett.ort.x + Math.sin(winkel) * radius, y: brett.ort.y + Math.cos(winkel) * radius };
}

/** Die Gondeln eines Riesenrads sind Bretter, die im Kreis fahren. */
export function haengeGondeln({
  id,
  mitte,
  radius,
  gondeln,
  breite,
  dauer,
}: Riesenrad): Fahrbrett[] {
  return Array.from({ length: gondeln }, (_, i) => ({
    id: `${id}-${i + 1}`,
    ort: { x: mitte.x - breite / 2, y: mitte.y },
    breite,
    weg: { x: 0, y: 0 },
    dauer,
    kreis: { radius, versatz: i / gondeln },
  }));
}
