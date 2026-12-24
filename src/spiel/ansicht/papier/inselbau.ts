import type { Punkt } from '../../kern/welt.ts';
import type { Weltbild } from './welten/weltbild.ts';
import type { Stift } from './zeichenblatt.ts';

export type Teil = Punkt & { readonly stelle: (stift: Stift, x: number, y: number) => void };

/** Aus der Ferne: in gewohnter Größe um den Fußpunkt gemalt und dann verkleinert. */
export const kleiner =
  (mass: number, male: (stift: Stift) => void): Teil['stelle'] =>
  (stift, x, y) => {
    stift.save();
    stift.translate(x, y);
    stift.scale(mass, mass);
    male(stift);
    stift.restore();
  };

/** Setzt ein Dekoteil aus einem Level auf die Karte, den Fuß auf den Boden. */
export const wieIn = ({ deko }: Weltbild, name: string, mass: number): Teil['stelle'] =>
  kleiner(mass, (stift) => {
    const teil = deko[name];
    if (teil !== undefined) {
      stift.translate(-teil.masse.breite / 2, -teil.masse.hoehe);
      teil.male(stift);
    }
  });
