import type { Durchgang, Wechselergebnis } from '../kern/durchgang.ts';
import type { Hindernisart } from '../kern/faehigkeiten/hindernisse.ts';
import type { Ereignis } from '../kern/level.ts';
import type { Punkt } from '../kern/welt.ts';
import type { Bauteilschau } from './bauteile/bauteilschau.ts';
import type { Effekte } from './effekte.ts';
import type { Fundstuecke } from './fundstuecke.ts';
import type { Geraeusch, Klangquelle } from './geraeusch.ts';
import type { Kumpelreihe } from './kumpelreihe.ts';
import type { Levelmelder } from './levelmeldung.ts';
import type { Mitwirkender } from './mitwirkender.ts';
import type { Spielartschau } from './spielart/spielartschau.ts';

interface Schauplatz {
  readonly durchgang: Durchgang;
  readonly fundstuecke: Fundstuecke;
  readonly bauteile: Bauteilschau;
  readonly kumpel: Kumpelreihe;
  readonly spieler: Mitwirkender;
  readonly spielart: Spielartschau;
  readonly effekte: Effekte;
  readonly klang: Klangquelle;
  readonly melder: Levelmelder;
}

const BESEITIGT: Readonly<Record<Hindernisart, Geraeusch>> = {
  muell: 'aufraeumen',
  feuer: 'loeschen',
  schlaefer: 'wecken',
  bauplatz: 'bauen',
};

/** So nah kommt die Figur einem Schild, bevor sein Rat erscheint. */
const LESEWEITE = 150;

/** Macht aus Spielereignissen Bilder und Klänge. */
export class Ereignisschau {
  readonly #platz: Schauplatz;
  #faehnchen: ReadonlySet<string>;
  #gelesen: string | undefined;

  constructor(platz: Schauplatz) {
    this.#platz = platz;
    this.#faehnchen = platz.durchgang.spieler.figur.erreichte;
  }

  zeige(ereignisse: readonly Ereignis[]): void {
    ereignisse.forEach((ereignis) => this.#zeigeEreignis(ereignis));
    this.#hisseFaehnchen();
    this.#liesSchilder();
  }

  zeigeWechsel(ergebnis: Wechselergebnis): void {
    const { durchgang, effekte, klang, melder } = this.#platz;
    if (ergebnis === 'gewechselt') {
      klang.spiele('wechsel');
      effekte.staube(durchgang.spieler.auftritt);
      effekte.funkle({ x: durchgang.spieler.auftritt.x, y: durchgang.spieler.auftritt.y + 80 });
      melder.figur(durchgang);
    } else if (ergebnis === 'zu-eng') {
      klang.spiele('zu-eng');
      melder.zuEng();
    }
  }

  #zeigeEreignis(ereignis: Ereignis): void {
    const { durchgang, fundstuecke, bauteile, klang, melder } = this.#platz;
    switch (ereignis.art) {
      case 'stift':
        klang.spiele('stift');
        melder.stift(durchgang.zustand.stifte.size);
        this.#juble(fundstuecke.nimmStift(ereignis.id), 4);
        break;
      case 'fund':
        this.#feiereFund(ereignis);
        break;
      case 'stern':
        klang.spiele('stern');
        melder.stern(durchgang.zustand.sterne);
        this.#platz.spieler.akrobatik.juble();
        this.#juble(bauteile.nimmStern(ereignis.id), 26);
        break;
      case 'gestossen':
        this.#juble(bauteile.leereKiste(ereignis.id), 12);
        break;
      case 'geschaltet':
        klang.spiele('schalter');
        bauteile.schalte(ereignis.id);
        break;
      case 'kueken':
        klang.spiele('kueken');
        this.#juble(this.#platz.spielart.nimmKueken(ereignis.id), 14);
        break;
      case 'geraeumt':
        this.#beseitige(ereignis.id);
        break;
      default:
      // Hüpfer auf Tiere zeigt die Bewegungsschau bei jedem Mal aufs Neue, das Ziel die Szene
    }
  }

  #beseitige(id: string): void {
    const { durchgang, bauteile, klang, spieler } = this.#platz;
    const art = durchgang.level.hindernisse.find((hindernis) => hindernis.id === id)?.art;
    klang.spiele(BESEITIGT[art ?? 'muell']);
    this.#juble(bauteile.beseitige(id), 18);
    if (art !== 'muell') {
      spieler.akrobatik.juble();
    }
  }

  #feiereFund({ id }: Extract<Ereignis, { art: 'fund' }>): void {
    const { durchgang, fundstuecke, kumpel, spieler, klang, melder } = this.#platz;
    const ort = fundstuecke.nimmFigur(id);
    klang.spiele('fund');
    melder.fund(id);
    melder.figur(durchgang);
    spieler.akrobatik.juble();
    kumpel.schliesseAn(id);
    this.#juble(ort && { x: ort.x, y: ort.y + 120 }, 30);
  }

  #juble(ort: Punkt | undefined, anzahl: number): void {
    if (ort !== undefined) {
      this.#platz.effekte.juble(ort, anzahl);
    }
  }

  #hisseFaehnchen(): void {
    const { durchgang, fundstuecke, klang } = this.#platz;
    const { erreichte } = durchgang.spieler.figur;
    if (erreichte === this.#faehnchen) {
      return;
    }
    for (const id of erreichte) {
      if (!this.#faehnchen.has(id)) {
        fundstuecke.hisse(id);
        klang.spiele('faehnchen');
      }
    }
    this.#faehnchen = erreichte;
  }

  /** Der Rat erscheint einmal je Vorbeilaufen, nicht in jedem Bild neu. */
  #liesSchilder(): void {
    const { durchgang, melder } = this.#platz;
    const { x, y } = durchgang.spieler.auftritt;
    const schild = durchgang.level.teile.hinweise.find(
      (ort) => Math.abs(ort.x - x) < LESEWEITE && Math.abs(ort.y - y) < 2 * LESEWEITE,
    );
    if (schild !== undefined && schild.id !== this.#gelesen) {
      melder.rat(schild.text);
    }
    this.#gelesen = schild?.id;
  }
}
