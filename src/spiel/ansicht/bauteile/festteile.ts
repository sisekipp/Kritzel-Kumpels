import type Phaser from 'phaser';
import type { Bauteile, Trampolin } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import type { Level, Levelzustand } from '../../kern/level.ts';
import type { Punkt } from '../../kern/welt.ts';
import { stelle } from '../levelbau.ts';
import { groesseVon, STERNBILD, stiftbild, ZAUBERSTERN } from '../levelbilder.ts';
import { RAND } from '../papier/pappteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { puddingbild } from './fahrbilder.ts';
import { federbild } from './neubilder.ts';
import { KANONENBLATT, TEILBILD, torbild, trampolinbild } from './bauteilbilder.ts';

type Bild = Phaser.GameObjects.Image;

const GRUPPENFARBE = new Map([
  ['rot', 0xf0_6a_70],
  ['blau', 0x6a_b0_f0],
  ['gruen', 0x7e_d9_86],
]);
const farbeVon = (gruppe: string) => GRUPPENFARBE.get(gruppe) ?? 0xff_ff_ff;
const MASS = 1 / FEINHEIT;
/** Oberkante des gemalten Fußes im Kanonenbild, gemessen von unten. */
const KANONENFUSS = 12 / KANONENBLATT.hoehe;

function trampolinname(teil: Trampolin, breite: number): string {
  if (teil.art === 'tuch') {
    return trampolinbild(breite);
  }
  return teil.art === 'pudding' ? puddingbild(teil) : federbild(teil);
}

/** Alles, was an seinem Platz bleibt, aber auf Berührung antwortet. */
export class Festteile {
  readonly #szene: Phaser.Scene;
  readonly #trampoline: ReadonlyMap<string, Bild>;
  readonly #kanonen: ReadonlyMap<string, Bild>;
  readonly #kisten: ReadonlyMap<string, { bild: Bild; stifte: number; stern: boolean }>;
  readonly #schalter: ReadonlyMap<string, Bild>;
  readonly #tore = new Map<string, Bild>();
  readonly #sterne = new Map<string, { bild: Bild; ort: Punkt }>();
  readonly #zaubersterne: readonly Bild[];

