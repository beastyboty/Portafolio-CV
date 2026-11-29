import { Component, computed, input, signal } from '@angular/core';
import { Fmt, fmt } from '../fmt';
import { seriesColor } from './chart.types';
import { LegendComponent } from './legend.component';

/** Ranking con barras horizontales (una o varias series por fila). */
@Component({
  selector: 'app-hbar-chart',
  imports: [LegendComponent],
  template: `
    @if (seriesNames().length > 1) {
      <app-legend [names]="seriesNames()" [hidden]="hidden()" (toggle)="toggle($event)" />
    }
    <div class="rows">
      @for (it of items(); track it.label) {
        <div class="row">
          <div class="lbl" [title]="it.label">{{ it.label }}</div>
          <div class="bars">
            @for (v of it.values; track $index; let i = $index) {
              @if (!hidden().has(i)) {
                <div class="line">
                  <span class="bar" [style.width.%]="(v / max()) * 100" [style.background]="color(i)"></span>
                  <span class="val num">{{ f(v) }}</span>
                </div>
              }
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .rows { display: grid; gap: 10px; }
    .row { display: grid; grid-template-columns: minmax(90px, 34%) 1fr; gap: 10px; align-items: center; }
    .lbl { font-size: 0.82rem; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .bars { display: grid; gap: 2px; }
    .line { display: flex; align-items: center; gap: 6px; min-height: 9px; }
    .bar { height: 9px; border-radius: 0 3px 3px 0; min-width: 2px; transition: width 0.3s ease; }
    .val { font-size: 0.7rem; color: var(--muted); white-space: nowrap; }
  `,
})
export class HBarChartComponent {
  items = input.required<{ label: string; values: number[] }[]>();
  seriesNames = input<string[]>([]);
  format = input<Fmt>('int');

  color = seriesColor;
  hidden = signal(new Set<number>());
  max = computed(() => {
    const vals = this.items().flatMap((it) => it.values.filter((_, i) => !this.hidden().has(i)));
    return Math.max(1, ...vals) * 1.18;
  });

  f(v: number) {
    return fmt(v, this.format() === 'money' ? 'short' : this.format());
  }
  toggle(i: number) {
    const s = new Set(this.hidden());
    s.has(i) ? s.delete(i) : s.add(i);
    this.hidden.set(s);
  }
}
