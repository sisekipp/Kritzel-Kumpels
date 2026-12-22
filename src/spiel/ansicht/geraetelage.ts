import type { Geraetelage } from '../kern/geraet.ts';

export function liesGeraetelage(): Geraetelage {
  const alsApp = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  return {
    istApple: 'standalone' in navigator && navigator.maxTouchPoints > 1,
    // Auch das Vollbild des Browsers meldet sich als `fullscreen`
    istApp: alsApp && document.fullscreenElement === null,
    kannVollbild: document.fullscreenEnabled,
  };
}
