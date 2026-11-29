export type Fmt = 'money' | 'short' | 'int' | 'pct' | 'text';

const nf0 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 });

/** Formato chileno: separador de miles con punto, abreviaturas "M" (millones) y "mil". */
export function fmt(value: number | string | null | undefined, kind: Fmt = 'int'): string {
  if (value === null || value === undefined || value === '') return '–';
  if (typeof value === 'string') return value;
  switch (kind) {
    case 'money':
      return (value < 0 ? '-$' : '$') + nf0.format(Math.abs(value));
    case 'short': {
      const a = Math.abs(value);
      if (a >= 1e6) return nf1.format(value / 1e6) + ' M';
      if (a >= 1e3) return nf1.format(value / 1e3) + ' mil';
      return nf0.format(value);
    }
    case 'pct':
      return nf1.format(value) + '%';
    case 'text':
      return String(value);
    default:
      return nf0.format(value);
  }
}

/** Máximo "redondo" para los ejes. */
export function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * p;
}
