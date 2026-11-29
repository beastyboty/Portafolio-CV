import { Widget } from '../shared/charts/chart.types';
import { fmt } from '../shared/fmt';
import { MESES, MESES_LARGOS, monthly, rng, sum } from './fake';

/**
 * Paneles del portafolio.
 * IMPORTANTE: todas las cifras, productos, laboratorios, cadenas y clientes son FICTICIOS.
 * Solo se conserva la estructura (qué mide cada panel y cómo se navega), no los datos.
 */

export type Tool = 'Looker Studio' | 'Power BI' | 'HTML + IA';

export interface Kpi {
  label: string;
  value: string;
  delta?: string;
  tone?: 'good' | 'bad' | 'warn' | 'neutral';
}

export interface Dashboard {
  id: string;
  title: string;
  tool: Tool;
  area: string;
  summary: string;
  problem: string;
  features: string[];
  sources: string[];
  stack: string[];
  thumb: number[];
  kpis: Kpi[];
  widgets: Widget[];
}

const pct = (a: number, b: number) => ((a - b) / b) * 100;
const signed = (v: number) => (v >= 0 ? '+' : '') + fmt(v, 'pct');
const YEARS = ['2023', '2024', '2025', '2026'];
const M11 = 11; // el año en curso tiene datos hasta noviembre

/* ───────────────────────── 1. Ventas e-commerce ───────────────────────── */
const venta = [
  monthly(11, 52e6, 0.14),
  monthly(12, 76e6, 0.32),
  monthly(13, 112e6, 0.16),
  monthly(14, 138e6, 0.12, 0.08, M11),
];
const unidades = [
  monthly(21, 1850, 0.02, 0.12),
  monthly(22, 2050, 0.35, 0.1),
  monthly(23, 2900, 0.15, 0.08),
  monthly(24, 3600, 0.05, 0.1, M11),
];
const r1 = rng(31);
const ytd26 = sum(venta[3]);
const ytd25 = sum(venta[2].slice(0, M11));
const u26 = sum(unidades[3]);
const u25 = sum(unidades[2].slice(0, M11));
const boletas26 = Math.round(u26 / 2.85);
const semanas = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5'];

const ventasEcommerce: Dashboard = {
  id: 'ventas-ecommerce',
  title: 'Ventas e-commerce: evolución anual',
  tool: 'Looker Studio',
  area: 'E-commerce · Gerencia',
  summary: 'Comparativo de venta neta, unidades y boletas por mes y por semana del mes en curso, 4 años lado a lado.',
  problem:
    'La gerencia necesitaba ver de un vistazo si el mes va mejor o peor que el mismo mes de años anteriores, sin esperar el cierre ni armar planillas a mano.',
  features: [
    'Comparación año contra año por mes y por semana del mes en curso',
    'Filtros por SKU, nombre de producto (boleta y web), canal y periodo',
    'Tabla resumen con unidades, boletas, venta y margen por mes',
    'Detalle diario para revisar los últimos días',
  ],
  sources: ['Tabla de rentabilidad (documentos de venta)', 'Catálogo de productos web'],
  stack: ['BigQuery', 'Looker Studio', 'SQL'],
  thumb: venta[3].filter((v): v is number => v != null),
  kpis: [
    { label: 'Venta neta 2026 (ene–nov)', value: fmt(ytd26, 'short'), delta: signed(pct(ytd26, ytd25)) + ' vs 2025', tone: 'good' },
    { label: 'Unidades', value: fmt(u26), delta: signed(pct(u26, u25)) + ' vs 2025', tone: 'good' },
    { label: 'Boletas', value: fmt(boletas26), tone: 'neutral' },
    { label: 'Ticket promedio', value: fmt(Math.round(ytd26 / boletas26), 'money'), tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'line', span: 2, title: 'Venta neta por mes', note: 'Clic en la leyenda para ocultar un año',
      labels: MESES, series: YEARS.map((y, i) => ({ name: y, values: venta[i] })), fmt: 'money',
    },
    {
      kind: 'line', title: 'Unidades por mes', labels: MESES,
      series: YEARS.map((y, i) => ({ name: y, values: unidades[i] })), fmt: 'int',
    },
    {
      kind: 'bar', title: 'Mes en curso por semana', note: 'Venta neta de noviembre de cada año',
      labels: semanas,
      series: YEARS.map((y, i) => ({
        name: y,
        values: semanas.map((_, w) => Math.round(((venta[i][10] ?? 0) / 4.4) * (w === 4 ? 0.45 : 0.85 + r1() * 0.35))),
      })),
      fmt: 'money',
    },
    {
      kind: 'table', span: 2, title: 'Resumen mensual 2026',
      columns: [
        { key: 'mes', label: 'Mes', fmt: 'text' },
        { key: 'u', label: 'Unidades', fmt: 'int' },
        { key: 'b', label: 'Boletas', fmt: 'int' },
        { key: 'v', label: 'Venta neta', fmt: 'money' },
        { key: 'm', label: 'Margen $', fmt: 'money' },
        { key: 'mp', label: 'Margen %', fmt: 'pct' },
        { key: 'yoy', label: 'vs 2025', fmt: 'pct', tone: true },
      ],
      rows: MESES_LARGOS.slice(0, M11).map((mes, i) => {
        const v = venta[3][i]!;
        const mp = 12.5 + r1() * 4;
        return {
          mes, u: unidades[3][i], b: Math.round(unidades[3][i]! / 2.85), v,
          m: Math.round((v * mp) / 100), mp, yoy: pct(v, venta[2][i]!),
        };
      }),
    },
  ],
};

