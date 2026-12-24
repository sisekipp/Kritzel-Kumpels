import type { Einsatz, Instrument } from '../kern/musik/stueck.ts';
import { erzeugeTon, rausche } from './klangerzeuger.ts';

/** Ein Teilton: Wellenform, Vielfaches der Tonhöhe, Lautstärke und Anteil an der Notenlänge. */
type Teilton = readonly [form: OscillatorType, faktor: number, laut: number, dauer: number];

const KLAENGE: Readonly<Record<Exclude<Instrument, 'rassel'>, readonly Teilton[]>> = {
  floete: [
    ['sine', 1, 0.055, 0.95],
    ['triangle', 2, 0.012, 0.8],
  ],
  glocke: [
    ['sine', 1, 0.055, 1.6],
    ['sine', 3.01, 0.016, 0.6],
  ],
  zupf: [
    ['triangle', 1, 0.06, 0.8],
    ['sine', 2, 0.014, 0.4],
  ],
  orgel: [
    ['sine', 1, 0.04, 1],
    ['square', 1, 0.007, 1],
    ['sine', 2, 0.02, 1],
  ],
  blech: [
    ['triangle', 1, 0.042, 0.85],
    ['sawtooth', 1, 0.012, 0.6],
  ],
  bass: [['triangle', 1, 0.075, 0.7]],
  trommel: [['sine', 0.5, 0.2, 1.4]],
};

/** Spielt einen Ton eines Liedes; `start` ist der Beginn der laufenden Runde. */
export function spieleEinsatz(ziel: AudioNode, einsatz: Einsatz, start: number): void {
  const { klang, frequenz, beginnS, dauerS, laut } = einsatz;
  const beginn = start + beginnS;
  if (klang === 'rassel') {
    rausche(ziel, { von: 5200, bis: 7000, dauer: 0.05, laut: laut * 0.12, beginn });
    return;
  }
  for (const [form, faktor, anteil, laenge] of KLAENGE[klang]) {
    const ton = { form, von: frequenz * faktor, dauer: dauerS * laenge, laut: laut * anteil };
    erzeugeTon(ziel, { ...ton, beginn });
  }
}
