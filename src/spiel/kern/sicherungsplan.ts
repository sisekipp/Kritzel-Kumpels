/** Kurz sammeln, damit mehrere Funde zusammen gesichert werden; erlaubt sind höchstens 10 Sekunden. */
const SAMMELZEIT_MS = 2000;
const ERSTE_WARTEZEIT_MS = 5000;
const LAENGSTE_WARTEZEIT_MS = 60_000;

/** Entscheidet, wann der Spielstand online gesichert wird. Nach Fehlern wächst der Abstand. */
export class Sicherungsplan {
  #faelligAb = Infinity;
  #unterwegs = false;
  #fehlversuche = 0;

  aendere(jetzt: number): void {
    this.#faelligAb = Math.min(this.#faelligAb, jetzt + SAMMELZEIT_MS);
  }

  /** Verkürzt eine Wartezeit, etwa wenn die Verbindung zurück ist. */
  eile(jetzt: number): void {
    if (this.#faelligAb !== Infinity) {
      this.#faelligAb = Math.min(this.#faelligAb, jetzt);
    }
  }

  istFaellig(jetzt: number): boolean {
    return !this.#unterwegs && jetzt >= this.#faelligAb;
  }

  beginne(): void {
    this.#unterwegs = true;
    this.#faelligAb = Infinity;
  }

  gelang(): void {
    this.#unterwegs = false;
    this.#fehlversuche = 0;
  }

  scheiterte(jetzt: number): void {
    this.#unterwegs = false;
    const wartezeit = ERSTE_WARTEZEIT_MS * 2 ** this.#fehlversuche;
    this.#fehlversuche += 1;
    this.#faelligAb = jetzt + Math.min(LAENGSTE_WARTEZEIT_MS, wartezeit);
  }
}
