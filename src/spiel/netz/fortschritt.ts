import type { Figurkennung } from '../../protokoll/figuren.ts';
import { erzeugeSpielcode } from '../../protokoll/spielcode.ts';
import {
  istGleichWeit,
  LEERER_SPIELSTAND,
  nurLevel,
  vereinige,
} from '../../protokoll/spielstand.ts';
import type { Levelstand, Spielstand } from '../../protokoll/spielstand.ts';
import type { Ablage } from '../kern/ablage.ts';
import { Sicherungsplan } from '../kern/sicherungsplan.ts';
import { ladeStand, loescheStand, sichereStand } from './spielstandabruf.ts';
import type { Antwort } from './spielstandabruf.ts';

const TAKT_MS = 500;

/** Der Spielstand auf diesem Gerät: sofort lokal gespeichert, kurz darauf online gesichert. */
export class Fortschritt {
  readonly #ablage: Ablage;
  readonly #plan = new Sicherungsplan();
  readonly #beobachter = new Set<() => void>();
  readonly istNeu: boolean;
  #stand: Spielstand;
  #unterwegs: Promise<void> = Promise.resolve();

  constructor(ablage: Ablage) {
    this.#ablage = ablage;
    this.istNeu = ablage.spielstand === undefined;
    this.#stand = ablage.spielstand ?? LEERER_SPIELSTAND;
  }

  get stand(): Spielstand {
    return this.#stand;
  }

  /** Der Code entsteht erst, wenn er gebraucht wird. */
  get code(): string {
    const code =
      this.#ablage.spielcode ??
      erzeugeSpielcode((platz) => {
        crypto.getRandomValues(platz);
      });
    this.#ablage.spielcode = code;
    return code;
  }

  get codeGeloescht(): boolean {
    return this.#ablage.gesperrt;
  }

  /** Gleicht regelmäßig ab und sofort, wenn die Verbindung oder die Seite zurück ist. */
  beginneAbgleich(): void {
    this.#ablage.spielstand = this.#stand;
    const jetztGleich = () => {
      void this.holeLoeschenNach();
      // Ohne Code gab es noch nichts zu sichern, dann bleibt der Server unbehelligt
      if (this.#ablage.spielcode !== undefined) {
        this.gleicheAb();
      }
    };
    addEventListener('online', jetztGleich);
    document.addEventListener('visibilitychange', jetztGleich);
    setInterval(() => this.#sichereWennFaellig(), TAKT_MS);
    jetztGleich();
  }

  beobachte(melde: () => void): void {
    this.#beobachter.add(melde);
  }

  finde(kennung: Figurkennung): void {
    this.#ergaenze({ ...LEERER_SPIELSTAND, figuren: [kennung] });
  }

  /** Merkt sich, was in diesem Level dazugekommen ist; die Bestmarke sinkt dabei nie. */
  merke(nummer: number, neues: Partial<Levelstand>): void {
    this.#ergaenze(nurLevel(nummer, neues));
  }

  /** Sichert auch einen noch leeren Stand, damit der angezeigte Code auf einem anderen Gerät gilt. */
  gleicheAb(): void {
    this.#plan.aendere(Date.now());
    this.#plan.eile(Date.now());
    this.#sichereWennFaellig();
  }

  /** Lädt den Stand eines anderen Geräts. Nur bei Erfolg ändert sich hier etwas. */
  async uebernimm(code: string): Promise<Antwort['art']> {
    const antwort = await ladeStand(code);
    if (antwort.art === 'stand') {
      this.#ablage.spielcode = code;
      this.#ablage.gesperrt = false;
      this.#setze(vereinige(this.#stand, antwort.stand));
      this.gleicheAb();
    }
    return antwort.art;
  }

  /** Löscht sofort auf dem Gerät und danach online. `false` heißt: online steht noch aus. */
  async loesche(): Promise<boolean> {
    await this.#unterwegs;
    this.#ablage.loeschauftrag = this.#ablage.spielcode;
    this.beginneMitNeuemCode();
    this.#setze(LEERER_SPIELSTAND);
    this.#ablage.spielstand = undefined;
    return this.holeLoeschenNach();
  }

  async holeLoeschenNach(): Promise<boolean> {
    const code = this.#ablage.loeschauftrag;
    if (code === undefined) {
      return true;
    }
    const erledigt = await loescheStand(code);
    if (erledigt) {
      this.#ablage.loeschauftrag = undefined;
    }
    return erledigt;
  }

  /** Nach dem Löschen eines Codes bekommt dieses Gerät einen frischen. */
  beginneMitNeuemCode(): void {
    this.#ablage.spielcode = undefined;
    this.#ablage.gesperrt = false;
  }

  #ergaenze(neues: Spielstand): void {
    const stand = vereinige(this.#stand, neues);
    if (!istGleichWeit(stand, this.#stand)) {
      this.#setze({ ...stand, zeitpunkt: Date.now() });
      this.#plan.aendere(Date.now());
    }
  }

  #setze(stand: Spielstand): void {
    const anders = !istGleichWeit(stand, this.#stand);
    this.#stand = stand;
    this.#ablage.spielstand = stand;
    if (anders) {
      this.#beobachter.forEach((melde) => melde());
    }
  }

  #sichereWennFaellig(): void {
    if (this.#plan.istFaellig(Date.now()) && !this.#ablage.gesperrt) {
      this.#plan.beginne();
      this.#unterwegs = this.#sichere(this.code);
    }
  }

  async #sichere(code: string): Promise<void> {
    const antwort = await sichereStand(code, this.#stand);
    if (antwort.art === 'fehler') {
      this.#plan.scheiterte(Date.now());
      return;
    }
    this.#plan.gelang();
    if (antwort.art === 'geloescht') {
      this.#ablage.gesperrt = true;
    }
    if (antwort.art === 'stand' && code === this.#ablage.spielcode) {
      this.#setze(vereinige(this.#stand, antwort.stand));
    }
  }
}
