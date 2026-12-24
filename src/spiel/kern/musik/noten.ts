const GRUNDTON_HZ = 261.63;
const OKTAVE = 12;
const STUFEN = 7;

/** Tonleitern als Halbtonschritte über dem Grundton. */
const SKALEN = {
  dur: [0, 2, 4, 5, 7, 9, 11],
  moll: [0, 2, 3, 5, 7, 8, 10],
  /** Moll mit hohem siebten Ton, klingt nach Burg und Tango. */
  harmonisch: [0, 2, 3, 5, 7, 8, 11],
  dorisch: [0, 2, 3, 5, 7, 9, 10],
  mixolydisch: [0, 2, 4, 5, 7, 9, 10],
  /** Dur mit hohem vierten Ton, klingt schwebend. */
  lydisch: [0, 2, 4, 6, 7, 9, 11],
} as const;

export type Skala = keyof typeof SKALEN;

export interface Note {
  /** Stufe der Tonleiter ab 1; `undefined` ist eine Pause. */
  readonly stufe: number | undefined;
  readonly achtel: number;
}

export function frequenz(ton: number): number {
  return GRUNDTON_HZ * 2 ** (ton / OKTAVE);
}

/** Halbtöne über dem Grundton. Stufe 8 ist die 1 eine Oktave höher, Stufe 0 die 7 darunter. */
export function halbtoene(stufe: number, skala: Skala): number {
  const oktave = Math.floor((stufe - 1) / STUFEN);
  return (SKALEN[skala][stufe - 1 - oktave * STUFEN] ?? 0) + oktave * OKTAVE;
}

function leseNote(text: string): Note {
  const [, ziffer = '-', lage = '', achtel = '1'] = /^(\d|-)([',])?(?::(\d))?$/u.exec(text) ?? [];
  const versatz = lage === ',' ? -STUFEN : lage === '' ? 0 : STUFEN;
  return {
    stufe: ziffer === '-' ? undefined : Number(ziffer) + versatz,
    achtel: Number(achtel),
  };
}

/**
 * Liest Takte in Kurzschrift: `5:2` ist die fünfte Stufe zwei Achtel lang, `1'` eine Oktave höher,
 * `7,` eine tiefer, `-` eine Pause. Zwischen Takten steht `|`.
 */
export function leseTakte(text: string): Note[][] {
  return text.split('|').map((takt) => takt.trim().split(/\s+/u).map(leseNote));
}
