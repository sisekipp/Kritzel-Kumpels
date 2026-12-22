import type Phaser from 'phaser';
import bogenbild from '../../../zeichnungen/bogen/figuren.webp';
import bogenlage from '../../../zeichnungen/bogen/figuren.json';

export const FIGURENBOGEN = 'figuren';

/** Die Startfigur mit der roten Mütze steht vorne, danach folgt die zweite Spielfigur. */
const FIGUREN: readonly string[] = `
  original1 pupsmann superhund pirat kaktus taxifahrer koenig alien schneemann
  original2 zauberer bananenmann astronaut dackel ritter gassihund rockstar taucher
  original3 roboter oma feuerwehrmann eisesser vampir weihnachtsmann hotdoghund fussballer
  original4 pizzabote schlafwandler klopapiermann koch polizist tierarzt muellmann youtuber
  spaghettimann gassigeher bauarbeiter fastfood
`
  .trim()
  .split(/\s+/);

export const FIGURENANZAHL = FIGUREN.length;

export function figurbild(nummer: number): string {
  return FIGUREN[nummer % FIGURENANZAHL] ?? '';
}

/** Mit Schrift oder Zahl darauf schaut eine zuschauende Figur immer nach rechts, sonst steht sie verkehrt. */
export function traegtSchrift(nummer: number): boolean {
  return ['taxifahrer', 'fussballer'].includes(figurbild(nummer));
}

/** Alle Zeichnungen liegen auf einem Bogen, damit sie in einem Aufruf gezeichnet werden. */
export function ladeFigurenbogen(lader: Phaser.Loader.LoaderPlugin): void {
  lader.atlas(FIGURENBOGEN, bogenbild, bogenlage);
}
