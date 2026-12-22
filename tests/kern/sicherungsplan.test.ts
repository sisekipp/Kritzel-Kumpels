import { describe, expect, it } from 'vite-plus/test';
import { Sicherungsplan } from '../../src/spiel/kern/sicherungsplan.ts';

function geaendertBei(zeit: number): Sicherungsplan {
  const plan = new Sicherungsplan();
  plan.aendere(zeit);
  return plan;
}

describe('Sicherungsplan', () => {
  it('ruht ohne Änderung, auch wenn Eile gewünscht ist', () => {
    const plan = new Sicherungsplan();
    plan.eile(0);
    expect(plan.istFaellig(1e9)).toBe(false);
  });

  it('sichert zwei Sekunden nach der ersten Änderung, auch wenn weitere folgen', () => {
    const plan = geaendertBei(1000);
    plan.aendere(2500);
    expect(plan.istFaellig(2999)).toBe(false);
    expect(plan.istFaellig(3000)).toBe(true);
  });

  it('startet nichts Zweites, solange eine Sicherung unterwegs ist, vergisst aber keine Änderung', () => {
    const plan = geaendertBei(0);
    plan.beginne();
    expect(plan.istFaellig(1e6)).toBe(false);
    plan.aendere(5000);
    expect(plan.istFaellig(1e6)).toBe(false);
    plan.gelang();
    expect(plan.istFaellig(6999)).toBe(false);
    expect(plan.istFaellig(7000)).toBe(true);
  });

  it('ist nach einer gelungenen Sicherung fertig', () => {
    const plan = geaendertBei(0);
    plan.beginne();
    plan.gelang();
    expect(plan.istFaellig(1e9)).toBe(false);
  });

  it('versucht es nach Fehlern in wachsenden Abständen bis zu einer Minute', () => {
    const plan = geaendertBei(0);
    for (const wartezeit of [5000, 10_000, 20_000, 40_000, 60_000, 60_000]) {
      plan.beginne();
      plan.scheiterte(100);
      expect(plan.istFaellig(100 + wartezeit - 1)).toBe(false);
      expect(plan.istFaellig(100 + wartezeit)).toBe(true);
    }
    plan.beginne();
    plan.gelang();
    plan.aendere(0);
    plan.beginne();
    plan.scheiterte(0);
    expect(plan.istFaellig(5000)).toBe(true);
  });

  it('wartet nicht länger, wenn die Verbindung zurück ist', () => {
    const plan = geaendertBei(0);
    plan.beginne();
    plan.scheiterte(0);
    plan.eile(10);
    expect(plan.istFaellig(9)).toBe(false);
    expect(plan.istFaellig(10)).toBe(true);
    plan.eile(50);
    expect(plan.istFaellig(10)).toBe(true);
  });
});
