/**
 * Generador de datos FICTICIOS con semilla fija (mismos números en cada carga).
 * Ningún valor de este portafolio proviene de datos reales de una empresa.
 */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MESES_LARGOS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

/** Estacionalidad genérica (no corresponde a ninguna empresa). */
const SEASON = [1.02, 0.86, 1.0, 0.97, 1.03, 1.08, 1.05, 0.98, 0.95, 1.04, 1.06, 1.14];

/**
 * Serie mensual ficticia: base × crecimiento anual × estacionalidad × ruido.
 * `months` limita los meses con datos (el año en curso queda incompleto).
 */
export function monthly(seed: number, base: number, growth: number, noise = 0.08, months = 12): (number | null)[] {
  const r = rng(seed);
  return SEASON.map((s, i) =>
    i < months ? Math.round(base * (1 + (growth * i) / 12) * s * (1 + (r() - 0.5) * 2 * noise)) : null
  );
}

export function sum(arr: (number | null)[]): number {
  return arr.reduce<number>((a, b) => a + (b ?? 0), 0);
}
