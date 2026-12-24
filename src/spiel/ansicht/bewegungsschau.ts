import { figurdaten } from '../kern/figurendaten.ts';
import type { Spur } from '../kern/bewegungsspur.ts';
import { Bewegungsspur } from '../kern/bewegungsspur.ts';
import type { Bauteile } from '../kern/bauteile/teile.ts';
import type { Vorfall } from '../kern/bauteile/wirkung.ts';
import type { Bauteilschau } from './bauteile/bauteilschau.ts';
import { MUNDHOEHE } from './effekte.ts';
import type { Effekte } from './effekte.ts';
import type { Geraeusch, Klangquelle } from './geraeusch.ts';
import type { Mitwirkender, Schrittpaar } from './mitwirkender.ts';

interface Mittel {
  readonly spieler: Mitwirkender;
  readonly bauteile: Bauteilschau;
  readonly effekte: Effekte;
  readonly klang: Klangquelle;
  readonly teile: Bauteile;
}

const VORFALLKLANG: Readonly<Record<Exclude<Vorfall['art'], 'geklungen'>, Geraeusch>> = {
  gefedert: 'feder',
  geschossen: 'kanone',
  gehuepft: 'quietsch',
  angestossen: 'stups',
  verzaubert: 'zauber',
  gegriffen: 'stups',
  abgesetzt: 'plopp',
};

/** Danach staubt es, und die Figur schlägt einen Salto. */
const SCHWUNGVOLL: ReadonlySet<Vorfall['art']> = new Set([
  'gefedert',
  'geschossen',
  'gehuepft',
  'abgesetzt',
]);

/** So stark drückt ein Sprung die Wasseroberfläche. */
const EINTAUCHTEMPO = 420;
/** So hoch steigt eine Luftblase, bevor sie verblasst. */
const BLASENWEG = 180;

/** Begleitet die Bewegungen der Spielfigur mit Staub, Spritzern, Kunststücken und Geräuschen. */
export class Bewegungsschau {
  readonly #mittel: Mittel;
  readonly #spur = new Bewegungsspur();

  constructor(mittel: Mittel) {
    this.#mittel = mittel;
  }

  zeige({ vorher, jetzt }: Schrittpaar, vorfaelle: readonly Vorfall[], zaubert: boolean): void {
    const { klang } = this.#mittel;
    const spuren = this.#spur.folge(vorher, jetzt, zaubert);
    spuren.forEach((spur) => this.#hinterlasse(spur, jetzt));
    vorfaelle.forEach((vorfall) => this.#zeigeVorfall(vorfall, jetzt));
    if (vorher.sichtbar !== jetzt.sichtbar) {
      if (!jetzt.sichtbar) {
        klang.spiele('sturz');
      }
      return;
    }
    if (vorher.schwimmt !== jetzt.schwimmt) {
      this.#platsche(jetzt);
    }
    if (vorher.amBoden !== jetzt.amBoden && vorfaelle.length === 0) {
      this.#zeigeAbsprung(vorher.y < jetzt.y, jetzt);
    }
    if (jetzt.einsatz && !vorher.einsatz) {
      this.#zeigeEinsatz(jetzt);
    }
  }

  /** Blasen gibt es nur, wenn der Mund mit etwas Abstand unter Wasser ist. */
  #hinterlasse(spur: Spur, jetzt: Schrittpaar['jetzt']): void {
    const { effekte, teile } = this.#mittel;
    const { hoehe } = figurdaten(jetzt.kennung);
    const mund = jetzt.y + hoehe * MUNDHOEHE + BLASENWEG;
    const taucht = teile.gewaesser.some(
      ({ links, rechts, oben }) => jetzt.x > links && jetzt.x < rechts && mund < oben,
    );
    if (spur !== 'blaeschen' || taucht) {
      effekte.hinterlasse(spur, jetzt, hoehe);
    }
  }

  #platsche(ort: Schrittpaar['jetzt']): void {
    const { klang, effekte, bauteile } = this.#mittel;
    klang.spiele('platsch');
    effekte.spritze(ort);
    bauteile.platsche(ort, ort.schwimmt ? -EINTAUCHTEMPO : EINTAUCHTEMPO);
  }

  #zeigeEinsatz(jetzt: Schrittpaar['jetzt']): void {
    const { klang, effekte, spieler } = this.#mittel;
    if (jetzt.kennung === 'pupsmann') {
      klang.spiele('pups');
      effekte.pupse(jetzt);
      spieler.akrobatik.schlageSalto();
    }
  }

  #zeigeVorfall(vorfall: Vorfall, ort: Schrittpaar['jetzt']): void {
    const { effekte, spieler, bauteile } = this.#mittel;
    this.#lassKlingen(vorfall);
    bauteile.zeigeVorfall(vorfall);
    if (vorfall.art === 'verzaubert') {
      effekte.juble({ x: ort.x, y: ort.y + 100 }, 24);
    } else if (SCHWUNGVOLL.has(vorfall.art)) {
      effekte.staube(ort);
      spieler.akrobatik.schlageSalto();
    }
  }

  #lassKlingen({ art, id }: Vorfall): void {
    const { klang, teile } = this.#mittel;
    if (art === 'geklungen') {
      klang.spieleTon(teile.klangtasten.find((taste) => taste.id === id)?.ton ?? 1);
      return;
    }
    const trommelt = teile.trampoline.some((teil) => teil.id === id && teil.art === 'trommel');
    klang.spiele(art === 'gefedert' && trommelt ? 'trommel' : VORFALLKLANG[art]);
  }

  #zeigeAbsprung(steigt: boolean, jetzt: Schrittpaar['jetzt']): void {
    const { effekte, klang } = this.#mittel;
    if (jetzt.amBoden) {
      klang.spiele('landung');
      effekte.staube(jetzt);
    } else if (steigt) {
      klang.spiele('sprung');
    }
  }
}
