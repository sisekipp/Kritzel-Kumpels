import { exports } from 'cloudflare:workers';
import { raumpfad } from '../../src/protokoll/raum.ts';

const GRUNDADRESSE = 'https://spiel.test';

export function rufe(pfad: string, kopf: Record<string, string> = {}): Promise<Response> {
  return exports.default.fetch(new Request(`${GRUNDADRESSE}${pfad}`, { headers: kopf }));
}

export function betrete(raum: string): Promise<Response> {
  return rufe(raumpfad(raum), { Upgrade: 'websocket' });
}

export async function verbinde(raum: string): Promise<WebSocket> {
  const { webSocket } = await betrete(raum);
  if (webSocket === null) {
    throw new Error('keine Verbindung');
  }
  webSocket.accept();
  return webSocket;
}

export function naechste(verbindung: WebSocket): Promise<unknown> {
  return new Promise((fertig) => {
    verbindung.addEventListener('message', ({ data }) => fertig(JSON.parse(String(data))), {
      once: true,
    });
  });
}

export function schluss(verbindung: WebSocket): Promise<number> {
  return new Promise((fertig) => {
    verbindung.addEventListener('close', ({ code }) => fertig(code), { once: true });
  });
}
