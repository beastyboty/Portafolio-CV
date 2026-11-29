import { Component, computed, input } from '@angular/core';

/** Mini gráfico decorativo para las tarjetas de panel. */
@Component({
  selector: 'app-sparkline',
  template: `
    <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <path [attr.d]="area()" class="area" />
      <path [attr.d]="line()" class="line" vector-effect="non-scaling-stroke" />
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { width: 100%; height: 100%; display: block; }
    .line { fill: none; stroke: var(--accent); stroke-width: 2; stroke-linejoin: round; }
    .area { fill: var(--accent-soft); }
  `,
})
export class SparklineComponent {
  values = input.required<number[]>();

  private pts = computed(() => {
    const v = this.values();
    const min = Math.min(...v);
    const max = Math.max(...v);
    const r = max - min || 1;
    return v.map((y, i) => [(i / Math.max(1, v.length - 1)) * 200, 54 - ((y - min) / r) * 46]);
  });
  line = computed(() => this.pts().map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''));
  area = computed(() => `${this.line()}L200,60L0,60Z`);
}