/* ───────────────────────── 2. Canales, categorías y top ───────────────────────── */
const r2 = rng(77);
const canales = ['Web', 'Venta asistida', 'Presencial', 'Convenios', 'Marketplace', 'Instituciones'];
const canalBase = [1.0, 0.85, 0.32, 0.6, 0.06, 0.04];
const totalCanal = 3.1e9;
const cats = ['Enf. específicas', 'Dermatología', 'Diabetes', 'Huesos y artic.', 'Respiratorio', 'Neuro', 'Dolor', 'Obesidad'];
const catBase = [820, 120, 110, 75, 26, 14, 10, 12].map((x) => x * 1e5);

const canalesDash: Dashboard = {
  id: 'canales-categorias',
  title: 'Canales, categorías, productos y laboratorios',
  tool: 'Looker Studio',
  area: 'Comercial · Marketing',
  summary: 'Dónde se vende (canal), qué se vende (categoría, tipo, crónico/agudo) y quién lo fabrica (laboratorio), por año.',
  problem:
    'Comercial y Marketing pedían rankings distintos cada semana. Un solo tablero con filtros encadenados reemplazó varios reportes manuales.',
  features: [
    'Venta por canal con boletas, unidades y total neto por año',
    'Top categorías, top productos, top laboratorios y top crónicos/agudos',
    'Filtros encadenados: canal → empresa → tipo → categoría → producto web',
    'Distribución por tipo de producto (medicamento, suplemento, dermocosmético, accesorio)',
  ],
  sources: ['Tabla de rentabilidad', 'Maestro de productos (categoría, laboratorio, uso)'],
  stack: ['BigQuery', 'Looker Studio', 'SQL'],
  thumb: [32, 41, 38, 52, 49, 61, 58, 66],
  kpis: [
    { label: 'Venta neta total (3 años)', value: fmt(totalCanal * 2.9, 'short'), tone: 'neutral' },
    { label: 'Canales activos', value: '6', tone: 'neutral' },
    { label: 'Categoría principal', value: '58%', delta: 'Enf. específicas', tone: 'neutral' },
    { label: 'Laboratorios con venta', value: '214', tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'table', span: 2, title: 'Venta por canal (2025)',
      columns: [
        { key: 'c', label: 'Canal', fmt: 'text' },
        { key: 'b', label: 'Boletas', fmt: 'int' },
        { key: 'u', label: 'Unidades', fmt: 'int' },
        { key: 'v', label: 'Total neto', fmt: 'money' },
        { key: 'p', label: '% venta', fmt: 'pct' },
        { key: 'yoy', label: 'vs 2024', fmt: 'pct', tone: true },
      ],
      rows: (() => {
        const tot = canalBase.reduce((a, b) => a + b, 0);
        return canales.map((c, i) => {
          const v = Math.round((totalCanal * canalBase[i]) / tot);
          const u = Math.round(v / (18000 + r2() * 90000));
          return { c, b: Math.round(u / (1.4 + r2() * 1.6)), u, v, p: (canalBase[i] / tot) * 100, yoy: (r2() - 0.3) * 60 };
        });
      })(),
    },
    {
      kind: 'bar', span: 2, title: 'Venta neta por categoría', labels: cats,
      series: ['2024', '2025', '2026'].map((y, k) => ({
        name: y, values: catBase.map((b) => Math.round(b * (0.8 + k * 0.12) * (0.75 + r2() * 0.5))),
      })),
      fmt: 'money',
    },
    {
      kind: 'hbar', title: 'Top productos', seriesNames: ['2024', '2025', '2026'], fmt: 'money',
      items: ['Producto A', 'Producto B', 'Producto C', 'Producto D', 'Producto E', 'Producto F', 'Producto G'].map((label, i) => ({
        label, values: [0, 1, 2].map(() => Math.round((210e6 / (i + 1.3)) * (0.5 + r2()))),
      })),
    },
    {
      kind: 'hbar', title: 'Top laboratorios (mayo)', seriesNames: ['2024', '2025', '2026'], fmt: 'money',
      items: ['Laboratorio A', 'Laboratorio B', 'Laboratorio C', 'Laboratorio D', 'Laboratorio E', 'Laboratorio F'].map((label, i) => ({
        label, values: [0, 1, 2].map((k) => Math.round((48e6 / (i * 1.8 + 1)) * (0.6 + k * 0.25 + r2() * 0.3))),
      })),
    },
    {
      kind: 'donut', title: 'Unidades por tipo de producto', fmt: 'int',
      items: [
        { label: 'Medicamento', value: 52363 },
        { label: 'Vitaminas y suplementos', value: 4620 },
        { label: 'Accesorios', value: 2910 },
        { label: 'Dermocosmético', value: 1480 },
      ],
    },
    {
      kind: 'hbar', title: 'Top crónicos vs agudos (2026)', seriesNames: ['Crónico', 'Agudo'], fmt: 'money',
      items: ['Categoría 1', 'Categoría 2', 'Categoría 3', 'Categoría 4'].map((label, i) => ({
        label, values: [Math.round(180e6 / (i + 1)), Math.round((60e6 / (i + 1)) * (0.6 + r2()))],
      })),
    },
  ],
};

/* ───────────────────────── 3. Clientes y CLTV ───────────────────────── */
const r3 = rng(105);
const nuevos = MESES.slice(0, M11).map(() => Math.round(1450 + r3() * 700));
const antiguos = MESES.slice(0, M11).map((_, i) => Math.round(2700 + i * 40 + r3() * 500));
const cltvRows = [
  ['0 meses', 14200, 1, 0, 98000],
  ['1 mes', 760, 2, 1, 245000],
  ['2 a 4 meses', 1770, 3, 3, 430000],
  ['5 a 15 meses', 2640, 5, 9, 810000],
  ['16+ meses', 1590, 9, 23, 2950000],
] as const;
const cltvTotal = cltvRows.reduce((a, r) => a + r[1], 0);

