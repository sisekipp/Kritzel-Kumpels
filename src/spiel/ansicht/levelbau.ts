import type Phaser from 'phaser';
import { BODENLINIE } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import { WELTHOEHE } from '../kern/leinwand.ts';
import type { Kasten } from '../kern/welt.ts';
import { BODENSCHATTEN } from './bilder.ts';
import {
  ABGRUND,
  brettbild,
  dekobild,
  groesseVon,
  huegelbild,
  istWolke,
  KAERTCHENBILD,
  klotzbild,
  REISSZWECKEN,
  SCHNITTKANTE,
} from './levelbilder.ts';
import { RAND } from './papier/pappteile.ts';
import type { Ebene, Weltbild } from './papier/welten/weltbild.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const BODEN = 'boden';
/** Alles außer dem Boden, der im Level Lücken hat und deshalb aus einzelnen Stücken besteht. */
export const findeFerne = ({ ebenen }: Weltbild): Ebene[] =>
  ebenen.filter(({ name }) => name !== BODEN);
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

function legeBoden(szene: Phaser.Scene, { links, rechts }: Kasten, ebene: Ebene): void {
  const { name, oben, hoehe } = ebene;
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

function stelleDeko(
  szene: Phaser.Scene,
  { bild, x, y }: Level['deko'][number],
  { deko }: Weltbild,
): void {
  const fuss = BODENLINIE - y - HINTEN;
  const { masse: { breite } = { breite: 0 }, wiegt = 0 } = deko[bild] ?? {};
  szene.add.image(x + 10, fuss, BODENSCHATTEN).setDisplaySize(breite * 0.9, 42);
  const teil = szene.add
    .image(x, fuss + 6, dekobild(bild))
    .setOrigin(0.5, 1)
    .setScale(1 / FEINHEIT)
    .setRotation(-wiegt);
  if (wiegt > 0) {
    const dauer = 1500 + (x % 700);
    const wind = { rotation: wiegt, duration: dauer, yoyo: true, repeat: -1 };
    szene.tweens.add({ targets: teil, ...wind, ease: 'Sine.easeInOut' });
  }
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
export function baueLevelAuf(szene: Phaser.Scene, level: Level, weltbild: Weltbild): void {
  legeAbgruende(szene, level.boden);
  weltbild.ebenen
    .filter(({ name }) => name === BODEN)
    .forEach((ebene) => level.boden.forEach((stueck) => legeBoden(szene, stueck, ebene)));
  level.deko.forEach((teil) => stelleDeko(szene, teil, weltbild));
  szene.add
    .image(level.ziel.x, BODENLINIE + 4 - HINTEN / 2, KAERTCHENBILD)
    .setOrigin(0.5, 1)
    .setScale(1 / FEINHEIT);
  legeLinien(szene, level);
  level.kisten.forEach((kiste) => stelle(szene, klotzbild(groesseVon(kiste)), kiste));
  for (const { links, rechts, oben } of level.gefahren) {
    stelle(szene, `${REISSZWECKEN}-${rechts - links}`, { links, oben });
  }
}
