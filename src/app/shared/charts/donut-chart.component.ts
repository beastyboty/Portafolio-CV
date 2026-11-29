import { Component, computed, input, signal } from '@angular/core';
import { Fmt, fmt } from '../fmt';
import { seriesColor } from './chart.types';

const R = 70;
const C = 2 * Math.PI * R;

@Component({
  selector: 'app-donut-chart',
  template: `
    <div class="donut">
      <svg viewBox="0 0 200 200" role="img" aria-label="Gráfico de dona">
        <circle cx="100" cy="100" [attr.r]="R" class="track" />
        @for (a of arcs(); track a.label; let i = $index) {
          <circle cx="100" cy="100" [attr.r]="R" fill="none" [style.stroke]="color(i)"
            [attr.stroke-width]="active() === i ? 32 : 26"
            [attr.stroke-dasharray]="a.len + ' ' + (C - a.len)" [attr.stroke-dashoffset]="-a.offset"
            transform="rotate(-90 100 100)" (mouseenter)="active.set(i)" (mouseleave)="active.set(-1)" class="arc" />
        }
        <text x="100" y="96" text-anchor="middle" class="big">{{ centerValue() }}</text>
        <text x="100" y="116" text-anchor="middle" class="small">{{ centerLabel() }}</text>
      </svg>
      <ul>
        @for (a of arcs(); track a.label; let i = $index) {
          <li (mouseenter)="active.set(i)" (mouseleave)="active.set(-1)" [class.on]="active() === i">
            <span class="sw" [style.background]="color(i)"></span>
            <span class="l">{{ a.label }}</span>
            <span class="v num">{{ a.pct.toFixed(1).replace('.', ',') }}%</span>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    .donut { display: grid; grid-template-columns: minmax(140px, 190px) 1fr; gap: 16px; align-items: center; }
    @media (max-width: 480px) { .donut { grid-template-columns: 1fr; justify-items: center; } }
    svg { width: 100%; max-width: 190px; }
    .track { fill: none; stroke: var(--surface-2); stroke-width: 26; }
    .arc { transition: stroke-width 0.15s; cursor: default; }
    .big { font-size: 20px; font-weight: 700; fill: var(--text); }
    .small { font-size: 11px; fill: var(--muted); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; width: 100%; }
    li { display: grid; grid-template-columns: 10px 1fr auto; gap: 8px; align-items: center; font-size: 0.84rem;
      padding: 2px 6px; border-radius: 6px; }
    li.on { background: var(--surface-2); }
    .sw { width: 10px; height: 10px; border-radius: 3px; }
    .v { color: var(--muted); }
  `,
})
export class DonutChartComponent {
  items = input.required<{ label: string; value: number }[]>();
  format = input<Fmt>('int');

  readonly R = R;
  readonly C = C;
  color = seriesColor;
  active = signal(-1);

  total = computed(() => this.items().reduce((a, b) => a + b.value, 0));
  arcs = computed(() => {
    let acc = 0;
    return this.items().map((it) => {
      const pct = (it.value / this.total()) * 100;
      const len = (it.value / this.total()) * C;
      const a = { label: it.label, value: it.value, pct, len: Math.max(0, len - 1.5), offset: acc };
      acc += len;
      return a;
    });
  });
  centerValue = computed(() => {
    const i = this.active();
    return fmt(i >= 0 ? this.items()[i].value : this.total(), this.format() === 'money' ? 'short' : this.format());
  });
  centerLabel = computed(() => (this.active() >= 0 ? this.items()[this.active()].label : 'Total'));
}
