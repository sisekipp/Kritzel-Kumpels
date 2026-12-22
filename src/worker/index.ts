import { exports } from 'cloudflare:workers';
import { raumAusPfad } from '../protokoll/raum.ts';

export { Weiterleitung } from './weiterleitung.ts';

/** Nur Anfragen unter `/api/` erreichen den Worker, alles andere sind statische Dateien. */
export default {
  fetch(anfrage: Request): Response | Promise<Response> {
    const raum = raumAusPfad(new URL(anfrage.url).pathname);
    if (raum === undefined) {
      return new Response('Nicht gefunden', { status: 404 });
    }
    if (anfrage.headers.get('Upgrade') !== 'websocket') {
      return new Response('WebSocket erwartet', { status: 426 });
    }
    return exports.Weiterleitung.getByName(raum).fetch(anfrage);
  },
} satisfies ExportedHandler;
