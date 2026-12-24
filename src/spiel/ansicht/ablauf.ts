import { levelstand } from '../../protokoll/spielstand.ts';
import type { Ablage } from '../kern/ablage.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { Fassungswaechter } from '../netz/fassung.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import { Abschluss } from './abschluss.ts';
import { Album } from './album.ts';
import type { Anhalter } from './anhalter.ts';
import { Anzeige } from './anzeige.ts';
import { ueberwacheFormat } from './drehhinweis.ts';
import { Elternbereich } from './elternbereich.ts';
import type { Kartenbeobachter } from './kartenumgebung.ts';
import type { Klang } from './klang.ts';
import { Levelmeldung } from './levelmeldung.ts';
import type { Levelmelder } from './levelmeldung.ts';
import type { Levelbeobachter } from './levelumgebung.ts';
import type { Levelwahl } from './levelwahl.ts';
import { Pausenmenue } from './pausenmenue.ts';
import { istFensterOffen } from './seitenteile.ts';
import type { Steuerung } from './steuerung.ts';
import { Vollbild } from './vollbild.ts';

interface Spielteile {
  readonly ablage: Ablage;
  readonly fortschritt: Fortschritt;
  readonly klang: Klang;
  readonly anhalter: Anhalter;
  readonly wahl: Levelwahl;
}

interface Szenensteuerung {
  readonly wechsle: () => void;
  readonly beginneNeu: () => void;
  readonly zurKarte: () => void;
  /** In Messläufen beginnt das Level ohne Übersicht gleich wieder von vorne. */
  readonly selbstlaufend: boolean;
}

/** Verbindet Karte und laufendes Level mit Anzeigen, Menüs und Spielstand und entscheidet über die Pause. */
export class Spielablauf implements Levelbeobachter, Kartenbeobachter {
  readonly #teile: Spielteile;
  readonly #anzeige: Anzeige;
  readonly #meldung: Levelmeldung;
  readonly #pause: Pausenmenue;
  readonly #abschluss: Abschluss;
  readonly #steuerung: Steuerung;
  readonly #szenen: Szenensteuerung;
  readonly #fassung = new Fassungswaechter(() => this.#pause.bieteNeueFassungAn());
  readonly oeffneAlbum: () => void;
  #laeuft = false;

  constructor(teile: Spielteile, steuerung: Steuerung, szenen: Szenensteuerung) {
    const { ablage, fortschritt, klang } = teile;
    this.#teile = teile;
    this.#steuerung = steuerung;
    this.#szenen = szenen;
    const album = new Album();
    const eltern = new Elternbereich(fortschritt, () => location.reload());
    this.oeffneAlbum = () => {
      album.oeffne(new Set([STARTFIGUR, ...fortschritt.stand.figuren]));
      // Auf der Karte öffnet es sich ohne Pause; auch dann gehören die Tasten dem Fenster
      this.#passeAn();
    };
    const zurKarte = () => this.#gehe(szenen.zurKarte);
    const vollbild = new Vollbild(!szenen.selbstlaufend);
    this.#anzeige = new Anzeige({
      wechsle: szenen.wechsle,
      pausiere: () => this.pausiere(),
    });
    this.#meldung = new Levelmeldung({ ...teile, anzeige: this.#anzeige });
    this.#pause = new Pausenmenue(klang.wahl, {
      album: this.oeffneAlbum,
      zurKarte,
      eltern: () => eltern.oeffne(),
      toene: (wahl) => {
        klang.wahl = wahl;
        ablage.tonwahl = wahl;
      },
      naechstesLied: () => klang.ueberspringeLied(),
      ladeNeueFassung: () => location.reload(),
      vollbild,
    });
    this.#abschluss = new Abschluss({
      album: this.oeffneAlbum,
      zurKarte,
      nochmal: () => this.#gehe(szenen.beginneNeu),
    });
    this.#beobachteUnterbrechungen(vollbild);
  }

  get melder(): Levelmelder {
    return this.#meldung;
  }

  /** Alles ist geladen: Ab jetzt stört es nicht, die nächste Fassung zu holen. */
  allesGeladen(): void {
    void this.#fassung.beginne();
  }

  /** Im Hintergrund, im Hochformat und auf Knopfdruck. In der Geschichte und am Ziel gibt es kein Menü. */
  pausiere(): void {
    if (this.#laeuft && !istFensterOffen()) {
      this.#pause.oeffne(this.#teile.klang.liedtitel);
    }
    this.#passeAn();
  }

  karteBeginnt(): void {
    this.#laeuft = true;
    this.#teile.klang.geheNach('karte');
    this.#anzeige.verbirgMeldungen();
    delete document.documentElement.dataset['level'];
    this.#pause.bieteKarteAn(false);
  }

  versperrt(grund: string): void {
    this.#anzeige.zeigeHinweis(grund);
  }

  beginnt(durchgang: Durchgang): void {
    this.#laeuft = true;
    this.#pause.bieteKarteAn(!this.#szenen.selbstlaufend);
    document.documentElement.dataset['level'] = 'laeuft';
    this.#teile.klang.geheNach(this.#teile.wahl.eintrag.welt);
    this.#meldung.beginne(durchgang);
  }

  geschafft(): void {
    this.#laeuft = false;
    document.documentElement.dataset['level'] = 'geschafft';
    this.#teile.fortschritt.merke(this.#nummer, { geschafft: true });
  }

  angekommen(durchgang: Durchgang): void {
    if (this.#szenen.selbstlaufend) {
      this.#szenen.beginneNeu();
      return;
    }
    this.#abschluss.oeffne(durchgang, levelstand(this.#teile.fortschritt.stand, this.#nummer));
    this.#passeAn();
  }

  get #nummer(): number {
    return this.#teile.wahl.eintrag.nummer;
  }

  /** Beim Verlassen eines Durchgangs geht durch Neuladen nichts verloren. */
  #gehe(wechsleSzene: () => void): void {
    if (this.#fassung.neueBereit) {
      location.reload();
    } else {
      wechsleSzene();
    }
  }

  #beobachteUnterbrechungen(vollbild: Vollbild): void {
    // Escape und Wischgesten beenden das Vollbild, ohne dass das Spiel davon erfährt
    vollbild.beobachte((an) => {
      if (!an) {
        this.pausiere();
      }
    });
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
