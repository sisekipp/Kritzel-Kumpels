/** Crockford-Base32: ohne I, L, O und U, damit sich beim Abschreiben nichts verwechseln lässt. */
const ZEICHEN = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const LAENGE = 12;
const MUSTER = /^[0-9A-HJKMNP-TV-Z]{12}$/;
const GRUPPE = 4;

/** Zwölf Zeichen zu je fünf Bit ergeben 60 Bit Zufall. `zufall` muss kryptografisch sicher sein. */
export function erzeugeSpielcode(zufall: (platz: Uint8Array<ArrayBuffer>) => void): string {
  const bytes = new Uint8Array(LAENGE);
  zufall(bytes);
  return Array.from(bytes, (byte) => ZEICHEN.charAt(byte % ZEICHEN.length)).join('');
}

/** Liest einen abgetippten Code. Leerzeichen, Striche, Kleinschrift und verwechselte Zeichen sind erlaubt. */
export function leseSpielcode(text: string): string | undefined {
  const code = text
    .toUpperCase()
    .replaceAll(/[\s-]/g, '')
    .replaceAll('O', '0')
    .replaceAll(/[IL]/g, '1');
  return MUSTER.test(code) ? code : undefined;
}

export function zeigeSpielcode(code: string): string {
  return [0, 1, 2].map((i) => code.slice(i * GRUPPE, (i + 1) * GRUPPE)).join(' ');
}

export function berechtigung(code: string): string {
  return `Spielcode ${code}`;
}

/** Der Code reist nur in dieser Kopfzeile, damit er nie in einer protokollierten Adresse steht. */
export function codeAusBerechtigung(kopfzeile: string | null): string | undefined {
  const [art, code, ...rest] = (kopfzeile ?? '').split(' ');
  return art === 'Spielcode' && code !== undefined && rest.length === 0
    ? leseSpielcode(code)
    : undefined;
}
