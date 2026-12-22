import { DurableObject } from 'cloudflare:workers';
import { Drossel } from '../protokoll/drossel.ts';
import { MAX_NACHRICHTEN_PRO_SEKUNDE, MAX_PERSONEN } from '../protokoll/grenzen.ts';
import { leseNachricht, schreibeNachricht } from '../protokoll/nachrichten.ts';

const VERSTOSS = 1008;

/**
 * Einfache Weiterleitung für den Technik-Prototyp (Aufgabe 2.3).
 * Sie wird nach dem Messlauf entfernt; der echte Spielraum entsteht in `gemeinsam-spielen`.
 */
export class Weiterleitung extends DurableObject {
  readonly #drosseln = new WeakMap<WebSocket, Drossel>();

  override fetch(): Response {
    if (this.ctx.getWebSockets().length >= MAX_PERSONEN) {
      return new Response('Raum ist voll', { status: 409 });
    }
    const [aussen, innen] = Object.values(new WebSocketPair());
    if (aussen === undefined || innen === undefined) {
      throw new Error('WebSocketPair ist unvollständig');
    }
    this.ctx.acceptWebSocket(innen);
    return new Response(null, { status: 101, webSocket: aussen });
  }

  override webSocketMessage(absender: WebSocket, inhalt: string | ArrayBuffer): void {
    const nachricht = typeof inhalt === 'string' ? leseNachricht(inhalt) : undefined;
    if (nachricht === undefined || !this.#drosselFuer(absender).erlaubt(Date.now())) {
      absender.close(VERSTOSS, 'Nachricht abgelehnt');
      this.#anAndere(absender, schreibeNachricht({ art: 'abschied' }));
      return;
    }
    if (nachricht.art === 'echo') {
      absender.send(schreibeNachricht(nachricht));
      return;
    }
    this.#anAndere(absender, schreibeNachricht(nachricht));
  }

  override webSocketClose(gegangen: WebSocket): void {
    this.#anAndere(gegangen, schreibeNachricht({ art: 'abschied' }));
  }

  #anAndere(absender: WebSocket, text: string): void {
    for (const verbindung of this.ctx.getWebSockets()) {
      if (verbindung !== absender && verbindung.readyState === WebSocket.OPEN) {
        verbindung.send(text);
      }
    }
  }

  #drosselFuer(verbindung: WebSocket): Drossel {
    const vorhanden = this.#drosseln.get(verbindung);
    if (vorhanden !== undefined) {
      return vorhanden;
    }
    const neu = new Drossel(MAX_NACHRICHTEN_PRO_SEKUNDE);
    this.#drosseln.set(verbindung, neu);
    return neu;
  }
}
