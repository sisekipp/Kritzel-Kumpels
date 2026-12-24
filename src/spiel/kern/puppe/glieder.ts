/** Was ein ausgeschnittenes Stück einer Figur ist. Davon hängt ab, wie es sich bewegt. */
export type Gliedrolle =
  | 'rumpf'
  | 'kopf'
  | 'arm'
  | 'beinVorn'
  | 'beinHinten'
  /** Dreht sich beim Fahren. */
  | 'rad'
  /** Hängt hinten lose dran: Schwanz oder Klopapier. */
  | 'schweif'
  | 'umhang'
  /** Steht daneben und hüpft mit, etwa der Hund an der Leine. */
  | 'begleiter'
  /** Schwebt in der Luft, etwa Noten oder Herzen. */
  | 'schwebt';
