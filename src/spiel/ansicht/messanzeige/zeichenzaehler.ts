/** Zählt die Zeichenaufrufe an die Grafikkarte, indem sich der Zähler vor die WebGL-Befehle setzt. */
export class Zeichenzaehler {
  #seitLetztem = 0;

  constructor(gl: WebGLRenderingContext) {
    const elemente = gl.drawElements.bind(gl);
    const felder = gl.drawArrays.bind(gl);
    gl.drawElements = (...werte) => {
      this.#seitLetztem += 1;
      elemente(...werte);
    };
    gl.drawArrays = (...werte) => {
      this.#seitLetztem += 1;
      felder(...werte);
    };
  }

  /** Anzahl seit dem letzten Aufruf. */
  nimm(): number {
    const anzahl = this.#seitLetztem;
    this.#seitLetztem = 0;
    return anzahl;
  }
}
