// Preferencia del sistema operativo: si se pide menos movimiento, la escena
// detiene sus animaciones decorativas (escultura, gemas, partículas, portal).
export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
