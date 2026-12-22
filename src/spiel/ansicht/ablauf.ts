import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Ablage } from '../kern/ablage.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import type { Level } from '../kern/level.ts';
import { Fassungswaechter } from '../netz/fassung.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import { Abschluss } from './abschluss.ts';
import { Album } from './album.ts';
import type { Anhalter } from './anhalter.ts';
import { Anzeige } from './anzeige.ts';
import { ueberwacheFormat } from './drehhinweis.ts';
import { Elternbereich } from './elternbereich.ts';
import type { Klang } from './klang.ts';
import type { Levelbeobachter } from './levelszene.ts';
import { Pausenmenue } from './pausenmenue.ts';
import { istFensterOffen } from './seitenteile.ts';
import type { Steuerung } from './steuerung.ts';
import { Vollbild } from './vollbild.ts';

interface Spielteile {
  readonly ablage: Ablage;
  readonly fortschritt: Fortschritt;
  readonly klang: Klang;
  readonly anhalter: Anhalter;
  readonly level: Level;
}

interface Szenensteuerung {
  readonly wechsle: () => void;
  readonly beginneNeu: () => void;
  /** In Messläufen beginnt das Level ohne Übersicht gleich wieder von vorne. */
  readonly selbstlaufend: boolean;
}

/** Verbindet das laufende Level mit Anzeigen, Menüs und Spielstand und entscheidet über die Pause. */
export class Spielablauf implements Levelbeobachter {
  readonly #teile: Spielteile;
  readonly #anzeige: Anzeige;
  readonly #pause: Pausenmenue;
  readonly #abschluss: Abschluss;
  readonly #steuerung: Steuerung;
  readonly #szenen: Szenensteuerung;
  readonly #fassung = new Fassungswaechter(() => this.#pause.bieteNeueFassungAn());
  #laeuft = false;

  constructor(teile: Spielteile, steuerung: Steuerung, szenen: Szenensteuerung) {
    const { ablage, fortschritt, klang, level } = teile;
    this.#teile = teile;
    this.#steuerung = steuerung;
    this.#szenen = szenen;
    const album = new Album();
    const eltern = new Elternbereich(fortschritt, () => location.reload());
    const oeffneAlbum = () => {
      album.oeffne(new Set([STARTFIGUR, ...fortschritt.stand.figuren]));
    };
    const vollbild = new Vollbild(!szenen.selbstlaufend);
    this.#anzeige = new Anzeige(level.stifte.length, {
      wechsle: szenen.wechsle,
      pausiere: () => this.pausiere(),
    });
    this.#pause = new Pausenmenue(klang.wahl, {
      album: oeffneAlbum,
      eltern: () => eltern.oeffne(),
      toene: (wahl) => {
        klang.wahl = wahl;
        ablage.tonwahl = wahl;
      },
      ladeNeueFassung: () => location.reload(),
      vollbild,
    });
    this.#abschluss = new Abschluss(oeffneAlbum);
    this.#abschluss.fenster.addEventListener('close', () => this.#beginneNeu());
    // Escape und Wischgesten beenden das Vollbild, ohne dass das Spiel davon erfährt
    vollbild.beobachte((an) => {
      if (!an) {
        this.pausiere();
      }
    });
    this.#beobachteUnterbrechungen();
  }

  /** Alles ist geladen: Ab jetzt stört es nicht, die nächste Fassung zu holen. */
  allesGeladen(): void {
    void this.#fassung.beginne();
  }

  /** Im Hintergrund, im Hochformat und auf Knopfdruck. Vor und nach dem Level gibt es kein Menü. */
  pausiere(): void {
    if (this.#laeuft && !istFensterOffen()) {
      this.#pause.oeffne();
    }
    this.#passeAn();
  }

  beginnt(durchgang: Durchgang): void {
    this.#laeuft = true;
    document.documentElement.dataset['level'] = 'laeuft';
    this.#anzeige.zeigeStifte(0);
    this.figur(durchgang);
  }

  stift(anzahl: number): void {
    this.#anzeige.zeigeStifte(anzahl);
    this.#teile.fortschritt.merkeStifte(anzahl);
  }

  fund(kennung: Figurkennung): void {
    this.#teile.fortschritt.finde(kennung);
    this.#anzeige.feiereFund(kennung);
  }

  figur(durchgang: Durchgang): void {
    this.#anzeige.zeigeFigur(durchgang.spieler.auftritt.kennung, durchgang.naechste);
  }

  zuEng(): void {
    this.#anzeige.zeigeHinweis('Hier ist es zu eng!');
  }

  geschafft(): void {
    this.#laeuft = false;
    document.documentElement.dataset['level'] = 'geschafft';
    this.#teile.fortschritt.schliesseLevelAb();
  }

  angekommen(durchgang: Durchgang): void {
    if (this.#szenen.selbstlaufend) {
      this.#szenen.beginneNeu();
      return;
    }
    this.#abschluss.oeffne(durchgang, this.#teile.fortschritt.stand.stifte);
    this.#passeAn();
  }

  /** Zwischen zwei Durchgängen geht beim Neuladen nichts verloren. */
  #beginneNeu(): void {
    if (this.#fassung.neueBereit) {
      location.reload();
    } else {
      this.#szenen.beginneNeu();
    }
  }

  #beobachteUnterbrechungen(): void {
    // `close` steigt nicht auf, lässt sich aber auf dem Weg nach unten abfangen
    document.addEventListener('close', () => this.#passeAn(), true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pausiere();
      } else {
        this.#passeAn();
      }
    });
    ueberwacheFormat((hochkant) => {
      if (hochkant) {
        this.pausiere();
      }
      queueMicrotask(() => this.#passeAn());
    });
  }

  /** Das Spiel steht genau dann, wenn ein Fenster offen oder die Seite verdeckt ist. */
  #passeAn(): void {
    const haelt = document.hidden || istFensterOffen();
    this.#teile.anhalter.setze(haelt);
    this.#teile.klang.halte(haelt);
    this.#steuerung.setzeAktiv(!haelt);
    document.documentElement.dataset['pause'] = haelt ? 'ja' : 'nein';
  }
}