const clientesDash: Dashboard = {
  id: 'clientes-cltv',
  title: 'Clientes nuevos, recurrentes y CLTV',
  tool: 'Looker Studio',
  area: 'CRM · Marketing',
  summary: 'Clasifica cada compra como cliente nuevo o recurrente (por compra y por SKU) y calcula el Customer Lifetime Value por antigüedad.',
  problem:
    'Marketing necesitaba saber cuántos clientes vuelven a comprar y cuánto vale un cliente según cuánto tiempo lleva comprando, para decidir dónde invertir en retención.',
  features: [
    'Primera compra por RUT con funciones de ventana (ROW_NUMBER / MIN OVER)',
    'Estado "nuevo / antiguo" por compra y por SKU, más el despacho por separado',
    'CLTV por compra y por mes, segmentado por canal (e-commerce y venta asistida)',
    'Ficha de cliente: historial, canal preferido y productos comprados',
  ],
  sources: ['Tabla de rentabilidad', 'Clientes (RUT, último contacto)'],
  stack: ['BigQuery', 'Looker Studio', 'SQL · funciones de ventana'],
  thumb: antiguos,
  kpis: [
    { label: 'Clientes únicos (12 meses)', value: fmt(cltvTotal), tone: 'neutral' },
    { label: 'Recurrentes', value: fmt(((cltvTotal - cltvRows[0][1]) / cltvTotal) * 100, 'pct'), tone: 'good' },
    { label: 'Compras por cliente', value: '2,6', tone: 'neutral' },
    { label: 'CLTV cliente 16+ meses', value: fmt(cltvRows[4][4], 'money'), tone: 'good' },
  ],
  widgets: [
    {
      kind: 'line', span: 2, title: 'Clientes nuevos vs recurrentes por mes (2026)', labels: MESES.slice(0, M11),
      series: [
        { name: 'Cliente recurrente', values: antiguos },
        { name: 'Cliente nuevo', values: nuevos },
      ],
      fmt: 'int',
    },
    {
      kind: 'table', span: 2, title: 'Customer Lifetime Value por tiempo de vida',
      note: 'Tiempo de vida = meses entre la primera y la última compra',
      columns: [
        { key: 'r', label: 'Tiempo de vida', fmt: 'text' },
        { key: 'c', label: 'Clientes', fmt: 'int' },
        { key: 'p', label: 'Peso', fmt: 'pct' },
        { key: 'cp', label: 'Compras prom.', fmt: 'int' },
        { key: 'vm', label: 'Vida (meses)', fmt: 'int' },
        { key: 'cltv', label: 'CLTV por cliente', fmt: 'money' },
        { key: 'cm', label: 'CLTV por mes', fmt: 'money' },
      ],
      rows: cltvRows.map(([r, c, cp, vm, cltv]) => ({
        r, c, p: (c / cltvTotal) * 100, cp, vm, cltv, cm: vm ? Math.round(cltv / vm) : null,
      })),
    },
    {
      kind: 'donut', title: 'Venta por tipo de cliente', fmt: 'money',
      items: [
        { label: 'Cliente recurrente', value: 1.78e9 },
        { label: 'Cliente nuevo', value: 0.34e9 },
      ],
    },
    {
      kind: 'donut', title: 'Clientes por canal', fmt: 'int',
      items: [
        { label: 'Web', value: 15400 },
        { label: 'Venta asistida', value: 3600 },
        { label: 'Ambos canales', value: 1000 },
      ],
    },
  ],
};

/* ───────────────────────── 4. Recompra / descuento progresivo ───────────────────────── */
const r4 = rng(222);
const estados = [
  { label: 'Perdido', value: 2410 },
  { label: 'Al día', value: 980 },
  { label: 'Atrasado', value: 410 },
  { label: 'Próximo', value: 320 },
];
const productos = ['Producto A', 'Producto B', 'Producto C', 'Producto D', 'Producto E'];
const escalas = ['20-30-40', '40-45-50', '50-50-45', '30-30-40'];
const estadoTxt = ['Al día', 'Próximo', 'Atrasado', 'Perdido'];

