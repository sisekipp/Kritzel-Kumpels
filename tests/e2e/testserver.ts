import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, relative } from 'node:path';

const ORDNER = '.cloudflare/output/v1/workers/default/assets';
const ARTEN: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
};

function liesFassung(): Map<string, Buffer> {
  const dateien = readdirSync(ORDNER, { recursive: true, withFileTypes: true });
  return new Map(
    dateien
      .filter((eintrag) => eintrag.isFile())
      .map(({ name, parentPath }) => {
        const datei = join(parentPath, name);
        return [`/${relative(ORDNER, datei)}`, readFileSync(datei)] as const;
      }),
  );
}

const ersetze = (text: string) =>
  text.replaceAll(/index-[\w-]+\.js/gu, 'index-neu.js').replace(/("fassung":")/u, '$1neu');

/** Dieselben Dateien, aber mit anderem Namen für das Spiel, wie nach einer Änderung am Code. */
function alsNeueFassung(alt: ReadonlyMap<string, Buffer>): Map<string, Buffer> {
  return new Map(
    [...alt].map(([pfad, inhalt]) => {
      const aendert = pfad === '/index.html' || pfad === '/dienst.js';
      return [ersetze(pfad), aendert ? Buffer.from(ersetze(inhalt.toString())) : inhalt] as const;
    }),
  );
}

export interface Testserver {
  readonly adresse: string;
  readonly veroeffentlicheNeue: () => void;
  readonly halteAn: () => Promise<void>;
}

/** Liefert das gebaute Spiel aus, kann eine neue Fassung veröffentlichen und ganz ausfallen. */
export async function starteTestserver(): Promise<Testserver> {
  let dateien = liesFassung();
  const server = createServer(({ url }, antwort) => {
    const { pathname } = new URL(url ?? '/', 'http://localhost');
    const pfad = pathname === '/' ? '/index.html' : pathname;
    const inhalt = dateien.get(pfad);
    antwort.writeHead(inhalt === undefined ? 404 : 200, {
      'content-type': ARTEN[extname(pfad)] ?? 'text/plain',
      'cache-control': 'public, max-age=0, must-revalidate',
    });
    antwort.end(inhalt);
  });
  await new Promise<void>((bereit) => {
    server.listen(0, '127.0.0.1', bereit);
  });
  const lage: AddressInfo | string | null = server.address();
  const port = typeof lage === 'object' ? lage?.port : undefined;
  return {
    adresse: `http://localhost:${port}`,
    veroeffentlicheNeue: () => {
      dateien = alsNeueFassung(dateien);
    },
    halteAn: () =>
      new Promise((fertig) => {
        server.close(() => fertig());
        server.closeAllConnections();
      }),
  };
}
