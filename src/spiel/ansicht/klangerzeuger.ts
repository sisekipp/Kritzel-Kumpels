import type { Geraeusch } from './geraeusch.ts';

interface Ton {
  readonly form: OscillatorType;
  readonly von: number;
  readonly bis?: number;
  readonly beginn: number;
  readonly dauer: number;
  readonly laut: number;
}

type Klangteil = Omit<Ton, 'beginn'> & { readonly nach?: number };

type Rauschteil = Omit<Rauschen, 'beginn'>;

interface Rauschen {
  readonly beginn: number;
  readonly von: number;
  readonly bis: number;
  readonly dauer: number;
  readonly laut: number;
}

/** Ein Ton, der weich einsetzt, ausklingt und auf Wunsch seine Höhe verändert. */
export function erzeugeTon(ziel: AudioNode, ton: Ton): void {
  const { form, von, bis = von, beginn, dauer, laut } = ton;
  const quelle = new OscillatorNode(ziel.context, { type: form, frequency: von });
  const huelle = new GainNode(ziel.context, { gain: 0 });
  quelle.frequency.setValueAtTime(von, beginn);
  quelle.frequency.exponentialRampToValueAtTime(bis, beginn + dauer);
  huelle.gain.setValueAtTime(0, beginn);
  huelle.gain.linearRampToValueAtTime(laut, beginn + 0.012);
  huelle.gain.exponentialRampToValueAtTime(0.0001, beginn + dauer);
  quelle.connect(huelle).connect(ziel);
  quelle.start(beginn);
  quelle.stop(beginn + dauer + 0.02);
}

/** Gefiltertes Rauschen für Papier, Wind und Pups. */
export function rausche(ziel: AudioNode, rauschen: Rauschen): void {
  const { von, bis, beginn, dauer, laut } = rauschen;
  const { context } = ziel;
  const laenge = Math.ceil(context.sampleRate * dauer);
  const puffer = new AudioBuffer({ length: laenge, sampleRate: context.sampleRate });
  const werte = puffer.getChannelData(0);
  for (let i = 0; i < laenge; i += 1) {
    werte[i] = Math.random() * 2 - 1;
  }
  const quelle = new AudioBufferSourceNode(context, { buffer: puffer });
  const filter = new BiquadFilterNode(context, { type: 'bandpass', frequency: von, Q: 0.9 });
  filter.frequency.setValueAtTime(von, beginn);
  filter.frequency.exponentialRampToValueAtTime(bis, beginn + dauer);
  const huelle = new GainNode(context, { gain: 0 });
  huelle.gain.setValueAtTime(0, beginn);
  huelle.gain.linearRampToValueAtTime(laut, beginn + dauer * 0.25);
  huelle.gain.linearRampToValueAtTime(0, beginn + dauer);
  quelle.connect(filter).connect(huelle).connect(ziel);
  quelle.start(beginn);
}

const leiter = (form: OscillatorType, laut: number, ...toene: number[]): Klangteil[] =>
  toene.map((von, i) => ({ form, von, dauer: 0.16, laut, nach: i * 0.09 }));