const recompraDash: Dashboard = {
  id: 'recompra-descuento',
  title: 'Descuento progresivo y recompra',
  tool: 'Looker Studio',
  area: 'CRM · Fidelización',
  summary: 'Seguimiento de clientes inscritos en un programa de descuento progresivo: quién está al día, quién se atrasó y a quién contactar.',
  problem:
    'El call center no tenía una lista priorizada de a quién llamar. El panel estima la próxima compra de cada cliente y lo clasifica según los días de atraso.',
  features: [
    'Próxima compra estimada = última compra + días de duración × unidades',
    'Estados: al día, próximo, atrasado y perdido, con umbrales configurables',
    'Distribución por escala de descuento y días desde la última compra',
    'Lista de contacto lista para exportar al CRM',
  ],
  sources: ['Tabla de rentabilidad', 'Promociones (escalas de descuento)', 'Clientes'],
  stack: ['BigQuery', 'Looker Studio', 'SQL · DATE_DIFF / LAG'],
  thumb: [12, 18, 15, 22, 28, 25, 31, 35],
  kpis: [
    { label: 'Clientes en el programa', value: fmt(sum(estados.map((e) => e.value))), tone: 'neutral' },
    { label: 'Perdidos', value: fmt(estados[0].value), tone: 'bad' },
    { label: 'Al día', value: fmt(estados[1].value), tone: 'good' },
    { label: 'Atrasados', value: fmt(estados[2].value), tone: 'warn' },
    { label: 'Próximos a comprar', value: fmt(estados[3].value), tone: 'neutral' },
  ],
  widgets: [
    { kind: 'donut', title: 'Clientes por estado de recompra', items: estados, fmt: 'int' },
    {
      kind: 'bar', title: 'Días desde la última compra', labels: ['0-24', '25-30', '31-45', '46-60', '61-90', '90+'],
      series: [{ name: 'Clientes', values: [980, 320, 410, 395, 430, 1585] }], fmt: 'int',
    },
    {
      kind: 'hbar', title: 'Clientes por escala de descuento', seriesNames: ['Clientes'], fmt: 'int',
      items: escalas.map((label, i) => ({ label, values: [Math.round(2600 / (i * 1.9 + 1))] })),
    },
    {
      kind: 'bar', title: 'Clientes antiguos vs nuevos en el programa', labels: ['Antiguo', 'Nuevo'],
      series: [{ name: 'Clientes', values: [2480, 1640] }], fmt: 'int',
    },
    {
      kind: 'table', span: 2, title: 'Lista de contacto (ejemplo)', note: 'Clientes ficticios',
      columns: [
        { key: 'cli', label: 'Cliente', fmt: 'text' },
        { key: 'prod', label: 'Producto', fmt: 'text' },
        { key: 'esc', label: 'Escala', fmt: 'text' },
        { key: 'u', label: 'Unidades', fmt: 'int' },
        { key: 'ult', label: 'Última compra', fmt: 'text' },
        { key: 'dias', label: 'Días', fmt: 'int' },
        { key: 'est', label: 'Estado', fmt: 'text' },
      ],
      rows: Array.from({ length: 8 }, (_, i) => {
        const dias = Math.round(r4() * 110);
        const est = dias < 25 ? 0 : dias < 31 ? 1 : dias < 90 ? 2 : 3;
        return {
          cli: `Cliente #${String(1000 + Math.round(r4() * 8999))}`,
          prod: productos[i % productos.length],
          esc: escalas[i % escalas.length],
          u: 1 + Math.round(r4() * 10),
          ult: `${1 + Math.round(r4() * 27)} ${MESES[Math.round(r4() * 10)]} 2026`,
          dias,
          est: estadoTxt[est],
        };
      }),
    },
  ],
};

/* ───────────────────────── 5. Rentabilidad de un programa ───────────────────────── */
const r5 = rng(404);
const ventaProg = MESES.slice(0, M11).map(() => Math.round(32e6 + r5() * 16e6));
const margenProg = MESES.slice(0, M11).map((_, i) => -(48 - i * 2.1 + (r5() - 0.5) * 8));

const rentabDash: Dashboard = {
  id: 'rentabilidad-programa',
  title: 'Seguimiento de rentabilidad de un programa',
  tool: 'Looker Studio',
  area: 'Comercial · Gerencia',
  summary: 'Mide la venta y el margen de un programa de tratamiento (packs, descuento progresivo, precio normal) y cómo cambian los pacientes de dosis.',
  problem:
    'El programa se vendía con descuentos fuertes y nadie sabía cuánto margen se estaba invirtiendo. El panel muestra el margen por tipo de venta y la tendencia mes a mes.',
  features: [
    'Clasificación de cada línea de venta: pack, descuento progresivo, normal u otro producto',
    'Margen $ y % por mes, con la tendencia como línea',
    'Cambios de dosis por paciente (dosis 1 → dosis 2…) usando LAG sobre el historial',
    'Detalle por documento con referencia del pedido web',
  ],
  sources: ['Tabla de rentabilidad', 'Pedidos web (MongoDB → BigQuery)', 'Promociones'],
  stack: ['BigQuery', 'Looker Studio', 'SQL · LAG / STRING_AGG'],
  thumb: margenProg.map((m) => 60 + m),
  kpis: [
    { label: 'Venta neta', value: fmt(sum(ventaProg), 'short'), tone: 'neutral' },
    { label: 'Margen $', value: fmt(sum(ventaProg.map((v, i) => (v * margenProg[i]) / 100)), 'short'), tone: 'bad' },
    { label: 'Margen %', value: fmt(sum(ventaProg.map((v, i) => v * margenProg[i])) / sum(ventaProg), 'pct'), tone: 'bad' },
    { label: 'Pacientes', value: fmt(2180), tone: 'neutral' },
    { label: 'Órdenes', value: fmt(3040), tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'bar', title: 'Venta neta por mes', labels: MESES.slice(0, M11),
      series: [{ name: 'Venta neta', values: ventaProg }], fmt: 'money',
    },
    {
      kind: 'line', title: 'Margen % por mes', note: 'El margen negativo es la inversión comercial del programa',
      labels: MESES.slice(0, M11), series: [{ name: 'Margen %', values: margenProg }], fmt: 'pct',
    },
    {
      kind: 'table', span: 2, title: 'Margen por tipo de venta',
      columns: [
        { key: 't', label: 'Tipo de venta', fmt: 'text' },
        { key: 'c', label: 'Pacientes', fmt: 'int' },
        { key: 'u', label: 'Unidades', fmt: 'int' },
        { key: 'v', label: 'Venta neta', fmt: 'money' },
        { key: 'm', label: 'Margen $', fmt: 'money', tone: true },
        { key: 'mp', label: 'Margen %', fmt: 'pct', tone: true },
      ],
      rows: [
        ['Pack', 1610, 6010, 0.78, -46.2],
        ['Descuento progresivo', 400, 690, 0.11, -24.8],
        ['Normal', 450, 590, 0.09, -21.5],
        ['Otro producto', 1760, 3150, 0.025, 52.3],
      ].map(([t, c, u, share, mp]) => {
        const v = Math.round(sum(ventaProg) * (share as number));
        return { t, c, u, v, m: Math.round((v * (mp as number)) / 100), mp };
      }),
    },
    {
      kind: 'donut', title: 'Unidades por tipo de venta', fmt: 'int',
      items: [
        { label: 'Pack', value: 6010 },
        { label: 'Otro producto', value: 3150 },
        { label: 'Descuento progresivo', value: 690 },
        { label: 'Normal', value: 590 },
      ],
    },
    {
      kind: 'hbar', title: 'Cambios de dosis más frecuentes', seriesNames: ['Pacientes'], fmt: 'int',
      items: [
        { label: 'Dosis 1 → Dosis 2', values: [310] },
        { label: 'Dosis 1 + 2 → Dosis 3', values: [180] },
        { label: 'Dosis 2 → Dosis 3', values: [95] },
        { label: 'Dosis 3 → Dosis 2', values: [28] },
        { label: 'Dosis 1 → Dosis 3', values: [14] },
      ],
    },
  ],
};

