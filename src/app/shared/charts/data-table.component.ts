import { Component, computed, input, signal } from '@angular/core';
import { fmt } from '../fmt';
import { TableColumn } from './chart.types';

type Row = Record<string, string | number | null>;

@Component({
  selector: 'app-data-table',
  template: `
    <div class="scroll">
      <table>
        <thead>
          <tr>
            @for (c of columns(); track c.key) {
              <th [class.r]="c.fmt !== 'text'" (click)="sortBy(c.key)" title="Clic para ordenar">
                {{ c.label }}
                @if (sort().key === c.key) { <span>{{ sort().dir > 0 ? '▲' : '▼' }}</span> }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (r of sorted(); track $index) {
            <tr>
              @for (c of columns(); track c.key) {
                <td [class.r]="c.fmt !== 'text'" [class.num]="c.fmt !== 'text'" [class]="tone(c, r[c.key])">
                  {{ f(r[c.key], c) }}
                </td>
              }
            </tr>
          }
        </tbody>
        @if (totals()) {
          <tfoot>
            <tr>
              @for (c of columns(); track c.key) {
                <td [class.r]="c.fmt !== 'text'" [class.num]="c.fmt !== 'text'">{{ f(totals()![c.key], c) }}</td>
              }
            </tr>
          </tfoot>
        }
      </table>
    </div>
  `,
  styles: `
    .scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
    table { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
    th { text-align: left; font-weight: 600; color: var(--muted); padding: 8px 10px; border-bottom: 1px solid var(--border);
      white-space: nowrap; cursor: pointer; user-select: none; font-size: 0.76rem; }
    th span { font-size: 0.6rem; }
    td { padding: 7px 10px; border-bottom: 1px solid var(--border); white-space: nowrap; }
    tbody tr:hover { background: var(--surface-2); }
    tfoot td { font-weight: 700; border-bottom: 0; border-top: 2px solid var(--border); }
    .r { text-align: right; }
    .pos { color: var(--good); } .neg { color: var(--bad); }
  `,
})
export class DataTableComponent {
  columns = input.required<TableColumn[]>();
  rows = input.required<Row[]>();
  totals = input<Row | undefined>();

  sort = signal<{ key: string; dir: number }>({ key: '', dir: 1 });
  sorted = computed(() => {
    const { key, dir } = this.sort();
    if (!key) return this.rows();
    return [...this.rows()].sort((a, b) => {
      const x = a[key] ?? '';
      const y = b[key] ?? '';
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
    });
  });

  sortBy(key: string) {
    const s = this.sort();
    this.sort.set({ key, dir: s.key === key ? -s.dir : -1 });
  }
  f(v: string | number | null | undefined, c: TableColumn) {
    return fmt(v ?? null, c.fmt);
  }
  tone(c: TableColumn, v: unknown) {
    const base = c.fmt !== 'text' ? 'r num' : '';
    if (!c.tone || typeof v !== 'number') return base;
    return base + (v < 0 ? ' neg' : v > 0 ? ' pos' : '');
  }
}
