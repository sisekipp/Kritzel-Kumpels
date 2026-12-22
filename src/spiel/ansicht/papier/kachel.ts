/** Breite, nach der sich alle Landschaftsebenen nahtlos wiederholen. */
export const KACHELBREITE = 1360;
const SCHRITT = 8;

export interface Welle {
  readonly mitte: number;
  readonly hub: number;
  /** Ganze Zahl, damit Anfang und Ende der Kachel zusammenpassen. */
  readonly wellen: number;
  readonly versatz: number;
}

export function kammhoehe(x: number, { mitte, hub, wellen, versatz }: Welle): number {
  const winkel = (x / KACHELBREITE) * 2 * Math.PI;
  return (
    mitte +
    hub * (0.7 * Math.sin(winkel * wellen + versatz) + 0.3 * Math.sin(winkel * (wellen + 1)))
  );
}

/** Hügelfläche, die über beide Ränder hinausreicht, damit dort kein Umriss sichtbar wird. */
export function huegelpfad(welle: Welle, hoehe: number): Path2D {
  const pfad = new Path2D();
  pfad.moveTo(-40, hoehe + 40);
  for (let x = -40; x <= KACHELBREITE + 40; x += SCHRITT) {
    pfad.lineTo(x, kammhoehe(x, welle));
  }
  pfad.lineTo(KACHELBREITE + 40, hoehe + 40);
  pfad.closePath();
  return pfad;
}

/** Malt etwas zusätzlich um eine Kachel versetzt, damit es über die Naht reicht. */
export function ueberDieNaht(
  stift: CanvasRenderingContext2D,
  male: (stift: CanvasRenderingContext2D) => void,
): void {
  for (const versatz of [-KACHELBREITE, 0, KACHELBREITE]) {
    stift.save();
    stift.translate(versatz, 0);
    male(stift);
    stift.restore();
  }
}
