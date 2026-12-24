import { expect, it } from 'vite-plus/test';
import { leseSpielbeginn } from '../../src/spiel/kern/spielbeginn.ts';

it.each([
  ['', { imLevel: false, nummer: 1, ort: undefined }],
  ['?level=1&ort=9600', { imLevel: true, nummer: 1, ort: 9600 }],
  ['?level=6&ort=weit', { imLevel: true, nummer: 6, ort: undefined }],
  ['?level=10', { imLevel: true, nummer: 10, ort: undefined }],
  ['?level=40', { imLevel: true, nummer: 40, ort: undefined }],
  ['?level=41', { imLevel: false, nummer: 1, ort: undefined }],
  ['?ort=-5', { imLevel: false, nummer: 1, ort: undefined }],
  ['?ort=0', { imLevel: false, nummer: 1, ort: undefined }],
])('liest „%s“', (adresszusatz, { nummer, ...erwartet }) => {
  const { eintrag, ...rest } = leseSpielbeginn(adresszusatz);
  expect(rest).toEqual(erwartet);
  expect(eintrag.nummer).toBe(nummer);
});
