import type Phaser from 'phaser';
import { BODENLINIE } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import { WELTHOEHE } from '../kern/leinwand.ts';
import type { Kasten } from '../kern/welt.ts';
import { BODENSCHATTEN, HINTERGRUND, REQUISITEN } from './bilder.ts';
import {
  ABGRUND,
  BAUM,
  brettbild,
  huegelbild,
  istWolke,
  kartonbild,
  KAERTCHENBILD,
  REISSZWECKEN,
  SCHNITTKANTE,
} from './levelbilder.ts';
import { RAND } from './papier/pappteile.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const BODENBILD = HINTERGRUND.find(({ name }) => name === 'boden');
/** Alles außer dem Boden, der im Level Lücken hat und deshalb aus einzelnen Stücken besteht. */
export const FERNE = HINTERGRUND.filter((ebene) => ebene !== BODENBILD);
/** So weit steht die Kulisse hinter der Linie, auf der die Figur läuft. */
const HINTEN = 56;
const WOLKENRAND = 14;
const ABGRUNDKANTE = 764;

/** Setzt ein gemaltes Bild mit der linken oberen Ecke an eine Stelle im Level. */
export function stelle(
  szene: Phaser.Scene,
  name: string,
  { links, oben }: { links: number; oben: number },
): Phaser.GameObjects.Image {
  return szene.add
    .image(links - RAND, BODENLINIE - oben - RAND, name)
    .setOrigin(0)
    .setScale(1 / FEINHEIT);
}

function legeBoden(szene: Phaser.Scene, { links, rechts }: Kasten): void {
  if (BODENBILD === undefined) {
    return;
  }
  const { name, oben, hoehe } = BODENBILD;
  szene.add
    .tileSprite(links, oben + 1, rechts - links, hoehe - 1, name)
    .setOrigin(0)
    .setTileScale(1 / FEINHEIT)
    .setTilePosition(links * FEINHEIT, FEINHEIT);
  const kanteOben = BODENLINIE - 60;
  for (const [x, richtung] of [
    [rechts, 1],
    [links, -1],
  ] as const) {
    szene.add
      .image(x, kanteOben, SCHNITTKANTE)
      .setOrigin(1, 0)
      .setScale(richtung / FEINHEIT, 1 / FEINHEIT);
  }
}

/** Ohne diesen Schatten schiene in den Lücken der helle Himmel durch. */
function legeAbgruende(szene: Phaser.Scene, boden: readonly Kasten[]): void {
  boden.forEach(({ rechts }, i) => {
    const naechstes = boden[i + 1];
    if (naechstes !== undefined) {
      szene.add
        .image(rechts, ABGRUNDKANTE, ABGRUND)
        .setOrigin(0)
        .setDisplaySize(naechstes.links - rechts, WELTHOEHE - ABGRUNDKANTE);
    }
  });
}

function stelleDeko(szene: Phaser.Scene, { bild, x, y }: Level['deko'][number]): void {
  const fuss = BODENLINIE - y - HINTEN;
  const breite = bild === 'zaun' || bild === 'becher' ? REQUISITEN[bild].breite : 210;
  szene.add.image(x + 10, fuss, BODENSCHATTEN).setDisplaySize(breite * 1.15, 46);
  szene.add
    .image(x, fuss + 6, bild === 'baum' ? BAUM : bild)
    .setOrigin(0.5, 1)
    .setScale(1 / FEINHEIT);
}

function legeLinien(szene: Phaser.Scene, { welt }: Level): void {
  for (const linie of welt.linien) {
    const links = linie[0]?.x ?? 0;
    const breite = (linie.at(-1)?.x ?? 0) - links;
    const hoch = Math.max(...linie.map(({ y }) => y));
    if (linie.length > 2) {
      stelle(szene, huegelbild(links), { links, oben: hoch });
    } else {
      const oben = istWolke(breite) ? hoch + WOLKENRAND : hoch;
      stelle(szene, brettbild(breite), { links, oben });
    }
  }
}

/** Baut alles auf, was sich im Level nie ändert, von hinten nach vorne. */
export function baueLevelAuf(szene: Phaser.Scene, level: Level): void {
  legeAbgruende(szene, level.boden);
  level.boden.forEach((stueck) => legeBoden(szene, stueck));
  level.deko.forEach((teil) => stelleDeko(szene, teil));
  szene.add
    .image(level.ziel.x, BODENLINIE + 4 - HINTEN / 2, KAERTCHENBILD)
    .setOrigin(0.5, 1)
    .setScale(1 / FEINHEIT);
  legeLinien(szene, level);
  for (const { links, rechts, unten, oben } of level.kisten) {
    stelle(szene, kartonbild(rechts - links, oben - unten), { links, oben });
  }
  for (const { links, rechts, oben } of level.gefahren) {
    stelle(szene, `${REISSZWECKEN}-${rechts - links}`, { links, oben });
  }
}
