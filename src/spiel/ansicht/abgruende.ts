import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import type { Kasten } from '../kern/welt.ts';
import { ABGRUND } from './levelbilder.ts';
import { GRUNDBLATT, maleGrund } from './papier/abgrund.ts';
import type { Weltbild } from './papier/welten/weltbild.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const ABGRUNDKANTE = 764;
/** Name, Oberkante, Weg je Runde und Dauer: hinten treibt es gegen vorne. */
const LAGEN = [
  { name: 'grund-hinten', oben: 830, weg: -GRUNDBLATT.breite, dauer: 17_000 },
  { name: 'grund-vorne', oben: 862, weg: GRUNDBLATT.breite, dauer: 11_000 },
] as const;

export const grundbilder = ({ grund }: Weltbild) =>
  grund === undefined
    ? []
    : LAGEN.map(({ name }, i) => ({
        name,
        masse: GRUNDBLATT,
        male: (stift: CanvasRenderingContext2D) => maleGrund(stift, grund, i === 0 ? 0 : 1),
      }));

function legeWogen(szene: Phaser.Scene, links: number, breite: number): void {
  for (const { name, oben, weg, dauer } of LAGEN) {
    const lage = szene.add
      .tileSprite(links, oben, breite, WELTHOEHE - oben, name)
      .setOrigin(0)
      .setTileScale(1 / FEINHEIT);
    const treiben = { tilePositionX: weg * FEINHEIT, duration: dauer, repeat: -1 };
    szene.tweens.add({ targets: lage, ...treiben });
    const heben = { y: oben + 7, duration: dauer / 7, yoyo: true, repeat: -1 };
    szene.tweens.add({ targets: lage, ...heben, ease: 'Sine.easeInOut' });
  }
}

/** Ohne den Schatten schiene in den Lücken der helle Himmel durch. */
export function legeAbgruende(
  szene: Phaser.Scene,
  boden: readonly Kasten[],
  { grund }: Weltbild,
): void {
  boden.forEach(({ rechts }, i) => {
    const naechstes = boden[i + 1];
    // Terrassen stoßen aneinander, dort gibt es keine Lücke
    if (naechstes === undefined || naechstes.links <= rechts) {
      return;
    }
    const breite = naechstes.links - rechts;
    szene.add
      .image(rechts, ABGRUNDKANTE, ABGRUND)
      .setOrigin(0)
      .setDisplaySize(breite, WELTHOEHE - ABGRUNDKANTE);
    if (grund !== undefined) {
      legeWogen(szene, rechts, breite);
    }
  });
}
