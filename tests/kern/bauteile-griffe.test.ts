import { describe, expect, it } from 'vite-plus/test';
import { greifeZu, haenge, ortDesGriffs } from '../../src/spiel/kern/bauteile/griffe.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import type { Ballon, Liane } from '../../src/spiel/kern/bauteile/teile.ts';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { umriss } from '../../src/spiel/kern/welt.ts';
import { fuehreVor, mal, mitTeilen, steht, taste } from './hilfe.ts';

const LIANE: Liane = {
  id: 'l',
  art: 'liane',
  ort: { x: 700, y: 640 },
  laenge: 400,
  ausschlag: 300,
  dauer: 160,
};
const BALLON: Ballon = {
  id: 'b',
  art: 'ballon',
  ort: { x: 500, y: 220 },
  weg: { x: 200, y: 300 },
  dauer: 400,
};
const { hoehe } = figurdaten('original1');
const inDerLuft = { ...steht('original1', 500, 100), amBoden: false, luftschritte: 24 };
const umrissVon = ({ x, y }: { x: number; y: number }) => umriss({ x, y }, figurdaten('original1'));

const teile = { ...KEINE_BAUTEILE, griffe: [LIANE, BALLON] };
const greife = (y: number, x = 500) =>
  greifeZu(teile, { ...inDerLuft, x, y }, umrissVon({ x, y }), 0)?.id;
const lass = (uhr: number, laufen: -1 | 0 | 1) =>
  haenge(inDerLuft, LIANE, taste({ laufen, springt: true }), { hoehe, uhr });

describe('ortDesGriffs', () => {
  it('lässt die Liane wie ein Pendel schwingen', () => {
    expect(ortDesGriffs(LIANE, 0)).toEqual({ x: 700, y: 240 });
    const rechts = ortDesGriffs(LIANE, 40);
    expect(rechts.x).toBeCloseTo(700 + Math.sin(0.75) * 400);
    expect(rechts.y).toBeCloseTo(640 - Math.cos(0.75) * 400);
    expect(ortDesGriffs(LIANE, 120).x).toBeCloseTo(700 - Math.sin(0.75) * 400);
  });

  it('lässt den Ballon steigen und wieder sinken', () => {
    expect(ortDesGriffs(BALLON, 0)).toEqual({ x: 500, y: 220 });
    expect(ortDesGriffs(BALLON, 200)).toEqual({ x: 700, y: 520 });
    expect(ortDesGriffs(BALLON, 400).y).toBeCloseTo(220);
  });
});

describe('greifeZu', () => {
  it('erwischt nur mit dem Oberkörper, was nahe genug ist', () => {
    expect(greife(220 - hoehe * 0.75)).toBe('b');
    expect(greife(220 - hoehe - 47)).toBeUndefined();
    expect(greife(220 - hoehe - 45)).toBe('b');
    expect(greife(220 - hoehe / 2 + 47)).toBeUndefined();
    expect(greife(240 - hoehe * 0.75, 700)).toBe('l');
  });

  it('greift weder vom Boden noch gleich nach dem Loslassen zu', () => {
    const flaeche = umrissVon({ x: 500, y: 100 });
    expect(greifeZu(teile, inDerLuft, flaeche, 0)?.id).toBe('b');
    expect(greifeZu(teile, { ...inDerLuft, amBoden: true }, flaeche, 0)).toBeUndefined();
    expect(greifeZu(teile, { ...inDerLuft, luftschritte: 23 }, flaeche, 0)).toBeUndefined();
    expect(greifeZu(teile, { ...inDerLuft, griffpause: 1 }, flaeche, 0)).toBeUndefined();
  });
});

describe('haenge', () => {
  it('hält die Hände am Griff und schaut in Laufrichtung', () => {
    const haengend = haenge(inDerLuft, BALLON, taste({ laufen: -1 }), { hoehe: 100, uhr: 200 });
    expect(haengend).toMatchObject({ x: 700, y: 432, griff: 'b', steigen: 0, blick: -1 });
    expect(haenge(haengend, BALLON, taste({}), { hoehe: 100, uhr: 200 }).blick).toBe(-1);
  });

  it('springt mit dem Schwung der Liane ab', () => {
    const { griff, steigen, wurf, luftschritte } = lass(0, 0);
    expect({ griff, steigen, luftschritte }).toEqual({ griff: '', steigen: 980, luftschritte: 8 });
    expect(wurf).toBeGreaterThan(650);
    expect(lass(80, 0).wurf).toBeLessThan(-650);
    expect(lass(41, 0).wurf).toBe(0);
  });

  it('schaut dorthin, wohin der Schwung sie trägt', () => {
    expect(lass(0, 0).blick).toBe(1);
    expect(lass(80, 0).blick).toBe(-1);
    expect(lass(41, 0).blick).toBe(1);
  });

  it('fliegt gedrückt immer ein gutes Stück in die gewünschte Richtung', () => {
    expect(lass(41, 1).wurf).toBe(460);
    expect(lass(0, -1).wurf).toBe(-460);
    expect(lass(0, 1).wurf).toBeCloseTo(lass(0, 0).wurf);
    const schnell = { ...LIANE, dauer: 100 };
    const springt = taste({ laufen: 1, springt: true });
    expect(haenge(inDerLuft, schnell, springt, { hoehe, uhr: 0 }).wurf).toBe(780);
  });
});

describe('Griffe im Level', () => {
  const level = mitTeilen({ griffe: [BALLON] });
  const sprung = [{ springt: true }, ...mal(40)];

  it('trägt die Figur nach oben, bis sie loslässt', () => {
    const verlauf = fuehreVor(level, [...sprung, ...mal(160)]);
    const gegriffen = verlauf.find(({ figur }) =>
      figur.vorfaelle.some(({ art }) => art === 'gegriffen'),
    );
    expect(gegriffen?.griff).toBe('b');
    expect(verlauf.at(-1)?.x).toBeCloseTo(700, 0);
    expect(verlauf.at(-1)?.y).toBeGreaterThan(300);
    expect(verlauf.at(-1)?.figur.schwimmt).toBe(false);
    const los = [{ springt: true, laufen: 1 }, ...mal(120)] as const;
    const danach = fuehreVor(level, [...sprung, ...mal(160), ...los]);
    expect(danach.at(-1)).toMatchObject({ griff: '', amBoden: true, y: 0 });
  });

  it('lässt auch den Superhund los, während er fliegt', () => {
    const fliegt = { einsatz: true } as const;
    const hin = [...sprung, ...mal(20, fliegt)];
    const los = [{ ...fliegt, springt: true }, ...mal(60, fliegt)];
    const hund = setzeEin(steht('superhund'));
    const griffe = fuehreVor(level, [...hin, ...los], hund).map(({ griff }) => griff);
    expect(griffe[hin.length - 1]).toBe('b');
    expect(new Set(griffe.slice(hin.length))).toEqual(new Set(['']));
  });

  it('sammelt unterwegs alles ein', () => {
    const stifte = [{ id: 's', x: 700, y: 480 }];
    const { zustand } = fuehreVor({ ...level, stifte }, [...sprung, ...mal(160)]).at(-1) ?? {};
    expect(zustand?.stifte.has('s')).toBe(true);
  });
});