/* ───────────────────────── 6. Links de pago ───────────────────────── */
const mesesPago = ['jul', 'ago', 'sep', 'oct', 'nov'];
const pagados = [302, 331, 188, 204, 96];
const rechaz = [33, 35, 190, 197, 210];
const anul = [4, 3, 0, 1, 1];

const pagosDash: Dashboard = {
  id: 'links-pago',
  title: 'Links de pago y estado de órdenes',
  tool: 'Looker Studio',
  area: 'E-commerce · Operaciones',
  summary: 'Órdenes generadas con link de pago: cuántas se pagan, cuántas se rechazan y qué productos se venden por este medio.',
  problem:
    'Un aumento de pagos rechazados pasaba desapercibido. El panel cruza las órdenes de MongoDB con su estado de pago y lo muestra por mes, cliente y producto.',
  features: [
    'Estados de pedido y de orden (pagado, rechazado, anulado, por pagar)',
    'Escala logarítmica para comparar estados de distinto tamaño',
    'Embudo de productos más presentes en los links de pago',
    'Detalle cliente → orden → productos al hacer clic',
  ],
  sources: ['Órdenes web (MongoDB)', 'Clientes'],
  stack: ['MongoDB', 'BigQuery', 'Looker Studio'],
  thumb: pagados,
  kpis: [
    { label: 'Órdenes totales', value: fmt(sum(pagados) + sum(rechaz) + sum(anul) + 2), tone: 'neutral' },
    { label: 'Pagadas', value: fmt(sum(pagados)), tone: 'good' },
    { label: 'Rechazadas', value: fmt(sum(rechaz)), tone: 'bad' },
    { label: 'Anuladas', value: fmt(sum(anul)), tone: 'warn' },
    { label: 'Por pagar', value: '2', tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'bar', span: 2, log: true, title: 'Órdenes por mes y estado', note: 'Escala logarítmica',
      labels: mesesPago,
      series: [
        { name: 'Pagadas', values: pagados },
        { name: 'Rechazadas', values: rechaz },
        { name: 'Anuladas', values: anul },
      ],
      fmt: 'int',
    },
    {
      kind: 'donut', title: 'Distribución de estados', fmt: 'int',
      items: [
        { label: 'Pagadas', value: sum(pagados) },
        { label: 'Rechazadas', value: sum(rechaz) },
        { label: 'Anuladas', value: sum(anul) },
        { label: 'Por pagar', value: 2 },
      ],
    },
    {
      kind: 'hbar', title: 'Productos más frecuentes en links de pago', seriesNames: ['Órdenes'], fmt: 'int',
      items: ['Producto A', 'Producto B', 'Producto C', 'Producto D', 'Producto E', 'Producto F'].map((label, i) => ({
        label, values: [[48, 28, 27, 21, 18, 14][i]],
      })),
    },
  ],
};

/* ───────────────────────── 7. Catálogo web, stock y precios ───────────────────────── */
const r7 = rng(707);
const semanasAno = Array.from({ length: 48 }, (_, i) => `S${i + 1}`);
let normal = 690e6;
const histNormal = semanasAno.map((_, i) => {
  normal *= 1 + (r7() - 0.42) * 0.015 + (i === 7 || i === 9 ? 0.04 : 0);
  return Math.round(normal);
});
const histOferta = histNormal.map((n, i) => Math.round(n * (0.05 + 0.02 * Math.sin(i / 5) + r7() * 0.01)));

const catalogoDash: Dashboard = {
  id: 'catalogo-precios',
  title: 'Catálogo web, stock e historial de precios',
  tool: 'Looker Studio',
  area: 'E-commerce · Pricing',
  summary: 'Estado de cada SKU publicado en la web, stock de bodegas e historial diario de precio normal y oferta con la promoción vigente.',
  problem:
    'Había productos "disponibles" en la web sin stock en bodega (y al revés). El panel cruza el back office con el inventario y guarda el historial de precios para auditar promociones.',
  features: [
    'SKU visibles por tipo y estado (disponible / agotado)',
    'Avisos cuando el estado web no calza con el stock de las bodegas',
    'Historial diario de precio normal y oferta con el nombre de la promoción',
    'Ficha de producto con fechas de creación y actualización',
  ],
  sources: ['Productos web (MongoDB back office)', 'Inventario de bodegas', 'Historial de precios'],
  stack: ['MongoDB', 'BigQuery', 'Looker Studio'],
  thumb: histNormal.filter((_, i) => i % 4 === 0),
  kpis: [
    { label: 'SKU publicados', value: fmt(3031), tone: 'neutral' },
    { label: 'Disponibles', value: fmt(2760), tone: 'good' },
    { label: 'Agotados', value: fmt(271), tone: 'bad' },
    { label: 'Con oferta activa', value: fmt(842), tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'line', span: 2, title: 'Suma de precios del catálogo por semana (2026)',
      note: 'Precio normal vs precio oferta', labels: semanasAno,
      series: [
        { name: 'Precio normal', values: histNormal },
        { name: 'Precio oferta', values: histOferta },
      ],
      fmt: 'money',
    },
    {
      kind: 'bar', title: 'SKU según estado en la web', labels: ['Medicamento', 'Suplementos', 'Dermocosm.', 'Accesorios'],
      series: [
        { name: 'Disponible', values: [2514, 173, 61, 12] },
        { name: 'Agotado', values: [238, 29, 1, 3] },
      ],
      fmt: 'int',
    },
    {
      kind: 'table', title: 'Avisos de estado y stock (ejemplo)',
      columns: [
        { key: 'sku', label: 'SKU', fmt: 'text' },
        { key: 'est', label: 'Estado web', fmt: 'text' },
        { key: 'b1', label: 'Bodega 1', fmt: 'int' },
        { key: 'b2', label: 'Bodega 2', fmt: 'int' },
        { key: 'av', label: 'Aviso', fmt: 'text' },
      ],
      rows: [
        { sku: 'SKU-2201', est: 'Disponible', b1: 0, b2: 0, av: 'Sin stock' },
        { sku: 'SKU-2207', est: 'Agotado', b1: 14, b2: 3, av: 'Con stock' },
        { sku: 'SKU-2311', est: 'Disponible', b1: 1, b2: 0, av: 'Cobertura < 7 días' },
        { sku: 'SKU-2409', est: 'Disponible', b1: 0, b2: 0, av: 'Sin stock' },
        { sku: 'SKU-2530', est: 'Agotado', b1: 6, b2: 0, av: 'Con stock' },
      ],
    },
  ],
};

