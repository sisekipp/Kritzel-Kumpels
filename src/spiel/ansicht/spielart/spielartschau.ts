import type Phaser from 'phaser';
import type { Auftritt } from '../../kern/antrieb.ts';
import { findeStrecke } from '../../kern/bauteile/strecken.ts';
import type { Streckenart } from '../../kern/bauteile/strecken.ts';
import type { Durchgang } from '../../kern/durchgang.ts';
import { standhoehe, umriss } from '../../kern/welt.ts';
import type { Punkt, Welt } from '../../kern/welt.ts';
import type { Wettlauf } from '../../kern/wettlauf.ts';
import type { Geraeusch, Klangquelle } from '../geraeusch.ts';
import type { Levelmelder } from '../levelmeldung.ts';
import { Mitwirkender } from '../mitwirkender.ts';
import { Kuekenschau } from './kuekenschau.ts';
import { Streckenschau } from './streckenschau.ts';

const KUEKENMASS = { breite: 40, hoehe: 50 } as const;
/** Kleiner als die Spielfigur, damit immer klar ist, wen man steuert. */
const FREUNDMASS = 0.85;

const ANSAGE: Readonly<Record<Streckenart, readonly [rat: string, klang: Geraeusch]>> = {
  sausen: ['Hui! Hier saust du von selbst. Spring einfach!', 'wind'],
  fliegen: ['Flügel! Jedes Tippen auf Springen ist ein Flügelschlag.', 'zauber'],
  huepfen: ['Boing! Hier hüpfst du die ganze Zeit.', 'feder'],
  dunkel: ['Huch, wer hat das Licht ausgemacht?', 'schalter'],
};

interface Mittel {
  readonly durchgang: Durchgang;
  readonly melder: Pick<Levelmelder, 'rat'>;
  readonly klang: Klangquelle;
  readonly wettlauf: Wettlauf | undefined;
}

interface Bildzeit {
  readonly welt: Welt;
  /** Anteil des laufenden Zeitschritts. */
  readonly anteil: number;
  readonly vergangenS: number;
  readonly sekunden: number;
}

/** Alles, wodurch sich ein Level anders spielt: Strecken mit eigenen Regeln, Küken und Wettlauf. */
export class Spielartschau {
  readonly #mittel: Mittel;
  readonly #strecken: Streckenschau;
  readonly #kueken: Kuekenschau;
  readonly #freund: Mitwirkender | undefined;
  #strecke: string | undefined;
  readonly #angesagt = new Set<Streckenart>();

  /** Vor der Spielfigur anlegen, damit sie vor allen anderen läuft. */
  constructor(szene: Phaser.Scene, mittel: Mittel) {
    this.#mittel = mittel;
    const { teile } = mittel.durchgang.level;
    this.#strecken = new Streckenschau(szene, teile.strecken);
    this.#kueken = new Kuekenschau(szene, teile);
    if (mittel.wettlauf !== undefined) {
      this.#freund = new Mitwirkender(szene, mittel.wettlauf, { mass: FREUNDMASS, takt: 3 });
    }
  }

  schreite(vorne: Auftritt, welt: Welt): void {
    this.#freund?.merke();
    this.#mittel.wettlauf?.schreite(vorne.x);
    this.#kueken.schreite(vorne, (ort) => standhoehe(welt, umriss(ort, KUEKENMASS)));
    this.#sageAn(vorne);
  }

  zeige(figur: Auftritt, { welt, anteil, vergangenS, sekunden }: Bildzeit): void {
    this.#strecken.zeige(figur, sekunden, vergangenS);
    this.#kueken.zeige(sekunden);
    this.#freund?.zeige(welt, anteil, vergangenS);
  }

  nimmKueken(id: string): Punkt | undefined {
    return this.#kueken.nimm(id);
  }

  /** Im Ziel gewinnt immer die Spielfigur, und der Freund jubelt mit. */
  beende(): void {
    this.#kueken.verbirg();
    this.#freund?.merke();
    this.#freund?.akrobatik.juble();
  }

  /** Den Satz gibt es je Level nur einmal, das Geräusch bei jedem Betreten. */
  #sageAn({ x, sichtbar }: Auftritt): void {
    const { durchgang, klang, melder } = this.#mittel;
    const strecke = findeStrecke(durchgang.level.teile.strecken, x);
    if (strecke?.id === this.#strecke || !sichtbar) {
      return;
    }
    this.#strecke = strecke?.id;
    if (strecke !== undefined) {
      const [rat, geraeusch] = ANSAGE[strecke.art];
      klang.spiele(geraeusch);
      if (!this.#angesagt.has(strecke.art)) {
        this.#angesagt.add(strecke.art);
        melder.rat(rat);
      }
    }
  }
}
