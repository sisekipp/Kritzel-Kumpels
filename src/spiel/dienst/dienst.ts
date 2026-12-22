import { waehleDateiweg } from '../../protokoll/dateiweg.ts';

/** Service Worker: hält die Spieldateien einer Fassung auf dem Gerät bereit. */
declare const self: ServiceWorkerGlobalScope;
/** Trägt der Bauschritt in `werkzeug/auslieferung.ts` ein. */
declare const AUSLIEFERUNG: {
  readonly fassung: string;
  readonly dateien: readonly string[];
};

const VORNAME = 'kritzel-kumpels-';
const GEDULD_MS = 3000;
const { fassung, dateien } = AUSLIEFERUNG;
const fach = `${VORNAME}${fassung}`;

async function legeBereit(): Promise<void> {
  const speicher = await caches.open(fach);
  await speicher.addAll(dateien.map((datei) => new Request(datei, { cache: 'no-cache' })));
}

async function raeumeAltesWeg(): Promise<void> {
  const namen = await caches.keys();
  const alte = namen.filter((name) => name.startsWith(VORNAME) && name !== fach);
  await Promise.all(alte.map((name) => caches.delete(name)));
  await self.clients.claim();
}

async function vomGeraet(anfrage: Request): Promise<Response | undefined> {
  const speicher = await caches.open(fach);
  // Angaben hinter dem Fragezeichen liest nur das Spiel selbst
  return speicher.match(anfrage, { ignoreSearch: true });
}

async function liefereDatei(anfrage: Request): Promise<Response> {
  return (await vomGeraet(anfrage)) ?? fetch(anfrage);
}

async function liefereSeite(anfrage: Request): Promise<Response> {
  try {
    const antwort = await fetch(anfrage, { signal: AbortSignal.timeout(GEDULD_MS) });
    if (antwort.ok) {
      return antwort;
    }
  } catch {
    // Ohne Netz oder bei zu langsamem Netz genügt die gemerkte Seite
  }
  return liefereDatei(anfrage);
}

self.addEventListener('install', (ereignis) => ereignis.waitUntil(legeBereit()));
self.addEventListener('activate', (ereignis) => ereignis.waitUntil(raeumeAltesWeg()));
// Die Seite schickt nur diese eine Nachricht: Sie ist fertig geladen, die neue Fassung darf übernehmen
self.addEventListener('message', () => void self.skipWaiting());
self.addEventListener('fetch', (ereignis) => {
  const { request } = ereignis;
  const { method, mode, url } = request;
  const { origin, pathname } = new URL(url);
  const weg = waehleDateiweg({ method, mode, origin, pathname }, self.location.origin, dateien);
  if (weg !== 'unberuehrt') {
    ereignis.respondWith(weg === 'seite' ? liefereSeite(request) : liefereDatei(request));
  }
});
