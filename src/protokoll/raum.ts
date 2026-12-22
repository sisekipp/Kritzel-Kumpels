const RAUMNAME = /^[a-z0-9]{4,32}$/;
const RAUMPFAD = /^\/api\/prototyp\/([^/]+)$/;

export function istRaumname(name: string): boolean {
  return RAUMNAME.test(name);
}

export function raumpfad(name: string): string {
  return `/api/prototyp/${name}`;
}

/** Liefert den Raumnamen aus einem Pfad oder `undefined`, wenn er keiner ist. */
export function raumAusPfad(pfad: string): string | undefined {
  const name = RAUMPFAD.exec(pfad)?.[1];
  return name !== undefined && istRaumname(name) ? name : undefined;
}
