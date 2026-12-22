import type { Durchgang, Wechselergebnis } from '../kern/durchgang.ts';
import type { Ereignis } from '../kern/level.ts';
import type { Effekte } from './effekte.ts';
import type { Fundstuecke } from './fundstuecke.ts';
import type { Klangquelle } from './geraeusch.ts';
import type { Levelbeobachter } from './levelszene.ts';
import type { Schrittpaar } from './mitwirkender.ts';

interface Schauplatz {
  readonly durchgang: Durchgang;
  readonly fundstuecke: Fundstuecke;
  readonly effekte: Effekte;
  readonly klang: Klangquelle;
  readonly beobachter: Levelbeobachter;
}

/** Macht aus Spielereignissen Bilder und Klänge. */
export class Ereignisschau {
  readonly #platz: Schauplatz;
  #faehnchen: ReadonlySet<string>;

  constructor(platz: Schauplatz) {
    this.#platz = platz;
    this.#faehnchen = platz.durchgang.spieler.figur.erreichte;
  }

  zeige(ereignisse: readonly Ereignis[], schritt: Schrittpaar): void {
    ereignisse.forEach((ereignis) => this.#zeigeEreignis(ereignis));
    this.#zeigeBewegung(schritt);
    this.#hisseFaehnchen();
  }

  zeigeWechsel(ergebnis: Wechselergebnis): void {
    const { durchgang, effekte, klang, beobachter } = this.#platz;
    if (ergebnis === 'gewechselt') {
      klang.spiele('wechsel');
      effekte.staube(durchgang.spieler.auftritt);
      beobachter.figur(durchgang);
    } else if (ergebnis === 'zu-eng') {
      klang.spiele('zu-eng');
      beobachter.zuEng();
    }
  }

  #zeigeEreignis(ereignis: Ereignis): void {
    const { durchgang, fundstuecke, effekte, klang, beobachter } = this.#platz;
    switch (ereignis.art) {
      case 'stift': {
        const ort = fundstuecke.nimmStift(ereignis.id);
        klang.spiele('stift');
        beobachter.stift(durchgang.zustand.stifte.size);
        if (ort !== undefined) {
          effekte.juble(ort, 4);
        }
        break;
      }
      case 'fund': {
        const ort = fundstuecke.nimmFigur(ereignis.id);
        klang.spiele('fund');
        beobachter.fund(ereignis.id);
        beobachter.figur(durchgang);
        if (ort !== undefined) {
          effekte.juble({ x: ort.x, y: ort.y + 120 }, 30);
        }
        break;
      }
      case 'geraeumt':
        klang.spiele('aufraeumen');
        fundstuecke.raeume(ereignis.id);
        break;
      default:
        klang.spiele('ziel');
        beobachter.geschafft();
    }
  }

  #zeigeBewegung({ vorher, jetzt }: Schrittpaar): void {
    const { effekte, klang } = this.#platz;
    if (vorher.sichtbar !== jetzt.sichtbar) {
      if (!jetzt.sichtbar) {
        klang.spiele('sturz');
      }
      return;
    }
    if (vorher.amBoden !== jetzt.amBoden) {
      this.#zeigeAbsprung(vorher.y < jetzt.y, jetzt);
    }
    if (jetzt.kennung === 'pupsmann' && jetzt.einsatz && !vorher.einsatz) {
      klang.spiele('pups');
      effekte.pupse(jetzt);
    }
  }

  #zeigeAbsprung(steigt: boolean, jetzt: Schrittpaar['jetzt']): void {
    const { effekte, klang } = this.#platz;
    if (jetzt.amBoden) {
      klang.spiele('landung');
      effekte.staube(jetzt);
    } else if (steigt) {
      klang.spiele('sprung');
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
}