/* ───────────────────────── 8. Panel de precios (HTML + IA) ───────────────────────── */
const preciosDash: Dashboard = {
  id: 'panel-precios',
  title: 'Panel de precios y rentabilidad',
  tool: 'HTML + IA',
  area: 'Pricing · Comercial · E-commerce',
  summary:
    'Aplicación web interactiva que diseñé para reunir rentabilidad, precios de la competencia, simulador de precios, recompra, migración de canales y auditoría de datos en un solo lugar.',
  problem:
    'Las herramientas de BI se quedaban cortas para simular precios y cruzar varias fuentes con reglas de negocio. Definí las reglas y la estructura y lo desarrollé como una app HTML a medida, apoyándome en IA para acelerar el desarrollo y automatizar parte del análisis.',
  features: [
    'Flujo de datos automatizado: vistas en BigQuery → modelo de Power BI → exportación con PowerShell y ADOMD.NET (consultas DAX) → archivo de datos del panel',
    'Simulador de precios: precio sugerido = cadena más barata − $5, con margen y venta recalculados al escribir',
    'Precios de la competencia por cadena (scraping) y alertas cuando una cadena cambia su precio',
    'Resumen CRM de productos foco con metas editables que se guardan para todo el equipo',
    'Recompra: próxima compra estimada por cliente según su propio ritmo de compra',
    'Migración de clientes entre canales (canal principal ahora vs 3 meses antes)',
    'Auditoría de canal de venta cruzando la rentabilidad con los pedidos web',
    'Carga de un Excel de pedidos que se procesa solo en el navegador (no se sube a ningún servidor)',
  ],
  sources: ['Tabla de rentabilidad', 'Pedidos web (MongoDB)', 'Scraping de precios de la competencia', 'Inventario de bodegas'],
  stack: ['BigQuery', 'Power BI (modelo)', 'HTML / JavaScript', 'PowerShell', 'IA generativa'],
  thumb: [20, 26, 24, 30, 29, 36, 41, 39, 47],
  kpis: [
    { label: 'SKU con match en la competencia', value: fmt(1184), tone: 'neutral' },
    { label: 'Cambios de precio detectados (semana)', value: fmt(236), tone: 'warn' },
    { label: 'Productos más caros que la competencia', value: fmt(97), tone: 'bad' },
    { label: 'Módulos del panel', value: '12', tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'simulator', span: 2, title: 'Simulador de precios (pruébalo)',
      note: 'Productos y cadenas ficticios. Cambia «Tu precio» o el margen objetivo.',
    },
    {
      kind: 'bar', title: 'Cambios de precio de la competencia por cadena', labels: ['Cadena 1', 'Cadena 2', 'Cadena 3', 'Cadena 4'],
      series: [
        { name: 'Subió', values: [42, 31, 18, 12] },
        { name: 'Bajó', values: [55, 38, 27, 13] },
      ],
      fmt: 'int',
    },
    {
      kind: 'donut', title: 'Posición de precio vs la cadena más barata', fmt: 'int',
      items: [
        { label: 'Más barato', value: 812 },
        { label: 'Igual (± $100)', value: 275 },
        { label: 'Más caro', value: 97 },
      ],
    },
    {
      kind: 'table', span: 2, title: 'Migración de clientes entre canales',
      note: 'Canal principal en el periodo vs los 3 meses anteriores',
      columns: [
        { key: 'antes', label: 'Canal antes → ahora', fmt: 'text' },
        { key: 'web', label: 'Web', fmt: 'int' },
        { key: 'asist', label: 'Venta asistida', fmt: 'int' },
        { key: 'pres', label: 'Presencial', fmt: 'int' },
        { key: 'total', label: 'Total', fmt: 'int' },
      ],
      rows: [
        { antes: 'Web', web: 3120, asist: 142, pres: 38, total: 3300 },
        { antes: 'Venta asistida', web: 96, asist: 840, pres: 21, total: 957 },
        { antes: 'Presencial', web: 54, asist: 17, pres: 410, total: 481 },
      ],
    },
  ],
};

/* ───────────────────────── 9. Power BI · Panel e-commerce (órdenes MongoDB) ───────────────────────── */
const r9 = rng(909);
const ventaMongo = MESES.slice(0, M11).map((_, i) => Math.round((88e6 + i * 2.6e6) * (0.85 + r9() * 0.3)));
const ordenesMongo = ventaMongo.map((v) => Math.round(v / (61000 + r9() * 9000)));
const totVenta = sum(ventaMongo);
const totOrd = sum(ordenesMongo);

