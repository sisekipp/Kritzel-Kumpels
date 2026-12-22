import { describe, expect, it } from 'vite-plus/test';
import { MAX_NACHRICHTEN_PRO_SEKUNDE } from '../../src/protokoll/grenzen.ts';
import { schreibeNachricht } from '../../src/protokoll/nachrichten.ts';
import { betrete, naechste, rufe, schluss, verbinde } from './hilfe.ts';

const zustand = { art: 'zustand', x: 5, y: 6, blick: 1 } as const;

describe('HTTP-Schnittstelle', () => {
  it('antwortet auf unbekannte Pfade mit 404', async () => {
    expect((await rufe('/api/anderes')).status).toBe(404);
  });

  it('verlangt eine WebSocket-Verbindung', async () => {
    expect((await rufe('/api/prototyp/abcd')).status).toBe(426);
  });
});

describe('Weiterleitung', () => {
  it('reicht Zustände an das andere Gerät weiter', async () => {
    const [a, b] = [await verbinde('paar'), await verbinde('paar')];
    const empfangen = naechste(b);
    a.send(schreibeNachricht(zustand));
    expect(await empfangen).toEqual(zustand);
  });

  it('schickt ein Echo nur an den Absender zurück', async () => {
    const [a, b] = [await verbinde('echo'), await verbinde('echo')];
    const [beiA, beiB] = [naechste(a), naechste(b)];
    a.send(schreibeNachricht({ art: 'echo', gesendet: 42 }));
    expect(await beiA).toEqual({ art: 'echo', gesendet: 42 });
    a.send(schreibeNachricht(zustand));
    expect(await beiB).toEqual(zustand);
  });

  it('nimmt höchstens zwei Geräte auf', async () => {
    await verbinde('voll');
    await verbinde('voll');
    expect((await betrete('voll')).status).toBe(409);
  });

  it('trennt verschiedene Räume', async () => {
    const [a, b, fremd] = [await verbinde('eins'), await verbinde('eins'), await verbinde('zwei')];
    const beiFremd: unknown[] = [];
    fremd.addEventListener('message', ({ data }) => beiFremd.push(data));
    const empfangen = naechste(b);
    a.send(schreibeNachricht(zustand));
    await empfangen;
    expect(beiFremd).toEqual([]);
  });

  it('meldet dem anderen Gerät den Abschied und gibt den Platz frei', async () => {
    const [a, b] = [await verbinde('ende'), await verbinde('ende')];
    const empfangen = naechste(b);
    a.close(1000, 'fertig');
    expect(await empfangen).toEqual({ art: 'abschied' });
    expect((await betrete('ende')).status).toBe(101);
  });

  it('trennt Geräte, die Ungültiges senden', async () => {
    const a = await verbinde('unfug');
    const ende = schluss(a);
    a.send('{"art":"chat"}');
    expect(await ende).toBe(1008);
  });

  it('trennt Geräte, die zu oft senden', async () => {
    const a = await verbinde('flut');
    const ende = schluss(a);
    for (let i = 0; i < MAX_NACHRICHTEN_PRO_SEKUNDE * 2 + 1; i += 1) {
      a.send(schreibeNachricht(zustand));
    }
    expect(await ende).toBe(1008);
  });
});