  constructor(szene: Phaser.Scene, { teile }: Level, { geschaltet }: Levelzustand) {
    this.#szene = szene;
    this.#trampoline = this.#stelleTrampoline(teile);
    this.#kanonen = new Map(
      teile.kanonen.map(({ id, tempo, ...ort }) => {
        const bild = this.#stelleHin(ort, TEILBILD.kanone).setOrigin(0.5, 1 - KANONENFUSS);
        return [id, bild.setFlipX(tempo < 0)];
      }),
    );
    this.#kisten = new Map(
      teile.wunderkisten.map(({ id, flaeche, stifte, stern }) => {
        const bild = stelle(szene, TEILBILD.kisteVoll, flaeche);
        return [id, { bild, stifte: stifte.length, stern: stern !== undefined }];
      }),
    );
    this.#schalter = new Map(
      teile.schalter.map(({ gruppe, ...ort }) => {
        const name = geschaltet.has(gruppe) ? TEILBILD.schalterAn : TEILBILD.schalterAus;
        return [gruppe, this.#stelleHin(ort, name).setTint(farbeVon(gruppe))];
      }),
    );
    for (const { gruppe, flaeche } of teile.tore) {
      const bild = stelle(szene, torbild(groesseVon(flaeche)), flaeche);
      this.#tore.set(gruppe, bild.setTint(farbeVon(gruppe)));
    }
    this.#zaubersterne = this.#haengeSterne(teile);
    teile.hinweise.forEach((ort) => this.#stelleHin(ort, TEILBILD.schild));
  }

  /** Lässt die Sterne funkeln. Der Zauberstern ruht, solange er wirkt. */
  zeige(sekunden: number, zaubert: boolean): void {
    for (const { bild, ort } of this.#sterne.values()) {
      bild.y = BODENLINIE - ort.y + Math.sin(sekunden * 2.4 + ort.x) * 8;
      bild.scaleX = MASS * Math.cos(Math.sin(sekunden * 1.6) * 0.9);
    }
    for (const bild of this.#zaubersterne) {
      bild.rotation = sekunden * 1.3;
      bild.setScale(MASS * (1 + Math.sin(sekunden * 5) * 0.09)).setAlpha(zaubert ? 0.25 : 1);
    }
  }

  federe(id: string): void {
    this.#stauche(this.#trampoline.get(id), 0.55);
  }

  schiesse(id: string): void {
    this.#stauche(this.#kanonen.get(id), 0.78);
  }

  stupse(id: string): void {
    const kiste = this.#kisten.get(id)?.bild;
    if (kiste !== undefined && !this.#szene.tweens.isTweening(kiste)) {
      this.#szene.tweens.add({ targets: kiste, y: kiste.y - 22, duration: 90, yoyo: true });
    }
  }

  /** Beim ersten Stoß fliegt der Inhalt heraus. Ergebnis ist der Ort über der Kiste. */
  leere(id: string): Punkt | undefined {
    const kiste = this.#kisten.get(id);
    if (kiste === undefined) {
      return undefined;
    }
    const { bild, stifte, stern } = kiste;
    bild.setTexture(TEILBILD.kisteLeer);
    const ort = { x: bild.x + bild.displayWidth / 2, y: bild.y + RAND };
    const namen = Array.from({ length: stifte }, (_, i) => stiftbild(i));
    (stern ? [...namen, STERNBILD.an] : namen).forEach((name, i, alle) => {
      this.#wirfHoch(name, ort, (i - (alle.length - 1) / 2) * 62);
    });
    return { x: ort.x, y: BODENLINIE - ort.y };
  }

  schalte(gruppe: string): void {
    const schalter = this.#schalter.get(gruppe);
    schalter?.setTexture(TEILBILD.schalterAn);
    const tor = this.#tore.get(gruppe);
    if (tor !== undefined) {
      this.#tore.delete(gruppe);
      const ziel = { y: tor.y - tor.displayHeight, duration: 1100, ease: 'Cubic.easeIn' };
      this.#szene.tweens.add({ targets: tor, ...ziel, onComplete: () => tor.destroy() });
    }
  }

  nimmStern(id: string): Punkt | undefined {
    const stern = this.#sterne.get(id);
    this.#sterne.delete(id);
    if (stern !== undefined) {
      const { bild } = stern;
      this.#szene.tweens.add({
        targets: bild,
        y: bild.y - 130,
        scale: MASS * 1.8,
        angle: 360,
        alpha: 0,
        duration: 750,
        ease: 'Cubic.easeOut',
        onComplete: () => bild.destroy(),
      });
    }
    return stern?.ort;
  }

  #stelleHin({ x, y }: Punkt, name: string): Bild {
    return this.#szene.add
      .image(x, BODENLINIE - y + 4, name)
      .setOrigin(0.5, 1)
      .setScale(MASS);
  }

  #stelleTrampoline({ trampoline }: Bauteile): Map<string, Bild> {
    return new Map(
      trampoline.map((teil) => {
        const { id, flaeche } = teil;
        const { links, rechts, oben } = flaeche;
        const name = trampolinname(teil, rechts - links);
        const bild = this.#szene.add.image((links + rechts) / 2, 0, name);
        // Der Ursprung liegt unten, damit das Tuch beim Federn nachgibt und die Füße stehen bleiben
        bild.setOrigin(0.5, 1).setScale(MASS);
        return [id, bild.setY(BODENLINIE - oben - RAND + bild.displayHeight)];
      }),
    );
  }

  #haengeSterne({ sterne, zaubersterne }: Bauteile): Bild[] {
    for (const { id, ...ort } of sterne) {
      const bild = this.#szene.add.image(ort.x, BODENLINIE - ort.y, STERNBILD.an).setScale(MASS);
      this.#sterne.set(id, { bild, ort });
    }
    return zaubersterne.map(({ x, y }) =>
      this.#szene.add.image(x, BODENLINIE - y, ZAUBERSTERN).setScale(MASS),
    );
  }

  #stauche(bild: Bild | undefined, hoch: number): void {
    if (bild !== undefined) {
      this.#szene.tweens.killTweensOf(bild);
      bild.setScale(MASS * 1.12, MASS * hoch);
      const ziel = { scaleX: MASS, scaleY: MASS, duration: 520, ease: 'Elastic.easeOut' };
      this.#szene.tweens.add({ targets: bild, ...ziel });
    }
  }

  #wirfHoch(name: string, { x, y }: Punkt, weite: number): void {
    const bild = this.#szene.add.image(x, y, name).setScale(MASS * 0.4);
    this.#szene.tweens.add({ targets: bild, x: x + weite, scale: MASS, duration: 520 });
    this.#szene.tweens.add({ targets: bild, y: y - 120, duration: 320, ease: 'Quad.easeOut' });
    this.#szene.tweens.add({
      targets: bild,
      y: y - 60,
      alpha: 0,
      delay: 420,
      duration: 320,
      onComplete: () => bild.destroy(),
    });
  }
}
