import type { Stueck } from './stueck.ts';

type Kurzform = readonly [
  titel: string,
  machart: Pick<Stueck, 'tempo' | 'tonart' | 'skala' | 'klang' | 'begleitung'>,
  akkorde: Stueck['akkorde'],
  melodie: string,
];

/** Ein Lied, wie es in den Liederbüchern steht: Titel, Machart, Akkorde, Melodie. */
export const lied = ([titel, machart, akkorde, melodie]: Kurzform): Stueck => ({
  titel,
  ...machart,
  akkorde,
  melodie,
});
