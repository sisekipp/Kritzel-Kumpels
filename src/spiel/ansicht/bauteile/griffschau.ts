import type Phaser from 'phaser';
import { ortDesGriffs } from '../../kern/bauteile/griffe.ts';
import type { Ballon, Bauteile, Liane } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { Seil } from '../../kern/seil.ts';
import type { Punkt } from '../../kern/welt.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { FAHRBILD } from './fahrbilder.ts';

type Bild = Phaser.GameObjects.Image;

const GLIEDER = 12;
/** An diesem Knoten halten sich die Figuren fest; darunter baumelt noch ein freies Ende. */
const GRIFFKNOTEN = 10;
/** Etwas länger als der gerade Weg, damit sich die Liane beim Schwingen biegt. */
const ZUGABE = 1.02;
const LIANE = { dick: 15, dunkel: 0x2c_7a_4a, duenn: 8, hell: 0x57_b9_5d } as const;
const BLATTKNOTEN = [2, 4, 5, 7, 8, 11];
/** Hände greifen in die Schnur, nicht an ihr Ende. */
const HANDTIEFE = 16;
const SICHTRAND = 500;
/** Blätterschopf dort, wo die Liane zu schwingen beginnt. */
const KNOTENBLAETTER = [-0.5, 0.35, 2.8, 3.6];

interface Haengende {
  readonly liane: Liane;
  readonly seil: Seil;
  readonly blaetter: readonly Bild[];
}

/** Lianen als weiche Seile und Ballons zum Festhalten. */
export class Griffschau {
  readonly #flattert: boolean;
  readonly #kamera: Phaser.Cameras.Scene2D.Camera;
  readonly #zeichnung: Phaser.GameObjects.Graphics | undefined;
  readonly #lianen: readonly Haengende[];
  readonly #ballons: readonly { ballon: Ballon; bild: Bild }[];

  constructor(szene: Phaser.Scene, { griffe }: Bauteile, flattert: boolean) {
    this.#flattert = flattert;
    this.#kamera = szene.cameras.main;
    const lianen = griffe.filter((griff) => griff.art === 'liane');
    this.#zeichnung = lianen.length > 0 ? szene.add.graphics() : undefined;
    this.#lianen = lianen.map((liane) => ({
      liane,
      seil: new Seil(liane.ort, (liane.laenge * ZUGABE * GLIEDER) / GRIFFKNOTEN, GLIEDER),
      blaetter: BLATTKNOTEN.map((_, i) =>
        szene.add
          .image(0, 0, FAHRBILD.blatt)
          .setOrigin(0.06, 0.45)
          .setScale(1 / FEINHEIT, (i % 2 === 0 ? 1 : -1) / FEINHEIT),
      ),
    }));
    this.#ballons = griffe
      .filter((griff) => griff.art === 'ballon')
      .map((ballon) => {
        const bild = szene.add.image(0, 0, FAHRBILD.ballon).setScale(1 / FEINHEIT);
        return { ballon, bild: bild.setOrigin(0.5, 1 - HANDTIEFE / bild.displayHeight) };
      });
    // Oberhalb des Knotens reicht jede Liane bis über den Bildrand hinaus
    for (const { x, y } of lianen.map(({ ort }) => ort)) {
      const oben = BODENLINIE - y;
      szene.add.rectangle(x, oben + 4, LIANE.dick, oben + 60, LIANE.dunkel).setOrigin(0.5, 1);
      szene.add.rectangle(x - 2, oben + 4, LIANE.duenn, oben + 60, LIANE.hell).setOrigin(0.5, 1);
      for (const winkel of KNOTENBLAETTER) {
        szene.add
          .image(x, oben, FAHRBILD.blatt)
          .setOrigin(0.06, 0.45)
          .setScale(1.15 / FEINHEIT)
          .setRotation(winkel);
      }
    }
  }

  zeige(uhr: number, sekunden: number, vergangenS: number): void {
    this.#zeichnung?.clear();
    for (const haengende of this.#lianen) {
      if (this.#istNah(haengende.liane.ort)) {
        this.#zeigeLiane(haengende, uhr, vergangenS);
      }
    }
    for (const { ballon, bild } of this.#ballons) {
      const { x, y } = ortDesGriffs(ballon, uhr);
      const neigung = Math.sin(sekunden * 1.6 + ballon.ort.x) * 0.07;
      const schlag = this.#flattert ? 0.94 + Math.sin(sekunden * 6) * 0.1 : 1;
      bild
        .setPosition(x, BODENLINIE - y)
        .setRotation(neigung)
        .setScale(schlag / FEINHEIT, 1 / FEINHEIT);
    }
  }

  #istNah({ x }: Punkt): boolean {
    const { left, right } = this.#kamera.worldView;
    return x > left - SICHTRAND && x < right + SICHTRAND;
  }

  #zeigeLiane({ liane, seil, blaetter }: Haengende, uhr: number, vergangenS: number): void {
    seil.schwinge(vergangenS, [
      { nummer: 0, ort: liane.ort },
      { nummer: GRIFFKNOTEN, ort: ortDesGriffs(liane, uhr) },
    ]);
    const punkte = seil.punkte.map(({ x, y }) => ({ x, y: BODENLINIE - y }));
    this.#ziehe(LIANE.dick, LIANE.dunkel, punkte, 0);
    this.#ziehe(LIANE.duenn, LIANE.hell, punkte, -2);
    blaetter.forEach((blatt, i) => {
      const nummer = BLATTKNOTEN[i] ?? 0;
      const { x, y } = punkte[nummer] ?? { x: 0, y: 0 };
      const { x: x2, y: y2 } = punkte[nummer - 1] ?? { x, y: y - 1 };
      const seite = i % 2 === 0 ? 0.5 : Math.PI - 0.5;
      blatt.setPosition(x, y).setRotation(Math.atan2(y - y2, x - x2) - Math.PI / 2 + seite);
    });
  }

  #ziehe(breite: number, farbe: number, punkte: readonly Punkt[], versatz: number): void {
    const zeichnung = this.#zeichnung;
    if (zeichnung === undefined) {
      return;
    }
    zeichnung.lineStyle(breite, farbe).beginPath();
    punkte.forEach(({ x, y }) => zeichnung.lineTo(x + versatz, y));
    zeichnung.strokePath();
  }
}
