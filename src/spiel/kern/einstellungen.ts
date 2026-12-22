import { istRaumname } from '../../protokoll/raum.ts';
import type { Stufe } from './leinwand.ts';

const STANDARDDAUER_S = 60;
const MAX_DAUER_S = 1800;

export interface Einstellungen {
  readonly messung: boolean;
  readonly dauerSekunden: number;
  readonly stufe: Stufe;
  readonly raum: string | undefined;
}

const STUFEN = new Map<string | null, Stufe>([
  ['2', 2],
  ['3', 3],
  ['4', 4],
]);

function leseDauer(text: string | null): number {
  const dauer = Number(text);
  return dauer > 0 && dauer <= MAX_DAUER_S ? dauer : STANDARDDAUER_S;
}

/** Liest die Adresszeile, z. B. `?messung=1&raum=wohnzimmer&stufe=3`. Ungültiges wird übergangen. */
export function leseEinstellungen(adresszusatz: string): Einstellungen {
  const werte = new URLSearchParams(adresszusatz);
  const raum = werte.get('raum') ?? '';
  return {
    messung: werte.get('messung') === '1',
    dauerSekunden: leseDauer(werte.get('dauer')),
    stufe: STUFEN.get(werte.get('stufe')) ?? 1,
    raum: istRaumname(raum) ? raum : undefined,
  };
}
