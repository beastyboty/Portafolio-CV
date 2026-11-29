import { Component, input } from '@angular/core';
import { BarChartComponent } from './charts/bar-chart.component';
import { Widget } from './charts/chart.types';
import { DataTableComponent } from './charts/data-table.component';
import { DonutChartComponent } from './charts/donut-chart.component';
import { HBarChartComponent } from './charts/hbar-chart.component';
import { LineChartComponent } from './charts/line-chart.component';
import { PriceSimulatorComponent } from './price-simulator.component';
import { ReportPagesComponent } from './report-pages.component';

@Component({
  selector: 'app-widget',
  imports: [LineChartComponent, BarChartComponent, HBarChartComponent, DonutChartComponent, DataTableComponent, PriceSimulatorComponent, ReportPagesComponent],
  template: `
    @let w = widget();
    <header>
      <h3>{{ w.title }}</h3>
      @if (w.note) { <p class="muted">{{ w.note }}</p> }
    </header>
    @switch (w.kind) {
      @case ('line') { <app-line-chart [labels]="w.labels" [series]="w.series" [format]="w.fmt" [label]="w.title" /> }
      @case ('bar') { <app-bar-chart [labels]="w.labels" [series]="w.series" [format]="w.fmt" [log]="!!w.log" [label]="w.title" /> }
      @case ('hbar') { <app-hbar-chart [items]="w.items" [seriesNames]="w.seriesNames" [format]="w.fmt" /> }
      @case ('donut') { <app-donut-chart [items]="w.items" [format]="w.fmt" /> }
      @case ('table') { <app-data-table [columns]="w.columns" [rows]="w.rows" [totals]="w.totals" /> }
      @case ('simulator') { <app-price-simulator /> }
      @case ('pages') { <app-report-pages [items]="w.items" /> }
    }
  `,
  styles: `
    :host { display: block; padding: 18px; min-width: 0; }
    header { margin-bottom: 12px; }
    h3 { font-size: 0.98rem; font-weight: 700; }
    header p { font-size: 0.78rem; margin-top: 2px; }
  `,
  host: { class: 'card' },
})
export class WidgetComponent {
  widget = input.required<Widget>();
}
