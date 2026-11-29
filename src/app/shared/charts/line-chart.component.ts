import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { Fmt, fmt, niceMax } from '../fmt';
import { Series, seriesColor } from './chart.types';
import { LegendComponent } from './legend.component';


const H = 240;
const P = { l: 54, r: 14, t: 12, b: 28 };

@Component({
  selector: 'app-line-chart',
  imports: [LegendComponent],
  template: `
    <app-legend [names]="names()" [hidden]="hidden()" (toggle)="toggle($event)" />
    <div class="wrap">
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" preserveAspectRatio="none" role="img" [attr.aria-label]="label()"
        (mouseleave)="hover.set(-1)">
        @for (t of ticks(); track t.v) {
          <line [attr.x1]="P.l" [attr.x2]="W - P.r" [attr.y1]="t.y" [attr.y2]="t.y" class="grid" />
          <text [attr.x]="P.l - 8" [attr.y]="t.y + 4" text-anchor="end" class="axis">{{ t.text }}</text>
        }
        @for (l of labels(); track $index; let i = $index) {
          @if (i % labelEvery() === 0) {
            <text [attr.x]="x(i)" [attr.y]="H - 8" text-anchor="middle" class="axis">{{ l }}</text>
          }
        }
        @if (hover() >= 0) {
          <line [attr.x1]="x(hover())" [attr.x2]="x(hover())" [attr.y1]="P.t" [attr.y2]="H - P.b" class="cursor" />
        }
        @for (s of paths(); track s.name; let i = $index) {
          @if (!hidden().has(i)) {
            <path [attr.d]="s.d" fill="none" [style.stroke]="color(i)" stroke-width="2.25"
              stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
            @if (hover() >= 0 && s.pts[hover()]) {
              <circle [attr.cx]="s.pts[hover()]!.x" [attr.cy]="s.pts[hover()]!.y" r="4" [style.fill]="color(i)"
                class="dot" vector-effect="non-scaling-stroke" />
            }
          }
        }
        @for (l of labels(); track $index; let i = $index) {
          <rect [attr.x]="x(i) - step() / 2" [attr.y]="P.t" [attr.width]="step()" [attr.height]="H - P.t - P.b"
            fill="transparent" (mouseenter)="hover.set(i)" (touchstart)="hover.set(i)" />
        }
      </svg>
      @if (hover() >= 0) {
        <div class="tip" [style.left.%]="(x(hover()) / W) * 100" [class.flip]="x(hover()) > W * 0.6">
          <strong>{{ labels()[hover()] }}</strong>
          @for (s of series(); track s.name; let i = $index) {
            @if (!hidden().has(i) && s.values[hover()] != null) {
              <div><span class="sw" [style.background]="color(i)"></span>{{ s.name }}: <b>{{ f(s.values[hover()]) }}</b></div>
            }
          }
        </div>
      }
    </div>
  `,
  styleUrl: './chart.scss',
})
export class LineChartComponent {
  labels = input.required<string[]>();
  series = input.required<Series[]>();
  format = input<Fmt>('int');
  label = input('Gráfico de líneas');

  private host = inject(ElementRef<HTMLElement>);
  private w = signal(640);
  get W() {
    return this.w();
  }

  constructor() {
    // El viewBox usa el ancho real para que los textos no se deformen
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(([e]) => this.w.set(Math.max(260, Math.round(e.contentRect.width))));
      ro.observe(this.host.nativeElement);
      destroy.onDestroy(() => ro.disconnect());
    });
  }
  readonly H = H;
  readonly P = P;
  color = seriesColor;
  hidden = signal(new Set<number>());
  hover = signal(-1);

  names = computed(() => this.series().map((s) => s.name));
  step = computed(() => (this.W - P.l - P.r) / Math.max(1, this.labels().length - 1));
  labelEvery = computed(() => Math.ceil(this.labels().length / 12));
  private vals = computed(() =>
    this.series()
      .filter((_, i) => !this.hidden().has(i))
      .flatMap((s) => s.values.filter((v): v is number => v != null))
  );
  max = computed(() => {
    const hi = Math.max(0, ...this.vals());
    return hi > 0 ? niceMax(hi) : 0;
  });
  /** Admite valores negativos (p. ej. margen %). */
  min = computed(() => {
    const lo = Math.min(0, ...this.vals());
    return lo < 0 ? -niceMax(-lo) : 0;
  });
  ticks = computed(() =>
    [0, 0.25, 0.5, 0.75, 1].map((k) => {
      const v = this.min() + k * (this.max() - this.min());
      return { v: k, y: this.y(v), text: fmt(v, this.axisFmt()) };
    })
  );
  paths = computed(() =>
    this.series().map((s) => {
      const pts = s.values.map((v, i) => (v == null ? null : { x: this.x(i), y: this.y(v) }));
      let d = '';
      let pen = false;
      pts.forEach((p) => {
        if (!p) {
          pen = false;
          return;
        }
        d += `${pen ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        pen = true;
      });
      return { name: s.name, d, pts };
    })
  );

  x(i: number) {
    return P.l + i * this.step();
  }
  y(v: number) {
    const range = this.max() - this.min() || 1;
    return H - P.b - ((v - this.min()) / range) * (H - P.t - P.b);
  }
  axisFmt(): Fmt {
    return this.format() === 'pct' ? 'pct' : 'short';
  }
  f(v: number | null) {
    return fmt(v, this.format());
  }
  toggle(i: number) {
    const s = new Set(this.hidden());
    s.has(i) ? s.delete(i) : s.add(i);
    this.hidden.set(s);
  }
}
