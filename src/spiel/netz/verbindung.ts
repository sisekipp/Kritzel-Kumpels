import { SENDUNGEN_PRO_SEKUNDE } from '../../protokoll/grenzen.ts';
import { leseNachricht, schreibeNachricht } from '../../protokoll/nachrichten.ts';
import type { Figurzustand, Nachricht } from '../../protokoll/nachrichten.ts';
import { raumpfad } from '../../protokoll/raum.ts';
import { Zustandspuffer } from '../kern/zustandspuffer.ts';

const SENDEABSTAND_MS = 1000 / SENDUNGEN_PRO_SEKUNDE;
const ECHOABSTAND_MS = 1000;

function adresse(raum: string): string {
  const ziel = new URL(raumpfad(raum), location.href);
  ziel.protocol = ziel.protocol === 'https:' ? 'wss:' : 'ws:';
  return ziel.href;
}

/** Verbindung zum Raum des Prototyps. Fällt sie aus, läuft das Spiel allein weiter. */
export class Verbindung {
  readonly #leitung: WebSocket;
  readonly #puffer = new Zustandspuffer();
  #zuletztGesendet = 0;
  #zuletztEcho = 0;
  #umlaufzeitMs: number | undefined;

  constructor(raum: string) {
    this.#leitung = new WebSocket(adresse(raum));
    this.#leitung.addEventListener('message', ({ data }) => {
      const nachricht = leseNachricht(String(data));
      if (nachricht !== undefined) {
        this.#empfange(nachricht, performance.now());
      }
    });
    this.#leitung.addEventListener('close', () => this.#puffer.leere());
  }

  get umlaufzeitMs(): number | undefined {
    return this.#umlaufzeitMs;
  }

  /** Darf in jedem Bild aufgerufen werden; gesendet wird nur in festen Abständen. */
  sende({ x, y, blick }: Figurzustand, jetzt: number): void {
    if (this.#leitung.readyState !== WebSocket.OPEN) {
      return;
    }
    if (jetzt - this.#zuletztGesendet >= SENDEABSTAND_MS) {
      this.#zuletztGesendet = jetzt;
      this.#schreibe({ art: 'zustand', x, y, blick });
    }
    if (jetzt - this.#zuletztEcho >= ECHOABSTAND_MS) {
      this.#zuletztEcho = jetzt;
      this.#schreibe({ art: 'echo', gesendet: jetzt });
    }
  }

  mitspieler(jetzt: number): Figurzustand | undefined {
    return this.#puffer.lies(jetzt);
  }

  #schreibe(nachricht: Nachricht): void {
    this.#leitung.send(schreibeNachricht(nachricht));
  }

  #empfange(nachricht: Nachricht, jetzt: number): void {
    switch (nachricht.art) {
      case 'zustand':
        this.#puffer.empfange(nachricht, jetzt);
        break;
      case 'echo':
        this.#umlaufzeitMs = jetzt - nachricht.gesendet;
        break;
      case 'abschied':
        this.#puffer.leere();
        break;
    }
  }
}
