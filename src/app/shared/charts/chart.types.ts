import { Fmt } from '../fmt';

export interface Series {
  name: string;
  values: (number | null)[];
}

interface Base {
  title: string;
  note?: string;
  /** 2 = ocupa el ancho completo de la grilla */
  span?: 1 | 2;
}

export interface LineWidget extends Base {
  kind: 'line';
  labels: string[];
  series: Series[];
  fmt: Fmt;
}
export interface BarWidget extends Base {
  kind: 'bar';
  labels: string[];
  series: Series[];
  fmt: Fmt;
  log?: boolean;
}
export interface HBarWidget extends Base {
  kind: 'hbar';
  seriesNames: string[];
  items: { label: string; values: number[] }[];
  fmt: Fmt;
}
export interface DonutWidget extends Base {
  kind: 'donut';
  items: { label: string; value: number }[];
  fmt: Fmt;
}
export interface TableColumn {
  key: string;
  label: string;
  fmt: Fmt;
  tone?: boolean;
}
export interface TableWidget extends Base {
  kind: 'table';
  columns: TableColumn[];
  rows: Record<string, string | number | null>[];
  totals?: Record<string, string | number | null>;
}
export interface SimulatorWidget extends Base {
  kind: 'simulator';
}

/** Páginas de un reporte (p. ej. los botones de navegación de Power BI). */
export interface PagesWidget extends Base {
  kind: 'pages';
  items: { name: string; desc: string; visuals: string }[];
}

export type Widget = LineWidget | BarWidget | HBarWidget | DonutWidget | TableWidget | SimulatorWidget | PagesWidget;

export const seriesColor = (i: number) => `var(--s${(i % 6) + 1})`;
