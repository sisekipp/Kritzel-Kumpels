import type { Lies } from './fahrgeschaefte.ts';
import type { Bauteile } from './teile.ts';
import { zahl } from './umrechner.ts';
import type { Umrechner } from './umrechner.ts';

/** Liest, was unter den Füßen kippt, sinkt oder klingt. */
export function leseNachgiebiges(
  lies: Lies,
  um: Umrechner,
): Pick<Bauteile, 'wippen' | 'sinkbretter' | 'klangtasten'> {
  return {
    wippen: lies('wippen', (o) => {
      const { links, rechts, oben } = um.kasten(o);
      const drehpunkt = { x: (links + rechts) / 2, y: oben };
      return { id: String(o.id), drehpunkt, breite: o.breite };
    }),
    sinkbretter: lies('sinkbretter', (o) => {
      const { links, rechts, oben } = um.kasten(o);
      return { id: String(o.id), links, rechts, oben, tiefe: zahl(o, 'tiefe') };
    }),
    klangtasten: lies('klangtasten', (o) => {
      const { links, rechts, oben } = um.kasten(o);
      return { id: String(o.id), links, rechts, oben, ton: zahl(o, 'ton') };
    }),
  };
}
