import { describe, expect, it } from 'vite-plus/test';
import {
  istFrei,
  linienhoehe,
  luftDarueber,
  schiebe,
  standhoehe,
  ueberschneiden,
  umriss,
} from '../../src/spiel/kern/welt.ts';
import { welt } from './hilfe.ts';

const block = { links: 100, rechts: 200, unten: 50, oben: 150 };
const masse = { breite: 20, hoehe: 40 };
const bei = (x: number, y: number) => umriss({ x, y }, masse);

describe('ueberschneiden', () => {
  it('zählt bloßes Berühren an keiner Seite', () => {
    expect(ueberschneiden(block, bei(150, 100))).toBe(true);
    for (const daneben of [bei(90, 100), bei(210, 100), bei(150, 150), bei(150, 10)]) {
      expect(ueberschneiden(block, daneben)).toBe(false);
      expect(ueberschneiden(daneben, block)).toBe(false);
    }
  });
});

describe('istFrei', () => {
  const ort = welt({ breite: 1000, decke: 300 }, block);

  it('verlangt Platz im Hindernis, an den Rändern und unter der Decke', () => {
    expect(istFrei(ort, bei(500, 0))).toBe(true);
    expect(istFrei(ort, bei(150, 100))).toBe(false);
    expect(istFrei(ort, bei(9, 0))).toBe(false);
    expect(istFrei(ort, bei(10, 0))).toBe(true);
    expect(istFrei(ort, bei(990, 0))).toBe(true);
    expect(istFrei(ort, bei(991, 0))).toBe(false);
    expect(istFrei(ort, bei(500, 260))).toBe(true);
    expect(istFrei(ort, bei(500, 261))).toBe(false);
  });
});

describe('linienhoehe', () => {
  const linie = [
    { x: 100, y: 0 },
    { x: 200, y: 50 },
    { x: 300, y: 10 },
  ];

  it.each([
    [0, 0],
    [100, 0],
    [150, 25],
    [200, 50],
    [250, 30],
    [300, 10],
    [900, 10],
  ])('ist bei x = %i gleich %i', (x, hoehe) => {
    expect(linienhoehe(linie, x)).toBe(hoehe);
  });

  it('ist ohne Punkte null', () => {
    expect(linienhoehe([], 5)).toBe(0);
  });
});

describe('standhoehe', () => {
  const brett = [
    { x: 300, y: 80 },
    { x: 400, y: 80 },
  ];
  const ort = welt({ linien: [brett] }, block);

  it('findet die höchste erreichbare Fläche', () => {
    expect(standhoehe(ort, bei(150, 200))).toBe(150);
    expect(standhoehe(ort, bei(150, 138))).toBe(150);
    expect(standhoehe(ort, bei(150, 137))).toBe(0);
    expect(standhoehe(ort, bei(350, 100))).toBe(80);
    expect(standhoehe(ort, bei(350, 60))).toBe(0);
  });

  it('trägt am Rand, solange die Figur noch übersteht', () => {
    expect(standhoehe(ort, bei(209, 200))).toBe(150);
    expect(standhoehe(ort, bei(210, 200))).toBe(0);
    expect(standhoehe(ort, bei(91, 200))).toBe(150);
    expect(standhoehe(ort, bei(90, 200))).toBe(0);
    expect(standhoehe(ort, bei(409, 200))).toBe(80);
    expect(standhoehe(ort, bei(410, 200))).toBe(0);
    expect(standhoehe(ort, bei(291, 200))).toBe(80);
    expect(standhoehe(ort, bei(290, 200))).toBe(0);
  });

  it('meldet einen Abgrund und übergeht leere Linien', () => {
    expect(standhoehe(welt({ kaesten: [], linien: [[]] }), bei(150, 200))).toBe(-Infinity);
  });
});

describe('schiebe', () => {
  const ort = welt({ breite: 1000 }, block, { ...block, links: 300, rechts: 400 });

  it('reicht höchstens bis zum nächsten Hindernis', () => {
    expect(schiebe(ort, bei(50, 60), 100)).toBe(40);
    expect(schiebe(ort, bei(50, 60), 15)).toBe(15);
    expect(schiebe(ort, bei(230, 60), 100)).toBe(60);
    expect(schiebe(ort, bei(250, 60), -100)).toBe(-40);
    expect(schiebe(ort, bei(480, 60), -100)).toBe(-70);
    expect(schiebe(ort, bei(90, 60), 5)).toBe(0);
    expect(schiebe(ort, bei(210, 60), -5)).toBe(0);
  });

  it('läuft über und unter Hindernissen hindurch', () => {
    expect(schiebe(ort, bei(50, 150), 100)).toBe(100);
    expect(schiebe(ort, bei(50, 10), 100)).toBe(100);
    expect(schiebe(ort, bei(250, 150), -100)).toBe(-100);
  });

  it('endet an den Rändern der Welt', () => {
    expect(schiebe(ort, bei(30, 200), -100)).toBe(-20);
    expect(schiebe(ort, bei(980, 200), 100)).toBe(10);
  });
});

describe('luftDarueber', () => {
  const ort = welt({ decke: 500 }, block, { ...block, unten: 250, oben: 300 });

  it('misst bis zum nächsten Hindernis über dem Kopf oder bis zur Decke', () => {
    expect(luftDarueber(ort, bei(150, 0))).toBe(10);
    expect(luftDarueber(ort, bei(150, 10))).toBe(0);
    expect(luftDarueber(ort, bei(150, 160))).toBe(50);
    expect(luftDarueber(ort, bei(210, 0))).toBe(460);
    expect(luftDarueber(ort, bei(90, 0))).toBe(460);
    expect(luftDarueber(ort, bei(150, 300))).toBe(160);
  });
});
