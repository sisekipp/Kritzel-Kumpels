import { describe, expect, it } from 'vite-plus/test';
import { LIEDER } from '../../../src/spiel/kern/musik/lieder.ts';
import { Playlist } from '../../../src/spiel/kern/musik/playlist.ts';

const titel = (playlist: Playlist, runden: number) =>
  Array.from({ length: runden }, () => playlist.naechsteRunde().titel);

describe('Playlist', () => {
  it('beginnt auf der Karte und wechselt nach drei Runden das Lied', () => {
    const playlist = new Playlist();
    const [a, b] = LIEDER.karte.map((lied) => lied.titel);
    expect(playlist.ort).toBe('karte');
    expect(titel(playlist, 7)).toEqual([a, a, a, b, b, b, a]);
  });

  it('beginnt an einem neuen Ort von vorne, am alten läuft sie weiter', () => {
    const playlist = new Playlist();
    playlist.ueberspringe();
    titel(playlist, 2);
    expect(playlist.geheNach('karte')).toBe(false);
    expect(playlist.aktuelles).toBe(LIEDER.karte[1]);
    expect(playlist.geheNach('strand')).toBe(true);
    expect(playlist.ort).toBe('strand');
    expect(titel(playlist, 4).at(-1)).toBe(LIEDER.strand[1].titel);
  });

  it('überspringt ein Lied und spielt das nächste wieder dreimal', () => {
    const playlist = new Playlist();
    playlist.geheNach('wiese');
    titel(playlist, 2);
    playlist.ueberspringe();
    expect(titel(playlist, 4)).toEqual([
      ...Array.from({ length: 3 }, () => LIEDER.wiese[1].titel),
      LIEDER.wiese[2].titel,
    ]);
  });
});
