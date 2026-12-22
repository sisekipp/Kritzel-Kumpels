import { expect, it } from 'vite-plus/test';
import { leseSpielbeginn } from '../../src/spiel/kern/spielbeginn.ts';

it.each([
  ['', { imLevel: false, ort: undefined }],
  ['?level=1&ort=9600', { imLevel: true, ort: 9600 }],
  ['?level=2&ort=weit', { imLevel: false, ort: undefined }],
  ['?ort=-5', { imLevel: false, ort: undefined }],
  ['?ort=0', { imLevel: false, ort: undefined }],
])('liest „%s“', (adresszusatz, erwartet) => {
  expect(leseSpielbeginn(adresszusatz)).toEqual(erwartet);
});
