import { Component, computed, signal } from '@angular/core';
import { fmt } from './fmt';

interface Item {
  sku: string;
  name: string;
  costo: number; // costo neto unitario
  actual: number; // precio final con IVA hoy
  cadenas: { name: string; price: number }[];
  unidades: number; // unidades vendidas en el periodo
}

const IVA = 1.19;

/** Versión reducida del simulador del "Panel de precios": todo con datos ficticios. */
const ITEMS: Item[] = [
  { sku: 'SKU-1001', name: 'Producto crónico A · 30 comp.', costo: 21300, actual: 32990,
    cadenas: [{ name: 'Cadena 1', price: 31490 }, { name: 'Cadena 2', price: 33990 }, { name: 'Cadena 3', price: 32490 }], unidades: 420 },
  { sku: 'SKU-1002', name: 'Producto crónico B · 60 comp.', costo: 38900, actual: 54990,
    cadenas: [{ name: 'Cadena 1', price: 56990 }, { name: 'Cadena 2', price: 55490 }], unidades: 185 },
  { sku: 'SKU-1003', name: 'Suplemento C · 120 cáps.', costo: 9800, actual: 18990,
    cadenas: [{ name: 'Cadena 1', price: 16990 }, { name: 'Cadena 3', price: 17490 }], unidades: 610 },
  { sku: 'SKU-1004', name: 'Inyectable D · 1 jeringa', costo: 112000, actual: 149990,
    cadenas: [{ name: 'Cadena 2', price: 147990 }, { name: 'Cadena 3', price: 152990 }], unidades: 74 },
  { sku: 'SKU-1005', name: 'Dermocosmético E · 50 ml', costo: 7400, actual: 12490,
    cadenas: [{ name: 'Cadena 1', price: 12990 }, { name: 'Cadena 2', price: 11990 }, { name: 'Cadena 3', price: 12490 }], unidades: 260 },
];

@Component({
  selector: 'app-price-simulator',
  template: `
    <div class="controls">
      <label>Margen objetivo
        <span class="inp"><input type="number" min="0" max="80" [value]="target()" (input)="target.set(+$any($event.target).value)" />%</span>
      </label>
      <button class="btn" type="button" (click)="useSuggested()">Usar precio sugerido en todos</button>
      <button class="btn" type="button" (click)="reset()">Restablecer</button>
    </div>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>Producto</th>
            <th class="r" title="Costo neto unitario (sin IVA)">Costo neto</th>
            <th class="r">Precio hoy</th>
            <th class="r" title="Cadena con el menor precio final">Cadena más barata</th>
            <th class="r" title="Precio de la cadena más barata − $5">Sugerido</th>
            <th class="r sim">Tu precio</th>
            <th class="r">Margen</th>
            <th class="r" title="Venta neta del periodo con tu precio y las mismas unidades">Venta neta</th>
            <th class="r">vs competencia</th>
          </tr>
        </thead>
        <tbody>
          @for (r of rows(); track r.sku; let i = $index) {
            <tr>
              <td><b>{{ r.name }}</b><div class="muted small">{{ r.sku }} · {{ r.unidades }} u.</div></td>
              <td class="r num">{{ m(r.costo) }}</td>
              <td class="r num">{{ m(r.actual) }}</td>
              <td class="r num">{{ m(r.best.price) }}<div class="muted small">{{ r.best.name }}</div></td>
              <td class="r num muted">{{ m(r.suggested) }}</td>
              <td class="r sim">
                <input type="number" step="10" [value]="r.price" [class.edited]="r.edited"
                  (input)="setPrice(i, +$any($event.target).value)" [attr.aria-label]="'Precio simulado ' + r.name" />
              </td>
              <td class="r num" [class.neg]="r.margin < target()" [class.pos]="r.margin >= target()">{{ p(r.margin) }}</td>
              <td class="r num">{{ s(r.venta) }}</td>
              <td class="r num" [class.neg]="r.diff > 0" [class.pos]="r.diff <= 0">
                {{ r.diff > 0 ? '+' : '' }}{{ m(r.diff) }}<div class="small">{{ r.diff > 0 ? 'más caro' : 'más barato' }}</div>
              </td>
            </tr>
          }
        </tbody>
        <tfoot>
          <tr>
            <td colspan="6">Total del periodo con tus precios</td>
            <td class="r num">{{ p(total().margin) }}</td>
            <td class="r num">{{ s(total().venta) }}</td>
            <td class="r num">{{ total().caros }} más caros</td>
          </tr>
        </tfoot>
      </table>
    </div>
    <p class="muted small foot">Escribe un precio en la columna resaltada: margen, venta y comparación se recalculan al instante.
      En el panel real, los precios de la competencia vienen de un scraping diario y el costo del costo diario menos la bonificación.</p>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 12px; font-size: 0.85rem; }
    .controls label { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
    .inp { display: inline-flex; align-items: center; gap: 4px; }
    .controls input { width: 64px; }
    .btn { min-height: 34px; font-size: 0.82rem; padding: 0 12px; }
    .scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.82rem; min-width: 860px; }
    th { text-align: left; color: var(--muted); font-weight: 600; font-size: 0.74rem; padding: 8px; border-bottom: 1px solid var(--border); white-space: nowrap; }
    td { padding: 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
    tfoot td { font-weight: 700; border-bottom: 0; }
    .r { text-align: right; }
    .sim { background: var(--accent-soft); }
    input { font: inherit; width: 100px; text-align: right; padding: 5px 8px; border-radius: 6px;
      border: 1px solid var(--border); background: var(--surface); color: var(--muted); }
    input.edited { color: var(--text); font-weight: 700; border-color: var(--accent); }
    .small { font-size: 0.72rem; }
    .pos { color: var(--good); } .neg { color: var(--bad); }
    .foot { margin-top: 10px; }
  `,
})
export class PriceSimulatorComponent {
  target = signal(30);
  prices = signal<(number | null)[]>(ITEMS.map(() => null));

  rows = computed(() =>
    ITEMS.map((it, i) => {
      const best = it.cadenas.reduce((a, b) => (b.price < a.price ? b : a));
      const suggested = best.price - 5;
      const edited = this.prices()[i] != null;
      const price = this.prices()[i] ?? suggested;
      const neto = price / IVA;
      return {
        ...it,
        best,
        suggested,
        edited,
        price,
        margin: neto > 0 ? ((neto - it.costo) / neto) * 100 : 0,
        venta: neto * it.unidades,
        contrib: (neto - it.costo) * it.unidades,
        diff: price - best.price,
      };
    })
  );
  total = computed(() => {
    const r = this.rows();
    const venta = r.reduce((a, b) => a + b.venta, 0);
    const contrib = r.reduce((a, b) => a + b.contrib, 0);
    return { venta, margin: venta ? (contrib / venta) * 100 : 0, caros: r.filter((x) => x.diff > 0).length };
  });

  setPrice(i: number, v: number) {
    const p = [...this.prices()];
    p[i] = isFinite(v) && v > 0 ? v : null;
    this.prices.set(p);
  }
  useSuggested() {
    this.prices.set(ITEMS.map(() => null));
  }
  reset() {
    this.prices.set(ITEMS.map((it) => it.actual));
  }
  m = (v: number) => fmt(Math.round(v), 'money');
  s = (v: number) => fmt(v, 'short');
  p = (v: number) => fmt(v, 'pct');
}
