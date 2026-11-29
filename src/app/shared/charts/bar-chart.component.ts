import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { Fmt, fmt, niceMax } from '../fmt';
import { Series, seriesColor } from './chart.types';
import { LegendComponent } from './legend.component';


const H = 240;
const P = { l: 54, r: 8, t: 12, b: 28 };

/** Barras verticales agrupadas. */
@Component({
  selector: 'app-bar-chart',
  imports: [LegendComponent],
  template: `
    @if (series().length > 1) {
      <app-legend [names]="names()" [hidden]="hidden()" (toggle)="toggle($event)" />
    }
    <div class="wrap">
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" preserveAspectRatio="none" role="img" [attr.aria-label]="label()"
        (mouseleave)="hover.set(-1)">
        @for (t of ticks(); track t.y) {
          <line [attr.x1]="P.l" [attr.x2]="W - P.r" [attr.y1]="t.y" [attr.y2]="t.y" class="grid" />
          <text [attr.x]="P.l - 8" [attr.y]="t.y + 4" text-anchor="end" class="axis">{{ t.text }}</text>
        }
        @for (l of labels(); track $index; let i = $index) {
          <text [attr.x]="groupX(i) + group() / 2" [attr.y]="H - 8" text-anchor="middle" class="axis">{{ l }}</text>
          @for (b of bars()[i]; track b.si) {
            <rect class="bar" [class.dim]="hover() >= 0 && hover() !== i" [attr.x]="b.x" [attr.y]="b.y"
              [attr.width]="b.w" [attr.height]="b.h" rx="2" [style.fill]="color(b.si)" />
          }
          <rect [attr.x]="groupX(i)" [attr.y]="P.t" [attr.width]="group()" [attr.height]="H - P.t - P.b"
            fill="transparent" (mouseenter)="hover.set(i)" (touchstart)="hover.set(i)" />
        }
      </svg>
      @if (hover() >= 0) {
        <div class="tip" [style.left.%]="((groupX(hover()) + group() / 2) / W) * 100"
          [class.flip]="groupX(hover()) > W * 0.6">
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
export class BarChartComponent {
  labels = input.required<string[]>();
  series = input.required<Series[]>();
  format = input<Fmt>('int');
  log = input(false);
  label = input('Gráfico de barras');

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
  group = computed(() => (this.W - P.l - P.r) / Math.max(1, this.labels().length));
  visible = computed(() => this.series().map((_, i) => i).filter((i) => !this.hidden().has(i)));
  max = computed(() => {
    const vals = this.visible().flatMap((i) => this.series()[i].values.filter((v): v is number => v != null));
    const m = Math.max(1, ...vals);
    return this.log() ? Math.pow(10, Math.ceil(Math.log10(m))) : niceMax(m);
  });
  ticks = computed(() => {
    if (this.log()) {
      const top = Math.log10(this.max());
      return Array.from({ length: top + 1 }, (_, k) => {
        const v = Math.pow(10, k);
        return { y: this.y(v), text: fmt(v, 'short') };
      });
    }
    return [0, 0.25, 0.5, 0.75, 1].map((k) => ({ y: this.y(k * this.max()), text: fmt(k * this.max(), this.axisFmt()) }));
  });
  bars = computed(() => {
    const vis = this.visible();
    const g = this.group();
    const inner = g * 0.78;
    const bw = inner / Math.max(1, vis.length);
    return this.labels().map((_, i) =>
      vis.map((si, k) => {
        const v = this.series()[si].values[i] ?? 0;
        const y = this.y(v);
        return { si, x: this.groupX(i) + (g - inner) / 2 + k * bw + 1, w: Math.max(1, bw - 2), y, h: H - P.b - y };
      })
    );
  });

  groupX(i: number) {
    return P.l + i * this.group();
  }
  y(v: number) {
    const span = H - P.t - P.b;
    if (this.log()) {
      const r = v <= 1 ? 0 : Math.log10(v) / Math.log10(this.max());
      return H - P.b - r * span;
    }
    return H - P.b - (v / this.max()) * span;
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
