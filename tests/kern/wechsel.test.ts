import { describe, expect, it } from 'vite-plus/test';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { naechsteFigur, spielbareFiguren, wechsle } from '../../src/spiel/kern/wechsel.ts';
import { istFrei, umriss } from '../../src/spiel/kern/welt.ts';
import { steht, welt } from './hilfe.ts';

describe('Auswahl', () => {
  it('bietet die Startfigur und gefundene Figuren mit Fähigkeit an', () => {
    expect(spielbareFiguren(new Set())).toEqual(['original1']);
    expect(spielbareFiguren(new Set(['muellmann', 'koenig', 'superhund']))).toEqual([
      'original1',
      'superhund',
      'muellmann',
    ]);
  });

  it('nimmt mit eigenem Team genau dieses, auch wenn nichts oder anderes gefunden ist', () => {
    const team = ['ritter', 'superhund'] as const;
    expect(spielbareFiguren(new Set(['muellmann']), team)).toEqual([
      'original1',
      'superhund',
      'ritter',
    ]);
  });

  it('geht reihum und beginnt danach von vorn', () => {
    const auswahl = spielbareFiguren(new Set(['superhund', 'pupsmann']));
    expect(naechsteFigur('original1', auswahl)).toBe('pupsmann');
    expect(naechsteFigur('pupsmann', auswahl)).toBe('superhund');
    expect(naechsteFigur('superhund', auswahl)).toBe('original1');
    expect(naechsteFigur('original1', ['original1'])).toBe('original1');
  });
});

describe('wechsle', () => {
  it('ersetzt die Figur im Freien genau an derselben Stelle', () => {
    const vorher = { ...steht('original1', 500, 100), steigen: 300, blick: -1 as const };
    expect(wechsle(vorher, 'superhund', welt())).toEqual({ ...vorher, kennung: 'superhund' });
  });

  it('rückt an einer Wand nur so weit wie nötig zur Seite', () => {
    const wand = welt({}, { links: 530, rechts: 600, unten: 0, oben: 400 });
    const neu = wechsle(steht('original1', 500), 'superhund', wand);
    expect(neu?.x).toBe(450);
    expect(istFrei(wand, umriss(neu ?? steht('alien'), figurdaten('superhund')))).toBe(true);
    const links = welt({}, { links: 400, rechts: 470, unten: 0, oben: 400 });
    expect(wechsle(steht('original1', 500), 'superhund', links)?.x).toBe(550);
  });

  it('gelingt nicht, wenn die neue Figur nirgends hineinpasst', () => {
    const niedrig = welt({}, { links: 0, rechts: 4000, unten: 130, oben: 200 });
    expect(wechsle(steht('superhund'), 'original1', niedrig)).toBeUndefined();
    const schmal = welt(
      {},
      { links: 300, rechts: 450, unten: 0, oben: 400 },
      { links: 560, rechts: 700, unten: 0, oben: 400 },
    );
    expect(wechsle(steht('original1'), 'superhund', schmal)).toBeUndefined();
    expect(wechsle(steht('original1'), 'pupsmann', schmal)).toBeDefined();
  });
});
