import type Phaser from 'phaser';
import { BODENLINIE } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import type { Kasten } from '../kern/welt.ts';
import { legeAbgruende } from './abgruende.ts';
import { BODENSCHATTEN } from './bilder.ts';
import {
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

/** So hoch ist das Stück Pappe unter dem Rasen, das sich nach unten stapeln lässt. */
const SOCKEL = 88;
const SOCKELRAND = 4;

/** Erhöhter Boden steht auf Lagen aus Pappe, sonst schaute man darunter hindurch. */
function legeBoden(szene: Phaser.Scene, kasten: Kasten, ebene: Ebene): void {
  const { links, rechts, oben: hoch } = kasten;
  const { name, hoehe } = ebene;
  const lage = (von: number, bis: number, bildzeile: number, versatz = 0) =>
    szene.add
      .tileSprite(links, von, rechts - links, bis - von, name)
      .setOrigin(0)
      .setTileScale(1 / FEINHEIT)
      .setTilePosition((links + versatz) * FEINHEIT, bildzeile * FEINHEIT);
  const oben = ebene.oben - hoch;
  const ende = oben + hoehe - SOCKELRAND;
  lage(oben + 1, ende, 1);
  for (let y = ende; y < ebene.oben + hoehe; y += SOCKEL) {
    // Versetzt, damit die Klebestreifen nicht genau untereinander sitzen
    lage(y, y + SOCKEL, hoehe - SOCKELRAND - SOCKEL, (y - oben) * 3);
  }
  const kanteOben = BODENLINIE - 60 - hoch;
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
  legeAbgruende(szene, level.boden, weltbild);
  weltbild.ebenen
    .filter(({ name }) => name === BODEN)
    .forEach((ebene) => level.boden.forEach((stueck) => legeBoden(szene, stueck, ebene)));
  level.deko.forEach((teil) => stelleDeko(szene, teil, weltbild));
  szene.add
    .image(level.ziel.x, BODENLINIE - level.ziel.y + 4 - HINTEN / 2, KAERTCHENBILD)
    .setOrigin(0.5, 1)
    .setScale(1 / FEINHEIT);
  legeLinien(szene, level);
  level.kisten.forEach((kiste) => stelle(szene, klotzbild(groesseVon(kiste)), kiste));
  for (const { links, rechts, oben } of level.gefahren) {
    stelle(szene, `${REISSZWECKEN}-${rechts - links}`, { links, oben });
  }
}
