import type { Figurkennung } from '../../protokoll/figuren.ts';
import { Eingabeantrieb } from './antrieb.ts';
import type { Antrieb } from './antrieb.ts';
import { weltImAugenblick } from './bauteile/bewegtes.ts';
import type { Eingabe } from './eingabe.ts';
import { figurdaten, STARTFIGUR } from './figurendaten.ts';
import { beginneLevel, begehbareWelt, wendeAn } from './level.ts';
import type { Ereignis, Level, Levelzustand } from './level.ts';
import { findeGebrauchten } from './team.ts';
import { naechsteFigur, spielbareFiguren } from './wechsel.ts';
import { umriss } from './welt.ts';
import type { Punkt, Welt } from './welt.ts';

export type Wechselergebnis = 'gewechselt' | 'zu-eng' | 'keine-andere';

interface Beginn {
  readonly eingaben: { naechste(): Eingabe };
  /** Schon früher gefundene Figuren. */
  readonly funde: readonly Figurkennung[];
  readonly start?: Punkt;
}

/** Ein Durchgang durch ein Level: ein gemeinsamer Zustand und beliebig viele Figuren darin. */
export class Durchgang {
  readonly level: Level;
  readonly spieler: Eingabeantrieb;
  readonly #antriebe: readonly Antrieb[];
  #zustand: Levelzustand;
  #welt: Welt;
  #uhr = 0;

  constructor(
    level: Level,
    { eingaben, funde, start = level.start }: Beginn,
    mitspieler: readonly Antrieb[] = [],
  ) {
    this.level = level;
    this.spieler = new Eingabeantrieb(eingaben, STARTFIGUR, start);
    this.#antriebe = [this.spieler, ...mitspieler];
    this.#zustand = beginneLevel(funde);
    this.#welt = begehbareWelt(level, this.#zustand);
  }

  get zustand(): Levelzustand {
    return this.#zustand;
  }

  /** Zeitschritte seit Levelbeginn. Alles, was sich von selbst bewegt, hängt allein davon ab. */
  get uhr(): number {
    return this.#uhr;
  }

  /** Die Welt, wie die Spielfigur sie gerade vorfindet. */
  get welt(): Welt {
    const { broesel, ritte, lagen, zauber } = this.spieler.figur;
    const augenblick = { uhr: this.#uhr, broesel, ritte, lagen, zaubert: zauber > 0 };
    return weltImAugenblick(this.#welt, this.level.teile, augenblick);
  }

  /** Bewegt alle Figuren einen Schritt weiter und meldet nur, was wirklich neu ist. */
  schreite(): Ereignis[] {
    this.#uhr += 1;
    const lage = {
      level: this.level,
      zustand: this.#zustand,
      welt: this.#welt,
      uhr: this.#uhr,
    };
    return this.#antriebe
      .flatMap((antrieb) => antrieb.schreite(lage))
      .filter((ereignis) => this.melde(ereignis));
  }

  /** Übernimmt ein Ereignis, auch von außerhalb. `false` heißt: war schon bekannt. */
  melde(ereignis: Ereignis): boolean {
    const vorher = this.#zustand;
    this.#zustand = wendeAn(vorher, ereignis);
    if (ereignis.art === 'geraeumt' || ereignis.art === 'geschaltet') {
      this.#welt = begehbareWelt(this.level, this.#zustand);
    }
    return this.#zustand !== vorher;
  }

  wechsle(zu = this.naechste): Wechselergebnis {
    if (zu === this.spieler.auftritt.kennung) {
      return 'keine-andere';
    }
    return this.spieler.wechsle(zu, this.#welt) ? 'gewechselt' : 'zu-eng';
  }

  /** Alle Figuren, die in diesem Level gerade zur Verfügung stehen. */
  get auswahl(): readonly Figurkennung[] {
    return spielbareFiguren(this.#zustand.funde, this.level.team);
  }

  /** Eine andere Figur, ohne die es an dieser Stelle nicht weitergeht. */
  get gebraucht(): Figurkennung | undefined {
    const { kennung, ...ort } = this.spieler.auftritt;
    const wer = findeGebrauchten(this.level, this.#zustand, umriss(ort, figurdaten(kennung)));
    return wer !== undefined && wer !== kennung && this.auswahl.includes(wer) ? wer : undefined;
  }

  /** Wer als Nächstes an der Reihe ist; wird jemand gebraucht, kommt der zuerst. */
  get naechste(): Figurkennung {
    return this.gebraucht ?? naechsteFigur(this.spieler.auftritt.kennung, this.auswahl);
  }
}