const TOENE: Readonly<Record<Geraeusch, readonly Klangteil[]>> = {
  sprung: [{ form: 'sine', von: 300, bis: 620, dauer: 0.16, laut: 0.12 }],
  stift: leiter('triangle', 0.12, 1047, 1568),
  fund: leiter('triangle', 0.15, 523, 659, 784, 1047, 1319),
  pups: [
    { form: 'sawtooth', von: 150, bis: 72, dauer: 0.32, laut: 0.14 },
    { form: 'square', von: 96, bis: 58, dauer: 0.26, laut: 0.06, nach: 0.05 },
  ],
  landung: [{ form: 'sine', von: 150, bis: 70, dauer: 0.09, laut: 0.1 }],
  aufraeumen: [{ form: 'sine', von: 420, bis: 110, dauer: 0.35, laut: 0.12 }],
  sturz: [{ form: 'triangle', von: 520, bis: 130, dauer: 0.5, laut: 0.12 }],
  wechsel: leiter('sine', 0.12, 587, 880),
  'zu-eng': leiter('triangle', 0.12, 220, 196),
  faehnchen: leiter('triangle', 0.12, 659, 988, 1319),
  ziel: leiter('triangle', 0.16, 523, 659, 784, 1047, 784, 1047, 1319, 1568),
  wind: [],
  feder: [{ form: 'triangle', von: 180, bis: 900, dauer: 0.28, laut: 0.16 }],
  kanone: [{ form: 'sine', von: 190, bis: 45, dauer: 0.4, laut: 0.3 }],
  stups: leiter('square', 0.05, 392, 784),
  schalter: leiter('triangle', 0.13, 392, 523, 659),
  stern: leiter('sine', 0.13, 784, 988, 1175, 1568, 1976),
  zauber: leiter('triangle', 0.12, 523, 659, 831, 1047, 1319, 1661, 2093),
  quietsch: [
    { form: 'sine', von: 700, bis: 1250, dauer: 0.12, laut: 0.1 },
    { form: 'sine', von: 1200, bis: 800, dauer: 0.12, laut: 0.08, nach: 0.1 },
  ],
  platsch: [{ form: 'sine', von: 420, bis: 160, dauer: 0.18, laut: 0.08 }],
  plopp: [{ form: 'sine', von: 260, bis: 980, dauer: 0.09, laut: 0.2 }],
  trommel: [{ form: 'sine', von: 160, bis: 62, dauer: 0.3, laut: 0.34 }],
  hammer: [{ form: 'square', von: 340, bis: 210, dauer: 0.07, laut: 0.07 }],
  schild: leiter('triangle', 0.09, 1175, 1760),
  wuff: [
    { form: 'sawtooth', von: 330, bis: 190, dauer: 0.1, laut: 0.1 },
    { form: 'sawtooth', von: 380, bis: 200, dauer: 0.12, laut: 0.12, nach: 0.17 },
  ],
  loeschen: leiter('sine', 0.12, 494, 659, 988),
  wecken: [
    { form: 'triangle', von: 160, bis: 520, dauer: 0.4, laut: 0.16 },
    { form: 'triangle', von: 784, dauer: 0.16, laut: 0.12, nach: 0.35 },
    { form: 'triangle', von: 1047, dauer: 0.16, laut: 0.12, nach: 0.44 },
  ],
  bauen: leiter('square', 0.06, 262, 330, 392, 523, 659),
  kueken: [
    { form: 'sine', von: 1900, bis: 2700, dauer: 0.07, laut: 0.12 },
    { form: 'sine', von: 2100, bis: 3000, dauer: 0.08, laut: 0.13, nach: 0.11 },
    { form: 'sine', von: 2000, bis: 2600, dauer: 0.1, laut: 0.1, nach: 0.23 },
  ],
};

const GERAUSCHT: Partial<Record<Geraeusch, Rauschteil>> = {
  landung: { von: 1800, bis: 700, dauer: 0.1, laut: 0.12 },
  pups: { von: 420, bis: 160, dauer: 0.3, laut: 0.2 },
  aufraeumen: { von: 900, bis: 2600, dauer: 0.35, laut: 0.2 },
  kanone: { von: 700, bis: 120, dauer: 0.4, laut: 0.4 },
  platsch: { von: 900, bis: 2400, dauer: 0.3, laut: 0.22 },
  trommel: { von: 500, bis: 160, dauer: 0.12, laut: 0.2 },
  wind: { von: 300, bis: 1300, dauer: 2.6, laut: 0.35 },
  hammer: { von: 2400, bis: 900, dauer: 0.06, laut: 0.22 },
  loeschen: { von: 3800, bis: 700, dauer: 0.8, laut: 0.3 },
  bauen: { von: 1500, bis: 500, dauer: 0.3, laut: 0.2 },
};

const GRUNDTON = 262;
/** Halbtöne der Dur-Tonleiter. */
const DUR = [0, 2, 4, 5, 7, 9, 11];

/** Klingt wie ein Spielzeugklavier: ein heller Anschlag über einem weichen Ton. */
export function erzeugeTastenton(geraet: AudioContext, stufe: number): void {
  const halbtoene =
    (DUR[(stufe - 1) % DUR.length] ?? 0) + 12 * Math.floor((stufe - 1) / DUR.length);
  const von = GRUNDTON * 2 ** (halbtoene / 12);
  const beginn = geraet.currentTime;
  erzeugeTon(geraet.destination, { form: 'triangle', von, beginn, dauer: 0.7, laut: 0.2 });
  erzeugeTon(geraet.destination, { form: 'sine', von: von * 4, beginn, dauer: 0.16, laut: 0.06 });
}

export function erzeugeGeraeusch(geraet: AudioContext, geraeusch: Geraeusch): void {
  for (const { nach = 0, ...ton } of TOENE[geraeusch]) {
    erzeugeTon(geraet.destination, { ...ton, beginn: geraet.currentTime + nach });
  }
  const rauschen = GERAUSCHT[geraeusch];
  if (rauschen !== undefined) {
    rausche(geraet.destination, { ...rauschen, beginn: geraet.currentTime });
  }
}
