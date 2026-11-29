import { Component, input, signal } from '@angular/core';

/** Navegación por las páginas de un reporte, al estilo de los botones de Power BI. */
@Component({
  selector: 'app-report-pages',
  template: `
    <div class="tabs" role="tablist">
      @for (p of items(); track p.name; let i = $index) {
        <button type="button" role="tab" [attr.aria-selected]="sel() === i" [class.on]="sel() === i" (click)="sel.set(i)">
          {{ p.name }}
        </button>
      }
    </div>
    @if (items()[sel()]; as p) {
      <div class="detail">
        <strong>{{ p.name }}</strong>
        <p>{{ p.desc }}</p>
        <span class="muted small">{{ p.visuals }}</span>
      </div>
    }
  `,
  styles: `
    .tabs { display: flex; flex-wrap: wrap; gap: 6px; }
    button { font: inherit; font-size: 0.8rem; font-weight: 600; padding: 6px 12px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface-2); color: var(--muted); cursor: pointer; }
    button.on { background: var(--accent); border-color: var(--accent); color: #fff; }
    .detail { margin-top: 12px; padding: 14px; border-radius: 10px; background: var(--surface-2); display: grid; gap: 4px; }
    .detail p { color: var(--muted); font-size: 0.9rem; }
    .small { font-size: 0.76rem; }
  `,
})
export class ReportPagesComponent {
  items = input.required<{ name: string; desc: string; visuals: string }[]>();
  sel = signal(0);
}
