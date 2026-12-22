import { fuelltVonSelbst } from '../kern/geraet.ts';
import { liesGeraetelage } from './geraetelage.ts';
import { istFensterOffen } from './seitenteile.ts';

/** Blendet die Browserleisten aus, wo der Browser das erlaubt. */
export class Vollbild {
  /** In der App sind die Leisten schon weg, dort braucht es keinen Knopf. */
  readonly moeglich: boolean;
  #vonSelbst: boolean;

  constructor(vonSelbst: boolean) {
    const lage = liesGeraetelage();
    this.moeglich = lage.kannVollbild && !lage.istApp;
    this.#vonSelbst = vonSelbst && fuelltVonSelbst(lage);
    // Browser erlauben Vollbild nur unmittelbar nach einer Berührung. Offene Fenster würde es verdecken
    addEventListener('pointerup', ({ pointerType }) => {
      if (this.#vonSelbst && pointerType === 'touch' && !this.an && !istFensterOffen()) {
        this.beginne();
      }
    });
  }

  get an(): boolean {
    return document.fullscreenElement !== null;
  }

  beginne(): void {
    // Lehnt der Browser ab, geht das Spiel im Fenster weiter
    document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined);
  }

  /** Von Hand abgeschaltet bleibt es aus, bis die Seite neu geöffnet wird. */
  beende(): void {
    this.#vonSelbst = false;
    void document.exitFullscreen();
  }

  beobachte(beiWechsel: (an: boolean) => void): void {
    document.addEventListener('fullscreenchange', () => beiWechsel(this.an));
  }
}
