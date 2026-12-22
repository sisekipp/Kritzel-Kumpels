import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { waehleDateiweg } from '../../src/protokoll/dateiweg.ts';

const hier = 'https://spiel.example';
const dateien = ['/', '/assets/index-1.js'];
const anfrage = { method: 'GET', mode: 'cors', origin: hier, pathname: '/assets/index-1.js' };

describe('Weg einer Anfrage durch den Service Worker', () => {
  it('holt Spieldateien zuerst vom Gerät und die Seite zuerst aus dem Netz', () => {
    expect(waehleDateiweg(anfrage, hier, dateien)).toBe('datei');
    const seite = { ...anfrage, mode: 'navigate', pathname: '/' };
    expect(waehleDateiweg(seite, hier, dateien)).toBe('seite');
  });

  it('fasst fremde Adressen und schreibende Anfragen nicht an', () => {
    const fremd = { ...anfrage, origin: 'https://woanders.example' };
    expect(waehleDateiweg(fremd, hier, dateien)).toBe('unberuehrt');
    expect(waehleDateiweg({ ...anfrage, method: 'PUT' }, hier, dateien)).toBe('unberuehrt');
  });

  it('fasst nichts an, was nicht zur Fassung gehört, erst recht keine Spielstände', () => {
    void fc.assert(
      fc.property(
        fc.webPath(),
        fc.constantFrom('cors', 'navigate', 'same-origin'),
        (rest, mode) => {
          const pathname = `/api${rest}`;
          expect(waehleDateiweg({ ...anfrage, mode, pathname }, hier, dateien)).toBe('unberuehrt');
        },
      ),
    );
  });
});