const mongoDash: Dashboard = {
  id: 'powerbi-ecommerce-mongo',
  title: 'Panel e-commerce de órdenes (MongoDB)',
  tool: 'Power BI',
  area: 'E-commerce · CRM',
  summary:
    'Reporte de Power BI sobre las órdenes de la tienda online: venta, conversión, medios de pago, promociones, productos y pacientes nuevos vs antiguos.',
  problem:
    'Las órdenes de la web viven en MongoDB y no se podían analizar junto al resto de la información. Llevé esos documentos a BigQuery como un modelo estrella y armé un reporte con todas las métricas del e-commerce en una sola página.',
  features: [
    'Modelo estrella: vistas en BigQuery que aplanan los documentos de MongoDB (órdenes, detalle, promociones, clientes y productos)',
    'Más de 160 medidas DAX: venta, ticket, conversión, rechazo, reembolsos, variación vs mes y año anterior',
    'Segmentadores por canal, estado de pago, estado del pedido, medio de pago, pedido con cupón y con pack',
    'Clic en un cliente para ver solo sus pedidos; detalle por promoción y ranking de productos',
    'Reporte definido como código (formato PBIP/PBIR), generado con scripts de Python y con apoyo de IA',
  ],
  sources: ['Órdenes web (MongoDB → BigQuery)', 'Clientes y productos', 'Promociones aplicadas'],
  stack: ['Power BI', 'DAX', 'BigQuery', 'MongoDB', 'Python'],
  thumb: ventaMongo,
  kpis: [
    { label: 'Venta total', value: fmt(totVenta, 'short'), delta: '+11,8% vs año anterior', tone: 'good' },
    { label: 'Órdenes', value: fmt(totOrd), tone: 'neutral' },
    { label: 'Ticket promedio', value: fmt(Math.round(totVenta / totOrd), 'money'), tone: 'neutral' },
    { label: '% conversión', value: '61,4%', tone: 'warn' },
    { label: '% venta con promoción', value: '38,2%', tone: 'neutral' },
  ],
  widgets: [
    {
      kind: 'bar', span: 2, title: 'Venta mensual', labels: MESES.slice(0, M11),
      series: [{ name: 'Venta', values: ventaMongo }], fmt: 'money',
    },
    {
      kind: 'hbar', title: 'Venta por canal', seriesNames: ['Venta'], fmt: 'money',
      items: [
        { label: 'Web', values: [Math.round(totVenta * 0.71)] },
        { label: 'Venta asistida', values: [Math.round(totVenta * 0.22)] },
        { label: 'App', values: [Math.round(totVenta * 0.07)] },
      ],
    },
    {
      kind: 'donut', title: 'Venta por medio de pago', fmt: 'money',
      items: [
        { label: 'Tarjeta de crédito', value: Math.round(totVenta * 0.54) },
        { label: 'Tarjeta de débito', value: Math.round(totVenta * 0.29) },
        { label: 'Link de pago', value: Math.round(totVenta * 0.12) },
        { label: 'Transferencia', value: Math.round(totVenta * 0.05) },
      ],
    },
    {
      kind: 'bar', title: 'Órdenes creadas por estado del pedido', labels: ['Entregado', 'En preparación', 'Rechazado', 'Reembolsado', 'Abandonado'],
      series: [{ name: 'Órdenes', values: [Math.round(totOrd * 0.61), 96, Math.round(totOrd * 0.21), 74, Math.round(totOrd * 0.14)] }],
      fmt: 'int',
    },
    {
      kind: 'donut', title: 'Pacientes nuevos vs antiguos', fmt: 'int',
      items: [
        { label: 'Antiguos', value: 6120 },
        { label: 'Nuevos', value: 2470 },
      ],
    },
    {
      kind: 'hbar', title: 'Top productos por venta', seriesNames: ['Venta'], fmt: 'money',
      items: ['Producto A', 'Producto B', 'Producto C', 'Producto D', 'Producto E', 'Producto F'].map((label, i) => ({
        label, values: [Math.round((totVenta * 0.16) / (i * 0.8 + 1))],
      })),
    },
    {
      kind: 'table', span: 2, title: 'Detalle por promoción', note: 'Promociones ficticias',
      columns: [
        { key: 'p', label: 'Promoción', fmt: 'text' },
        { key: 'o', label: 'Órdenes', fmt: 'int' },
        { key: 'u', label: 'Unidades', fmt: 'int' },
        { key: 'v', label: 'Venta neta', fmt: 'money' },
        { key: 'd', label: 'Descuento', fmt: 'money' },
        { key: 'dp', label: '% descuento', fmt: 'pct' },
      ],
      rows: [
        ['Descuento progresivo', 1840, 3920, 0.12, 31.5],
        ['Pack 3x2', 1210, 3630, 0.1, 33.3],
        ['Cupón primera compra', 860, 1020, 0.03, 10],
        ['Precio web exclusivo', 2450, 3310, 0.08, 14.2],
        ['Cupón convenio', 390, 520, 0.015, 15],
      ].map(([p, o, u, share, dp]) => {
        const v = Math.round(totVenta * (share as number));
        return { p, o, u, v, d: Math.round((v * (dp as number)) / (100 - (dp as number))), dp };
      }),
    },
  ],
};

/* ───────────────────────── 10. Power BI · Análisis de precios ───────────────────────── */
const r10 = rng(1010);
const semanas26 = Array.from({ length: 26 }, (_, i) => `S${i + 23}`);
let pPropio = 32990;
const precioPropio = semanas26.map((_, i) => (i % 6 === 5 ? (pPropio = Math.round(pPropio * 0.97)) : pPropio));
const precioMin = semanas26.map((_, i) => Math.round(precioPropio[i] * (0.84 + i * 0.006 + r10() * 0.05)));
const precioProm = precioMin.map((v) => Math.round(v * (1.14 + r10() * 0.05)));

