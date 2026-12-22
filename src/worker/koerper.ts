import { MAX_SPIELSTAND_BYTES } from '../protokoll/spielstand.ts';

/** Liest den Inhalt einer Anfrage und bricht ab, sobald er zu groß wird, egal was der Absender behauptet. */
export async function leseBegrenzt(anfrage: Request): Promise<string | undefined> {
  const uebersetzer = new TextDecoder();
  let [text, bytes] = ['', 0];
  for await (const stueck of anfrage.body ?? []) {
    bytes += stueck.byteLength;
    if (bytes > MAX_SPIELSTAND_BYTES) {
      return undefined;
    }
    text += uebersetzer.decode(stueck, { stream: true });
  }
  return text + uebersetzer.decode();
}
