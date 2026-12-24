import { exports } from 'cloudflare:workers';
import { runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test';
import { describe, expect, it } from 'vite-plus/test';
import { berechtigung } from '../../src/protokoll/spielcode.ts';
import {
  FORMATKOPF,
  LEERER_SPIELSTAND,
  MAX_SPIELSTAND_BYTES,
  nurLevel,
  SPIELSTANDPFAD,
} from '../../src/protokoll/spielstand.ts';
import type { Spielstand } from '../../src/protokoll/spielstand.ts';

let naechste = 0;
/** Jeder Test bekommt eigene Codes und eine eigene Herkunft, damit sich keine zwei stören. */
const eigenes = () => {
  naechste += 1;
  return { code: `TEST${String(naechste).padStart(8, '0')}`, ip: `192.0.2.${naechste}` };
};

type Gast = ReturnType<typeof eigenes>;

function rufe(
  { code, ip }: Gast,
  method: string,
  body?: BodyInit,
  format: string = FORMATKOPF.wert,
): Promise<Response> {
  return exports.default.fetch(
    new Request(`https://spiel.test${SPIELSTANDPFAD}`, {
      method,
      headers: {
        Authorization: berechtigung(code),
        'CF-Connecting-IP': ip,
        [FORMATKOPF.name]: format,
      },
      ...(body === undefined ? {} : { body }),
    }),
  );
}

const stand = (teil: Partial<Spielstand>): Spielstand => ({ ...LEERER_SPIELSTAND, ...teil });
const sichere = (gast: Gast, teil: Partial<Spielstand>) =>
  rufe(gast, 'PUT', JSON.stringify(stand(teil)));
const halter = ({ code }: Gast) => exports.Spielstandhalter.getByName(code);

describe('Spielstand über HTTP', () => {
  it('sichert und lädt mit 200', async () => {
    const gast = eigenes();
    expect(
      (await sichere(gast, { ...nurLevel(1, { stifte: 7 }), figuren: ['alien'] })).status,
    ).toBe(200);
    const antwort = await rufe(gast, 'GET');
    expect(antwort.status).toBe(200);
    expect(antwort.headers.get('Cache-Control')).toBe('no-store');
    expect(await antwort.json()).toEqual(
      stand({ ...nurLevel(1, { stifte: 7 }), figuren: ['alien'] }),
    );
  });

  it('meldet einen unbekannten Code mit 404 und legt dabei nichts an', async () => {
    const gast = eigenes();
    expect((await rufe(gast, 'GET')).status).toBe(404);
    expect((await rufe(gast, 'DELETE')).status).toBe(204);
    await runInDurableObject(halter(gast), async (_, { storage }) => {
      expect((await storage.list()).size).toBe(0);
      expect(await storage.getAlarm()).toBeNull();
    });
  });

  it('führt zwei Geräte ohne Verlust zusammen', async () => {
    const gast = eigenes();
    await Promise.all([
      sichere(gast, { ...nurLevel(1, { stifte: 40 }), figuren: ['superhund'] }),
      sichere(gast, { ...nurLevel(1, { stifte: 12, geschafft: true }), figuren: ['pupsmann'] }),
    ]);
    expect(await (await rufe(gast, 'GET')).json()).toEqual(
      stand({
        ...nurLevel(1, { stifte: 40, geschafft: true }),
        figuren: ['pupsmann', 'superhund'],
      }),
    );
  });

  it('nimmt Stände älterer Fassungen an und ergänzt sie', async () => {
    const gast = eigenes();
    await sichere(gast, nurLevel(2, { sterne: 1 }));
    const alt = { format: 1, figuren: ['oma'], stifte: 9, geschafft: true, zeitpunkt: 0 };
    const antwort = await rufe(gast, 'PUT', JSON.stringify(alt));
    expect(antwort.status).toBe(200);
    expect(await antwort.json()).toEqual({
      ...LEERER_SPIELSTAND,
      figuren: ['oma'],
      level: LEERER_SPIELSTAND.level.map((leer, i) => ({
        ...leer,
        ...[{ stifte: 9, geschafft: true }, { sterne: 1 }][i],
      })),
    });
  });

  it('antwortet Seiten, die das neue Format noch nicht kennen, im alten', async () => {
    const gast = eigenes();
    await sichere(gast, { ...nurLevel(1, { stifte: 9, sterne: 3 }), figuren: ['oma'] });
    const alt = { format: 1, figuren: ['oma'], stifte: 9, geschafft: false, zeitpunkt: 0 };
    expect(await (await rufe(gast, 'GET', undefined, '')).json()).toEqual(alt);
  });

  it('schickt Seiten aus der Zeit mit sechs Leveln nur diese sechs', async () => {
    const gast = eigenes();
    await sichere(gast, nurLevel(7, { stifte: 9 }));
    const antwort: unknown = await (await rufe(gast, 'GET', undefined, '2')).json();
    expect(antwort).toEqual({ ...LEERER_SPIELSTAND, level: LEERER_SPIELSTAND.level.slice(0, 6) });
  });

  it('trennt verschiedene Codes', async () => {
    const [a, b] = [eigenes(), eigenes()];
    await sichere(a, { figuren: ['oma'] });
    await sichere(b, { figuren: ['koch'] });
    expect(await (await rufe(b, 'GET')).json()).toEqual(stand({ figuren: ['koch'] }));
  });

  it('lehnt Ungültiges mit 400 ab und behält den alten Stand', async () => {
    const gast = eigenes();
    await sichere(gast, { figuren: ['oma'] });
    const gefaelscht = JSON.stringify({ ...LEERER_SPIELSTAND, figuren: ['mario'] });
    expect((await rufe(gast, 'PUT', gefaelscht)).status).toBe(400);
    expect((await rufe(gast, 'PUT')).status).toBe(400);
    expect(await (await rufe(gast, 'GET')).json()).toEqual(stand({ figuren: ['oma'] }));
  });

  it('verlangt einen Spielcode', async () => {
    const adresse = `https://spiel.test${SPIELSTANDPFAD}`;
    expect((await exports.default.fetch(new Request(adresse))).status).toBe(400);
  });

  it('kennt nur drei Methoden', async () => {
    expect((await rufe(eigenes(), 'POST', '{}')).status).toBe(405);
  });

  it('lehnt mehr als 8 KB mit 413 ab, auch ohne Längenangabe', async () => {
    const gast = eigenes();
    const genau = JSON.stringify(LEERER_SPIELSTAND).padEnd(MAX_SPIELSTAND_BYTES);
    expect((await rufe(gast, 'PUT', genau)).status).toBe(200);
    expect((await rufe(gast, 'PUT', `${genau} `)).status).toBe(413);
    const strom = new Blob([`${genau} `]).stream();
    expect((await rufe(gast, 'PUT', strom)).status).toBe(413);
  });

  it('drosselt auffällig viele Anfragen mit 429, andere Herkunft bleibt frei', async () => {
    const [gast, anderer] = [eigenes(), eigenes()];
    const antworten = await Promise.all(Array.from({ length: 70 }, () => rufe(gast, 'GET')));
    expect(antworten.filter(({ status }) => status === 429).length).toBeGreaterThan(0);
    expect((await rufe(anderer, 'GET')).status).toBe(404);
  });
});

describe('Löschen und Ablauf', () => {
  it('beantwortet nach dem Löschen alles mit 410 und legt den Stand nicht neu an', async () => {
    const gast = eigenes();
    await sichere(gast, { figuren: ['oma'] });
    expect((await rufe(gast, 'DELETE')).status).toBe(204);
    expect((await sichere(gast, { figuren: ['oma'] })).status).toBe(410);
    expect((await rufe(gast, 'GET')).status).toBe(410);
    await runInDurableObject(halter(gast), async (_, { storage }) => {
      expect([...(await storage.list()).keys()]).toEqual(['geloescht']);
    });
  });

  it('merkt sich ein Ende in zwölf Monaten und verschiebt es bei jeder Nutzung', async () => {
    const gast = eigenes();
    await sichere(gast, { figuren: ['oma'] });
    await runInDurableObject(halter(gast), async (_, { storage }) => {
      const tage = ((await storage.getAlarm()) ?? 0) / 86_400_000 - Date.now() / 86_400_000;
      expect(tage).toBeGreaterThan(364);
      expect(tage).toBeLessThan(367);
      await storage.setAlarm(Date.now() + 60_000);
    });
    await rufe(gast, 'GET');
    await runInDurableObject(halter(gast), async (_, { storage }) => {
      expect((await storage.getAlarm()) ?? 0).toBeGreaterThan(Date.now() + 86_400_000);
    });
  });

  it.each(['Stand', 'Löschmarke'])('räumt nach Ablauf alles weg: %s', async (art) => {
    const gast = eigenes();
    await sichere(gast, { figuren: ['oma'] });
    if (art === 'Löschmarke') {
      await rufe(gast, 'DELETE');
    }
    expect(await runDurableObjectAlarm(halter(gast))).toBe(true);
    expect((await rufe(gast, 'GET')).status).toBe(404);
  });
});
