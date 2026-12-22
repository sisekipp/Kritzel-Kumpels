export type Zufall = () => number;

/** Mulberry32: klein, schnell und bei gleicher Saat immer gleich. Nicht für Geheimnisse. */
export function erzeugeZufall(saat: number): Zufall {
  let zustand = saat >>> 0;
  return () => {
    zustand = (zustand + 0x6d_2b_79_f5) >>> 0;
    let wert = Math.imul(zustand ^ (zustand >>> 15), zustand | 1);
    wert ^= wert + Math.imul(wert ^ (wert >>> 7), wert | 61);
    return ((wert ^ (wert >>> 14)) >>> 0) / 0x1_00_00_00_00;
  };
}

export function zwischen(zufall: Zufall, von: number, bis: number): number {
  return von + zufall() * (bis - von);
}