const preciosPbiDash: Dashboard = {
  id: 'powerbi-analisis-precios',
  title: 'Análisis de precios y rentabilidad',
  tool: 'Power BI',
  area: 'Pricing · Comercial',
  summary:
    'Reporte de Power BI de 8 páginas que cruza nuestros precios con los de la competencia, la rentabilidad por producto, el descuento progresivo y los clientes.',
  problem:
    'Comercial necesitaba decidir precios mirando al mismo tiempo la competencia, el costo y la venta. El reporte reúne esas fuentes en un solo modelo, y además alimenta el Panel de precios en HTML.',
  features: [
    'Modelo con 20+ tablas: precios de mercado, historial de la competencia, rentabilidad, costo diario, back office y compras de clientes',
    'Navegación por botones entre 8 páginas, con segmentadores sincronizados',
    'Tablas de parámetros para cambiar el mes analizado, el de comparación y la métrica mostrada',
    'Búsqueda por SKU con historial de precio propio vs mínimo y promedio de la competencia',
    'Seguimiento del descuento progresivo (PDP) por cliente',
    'Los datos del modelo se exportan con PowerShell (ADOMD.NET + DAX) al panel HTML',
  ],
  sources: ['Precios de mercado (scraping)', 'Tabla de rentabilidad', 'Costo diario', 'Back office web', 'Compras de clientes'],
  stack: ['Power BI', 'DAX', 'BigQuery', 'SQL', 'PowerShell'],
  thumb: precioMin,
  kpis: [
    { label: 'SKU analizados', value: fmt(2752), tone: 'neutral' },
    { label: 'Farmacias comparadas', value: '15', tone: 'neutral' },
    { label: 'Más baratos que el mínimo', value: '68,6%', tone: 'good' },
    { label: 'Más caros que el mínimo', value: '8,2%', tone: 'bad' },
  ],
  widgets: [
    {
      kind: 'pages', span: 2, title: 'Páginas del reporte', note: 'Clic en una página para ver qué contiene',
      items: [
        { name: 'Análisis de precios', desc: 'Visión general: posición de precio frente a la competencia, historial y distribución por tipo de producto.', visuals: '16 tarjetas · 2 líneas · 1 torta · 4 matrices · 14 segmentadores' },
        { name: 'Detalle por farmacia', desc: 'Para cada farmacia: cuántos productos coinciden, en cuántos somos más caros y la diferencia promedio.', visuals: '5 tarjetas · 1 columnas · 1 matriz · 1 tabla' },
        { name: 'Buscar SKU', desc: 'Ficha de un producto: precio propio, costo, margen, precio en cada farmacia y su historial.', visuals: '14 tarjetas · 1 barras · 1 línea · 2 tablas' },
        { name: 'Resumen rentabilidad', desc: 'Venta, contribución y margen por grupo foco, marca y formato, comparando dos meses a elección.', visuals: '2 matrices · 2 tablas · 15 segmentadores' },
        { name: 'Resumen precios', desc: 'Cambios de precio de la competencia y productos donde conviene ajustar el precio.', visuals: '6 tarjetas · 1 barras · 3 tablas' },
        { name: 'Resumen PDP', desc: 'Resultados del programa de descuento progresivo: clientes, unidades y descuento entregado.', visuals: '7 tarjetas · 1 matriz' },
        { name: 'Seguimiento PDP', desc: 'Clientes del programa con su última compra y la próxima compra estimada.', visuals: '2 tablas · 6 segmentadores' },
        { name: 'Clientes', desc: 'Datos de contacto y compras por cliente para las campañas del CRM.', visuals: '9 tarjetas · 2 tablas' },
      ],
    },
    {
      kind: 'line', span: 2, title: 'Buscar SKU: historial de precio (producto ficticio)',
      note: 'Precio propio vs mínimo y promedio de la competencia', labels: semanas26,
      series: [
        { name: 'Precio propio', values: precioPropio },
        { name: 'Mínimo competencia', values: precioMin },
        { name: 'Promedio competencia', values: precioProm },
      ],
      fmt: 'money',
    },
    {
      kind: 'bar', title: 'Detalle por farmacia: posición de precio', labels: ['Cadena 1', 'Cadena 2', 'Cadena 3', 'Cadena 4', 'Cadena 5'],
      series: [
        { name: 'Somos más baratos', values: [820, 640, 410, 380, 205] },
        { name: 'Somos más caros', values: [64, 88, 41, 22, 30] },
      ],
      fmt: 'int',
    },
    {
      kind: 'table', title: 'Resumen rentabilidad por grupo', note: 'Grupos ficticios',
      columns: [
        { key: 'g', label: 'Grupo foco', fmt: 'text' },
        { key: 'v', label: 'Venta neta', fmt: 'short' },
        { key: 'mp', label: 'Margen %', fmt: 'pct', tone: true },
        { key: 'var', label: 'vs mes ant.', fmt: 'pct', tone: true },
      ],
      rows: [
        { g: 'Grupo A', v: 182e6, mp: 14.2, var: 6.1 },
        { g: 'Grupo B', v: 121e6, mp: -12.4, var: -3.5 },
        { g: 'Grupo C', v: 64e6, mp: 18.9, var: 2.2 },
        { g: 'Grupo D', v: 41e6, mp: 22.5, var: -1.8 },
      ],
    },
  ],
};

export const DASHBOARDS: Dashboard[] = [
  preciosDash,
  preciosPbiDash,
  mongoDash,
  ventasEcommerce,
  canalesDash,
  clientesDash,
  recompraDash,
  rentabDash,
  pagosDash,
  catalogoDash,
];

export const findDashboard = (id: string) => DASHBOARDS.find((d) => d.id === id);
