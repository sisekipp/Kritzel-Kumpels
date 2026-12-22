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

interface Rauschen {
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
function rausche(ziel: AudioNode, { von, bis, dauer, laut }: Rauschen): void {
  const { context } = ziel;
  const laenge = Math.ceil(context.sampleRate * dauer);
  const puffer = new AudioBuffer({ length: laenge, sampleRate: context.sampleRate });
  const werte = puffer.getChannelData(0);
  for (let i = 0; i < laenge; i += 1) {
    werte[i] = Math.random() * 2 - 1;
  }
  const jetzt = context.currentTime;
  const quelle = new AudioBufferSourceNode(context, { buffer: puffer });
  const filter = new BiquadFilterNode(context, { type: 'bandpass', frequency: von, Q: 0.9 });
  filter.frequency.exponentialRampToValueAtTime(bis, jetzt + dauer);
  const huelle = new GainNode(context, { gain: 0 });
  huelle.gain.linearRampToValueAtTime(laut, jetzt + dauer * 0.25);
  huelle.gain.linearRampToValueAtTime(0, jetzt + dauer);
  quelle.connect(filter).connect(huelle).connect(ziel);
  quelle.start();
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
};

const GERAUSCHT: Partial<Record<Geraeusch, Rauschen>> = {
  landung: { von: 1800, bis: 700, dauer: 0.1, laut: 0.12 },
  pups: { von: 420, bis: 160, dauer: 0.3, laut: 0.2 },
  aufraeumen: { von: 900, bis: 2600, dauer: 0.35, laut: 0.2 },
  wind: { von: 300, bis: 1300, dauer: 2.6, laut: 0.35 },
};

export function erzeugeGeraeusch(geraet: AudioContext, geraeusch: Geraeusch): void {
  for (const { nach = 0, ...ton } of TOENE[geraeusch]) {
    erzeugeTon(geraet.destination, { ...ton, beginn: geraet.currentTime + nach });
  }
  const rauschen = GERAUSCHT[geraeusch];
  if (rauschen !== undefined) {
    rausche(geraet.destination, rauschen);
  }
}
