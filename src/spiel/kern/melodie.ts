/** Ein Ton: Halbtonschritte über dem Grundton (oder Pause) und Länge in Achteln. */
export type Ton = readonly [hoehe: number | undefined, achtel: number];

export const ACHTEL_S = 0.19;
const GRUNDTON_HZ = 261.63;

/** Eigene kleine Hüpfmelodie, eigens für dieses Spiel geschrieben. Acht Takte zu je acht Achteln. */
export const MELODIE: readonly Ton[] = [
  ...([
    [4, 1],
    [undefined, 1],
    [7, 1],
    [9, 1],
    [7, 2],
    [2, 2],
  ] as const),
  ...([
    [0, 1],
    [2, 1],
    [4, 1],
    [undefined, 1],
    [-3, 2],
    [undefined, 2],
  ] as const),
  ...([
    [5, 1],
    [undefined, 1],
    [9, 1],
    [12, 1],
    [9, 2],
    [5, 2],
  ] as const),
  ...([
    [7, 3],
    [4, 1],
    [2, 2],
    [undefined, 2],
  ] as const),
  ...([
    [12, 1],
    [undefined, 1],
    [11, 1],
    [9, 1],
    [7, 2],
    [4, 2],
  ] as const),
  ...([
    [5, 1],
    [7, 1],
    [9, 1],
    [undefined, 1],
    [2, 2],
    [undefined, 2],
  ] as const),
  ...([
    [7, 1],
    [5, 1],
    [4, 1],
    [2, 1],
    [-1, 2],
    [2, 2],
  ] as const),
  ...([
    [0, 3],
    [7, 1],
    [0, 2],
    [undefined, 2],
  ] as const),
];

/** Ein Basston je halbem Takt. */
export const BASS: readonly Ton[] = (
  [-12, -5, -15, -8, -7, -12, -5, -17, -12, -8, -10, -5, -5, -13, -12, -12] as const
).map((hoehe) => [hoehe, 4] as const);

export function frequenz(hoehe: number): number {
  return GRUNDTON_HZ * 2 ** (hoehe / 12);
}

export interface Einsatz {
  readonly frequenz: number;
  readonly beginnS: number;
  readonly dauerS: number;
}

/** Rechnet eine Stimme in Einsatzzeiten um; Pausen fallen weg. */
export function legeZeitenFest(stimme: readonly Ton[]): Einsatz[] {
  let achtel = 0;
  return stimme.flatMap(([hoehe, laenge]) => {
    const beginnS = achtel * ACHTEL_S;
    achtel += laenge;
    return hoehe === undefined
      ? []
      : [{ frequenz: frequenz(hoehe), beginnS, dauerS: laenge * ACHTEL_S }];
  });
}

export function laengeS(stimme: readonly Ton[]): number {
  return stimme.reduce((summe, [, achtel]) => summe + achtel, 0) * ACHTEL_S;
}
