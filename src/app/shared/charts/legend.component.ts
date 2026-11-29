import { Component, input, output } from '@angular/core';
import { seriesColor } from './chart.types';

@Component({
  selector: 'app-legend',
  template: `
    <div class="legend" role="group" aria-label="Series">
      @for (n of names(); track n; let i = $index) {
        <button
          type="button"
          [class.off]="hidden().has(i)"
          [attr.aria-pressed]="!hidden().has(i)"
          (click)="toggle.emit(i)"
          title="Clic para mostrar u ocultar">
          <span class="sw" [style.background]="color(i)"></span>{{ n }}
        </button>
      }
    </div>
  `,
  styles: `
    .legend { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-bottom: 6px; }
    button {
      display: inline-flex; align-items: center; gap: 6px; border: 0; background: none;
      color: var(--muted); font: inherit; font-size: 0.8rem; cursor: pointer; padding: 2px 0;
    }
    button.off { opacity: 0.4; text-decoration: line-through; }
    .sw { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
  `,
})
export class LegendComponent {
  names = input.required<string[]>();
  hidden = input<Set<number>>(new Set());
  toggle = output<number>();
  color = seriesColor;
}
