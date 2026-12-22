import { describe, expect, it } from 'vite-plus/test';
import { LEERER_SPIELSTAND } from '../../src/protokoll/spielstand.ts';
import type { Spielstand } from '../../src/protokoll/spielstand.ts';
import { Ablage, Merkzettel } from '../../src/spiel/kern/ablage.ts';

const stand: Spielstand = { ...LEERER_SPIELSTAND, figuren: ['superhund'], stifte: 7 };

function verweigere(): never {
  throw new Error('kein Zugriff');
}

describe('Ablage', () => {
  it('behält alles über ein Neuladen hinweg', () => {
    const geraet = new Merkzettel();
    const vorher = new Ablage(geraet);
    vorher.spielstand = stand;
    vorher.spielcode = '0123456789AB';
    vorher.loeschauftrag = 'BA9876543210';
    vorher.gesperrt = true;
    vorher.tonwahl = { musik: false, geraeusche: true };
    const nachher = new Ablage(geraet);
    expect(nachher.spielstand).toEqual(stand);
    expect(nachher.spielcode).toBe('0123456789AB');
    expect(nachher.loeschauftrag).toBe('BA9876543210');
    expect(nachher.gesperrt).toBe(true);
    expect(nachher.tonwahl).toEqual({ musik: false, geraeusche: true });
    nachher.tonwahl = { musik: true, geraeusche: false };
    expect(nachher.tonwahl).toEqual({ musik: true, geraeusche: false });
  });

  it('hinterlässt nach dem Leeren nichts', () => {
    const geraet = new Merkzettel();
    const ablage = new Ablage(geraet);
    ablage.spielstand = stand;
    ablage.spielcode = '0123456789AB';
    ablage.gesperrt = true;
    ablage.tonwahl = { musik: false, geraeusche: false };
    const faecher = ['spielstand', 'spielcode', 'gesperrt', 'musik', 'geraeusche'];
    const lies = () => faecher.map((fach) => geraet.getItem(`kritzel-kumpels/${fach}`));
    expect(lies()).not.toContain(null);
    ablage.spielstand = undefined;
    ablage.spielcode = undefined;
    ablage.gesperrt = false;
    ablage.tonwahl = { musik: true, geraeusche: true };
    expect(lies()).toEqual([null, null, null, null, null]);
  });

  it('beginnt ohne Daten neu und mit Ton', () => {
    const ablage = new Ablage(new Merkzettel());
    expect(ablage.spielstand).toBeUndefined();
    expect(ablage.spielcode).toBeUndefined();
    expect(ablage.loeschauftrag).toBeUndefined();
    expect(ablage.gesperrt).toBe(false);
    expect(ablage.tonwahl).toEqual({ musik: true, geraeusche: true });
  });

  it.each(['{"format":1,', 'null', '{"format":99}', '[]'])(
    'übergeht einen beschädigten Spielstand: %s',
    (kaputt) => {
      const geraet = new Merkzettel();
      geraet.setItem('kritzel-kumpels/spielstand', kaputt);
      geraet.setItem('kritzel-kumpels/spielcode', '0123456789AB');
      const ablage = new Ablage(geraet);
      expect(ablage.spielstand).toBeUndefined();
      expect(ablage.spielcode).toBe('0123456789AB');
    },
  );

  it('läuft ohne Speichern weiter, wenn der Browser es verweigert', () => {
    const ablage = new Ablage({ getItem: verweigere, setItem: verweigere, removeItem: verweigere });
    expect(() => {
      ablage.spielstand = stand;
      ablage.spielcode = undefined;
    }).not.toThrow();
    expect(ablage.spielstand).toBeUndefined();
    expect(ablage.tonwahl).toEqual({ musik: true, geraeusche: true });
  });
});
