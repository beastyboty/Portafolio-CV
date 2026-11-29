import { Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { DASHBOARDS, findDashboard } from '../../data/dashboards';
import { WidgetComponent } from '../../shared/widget.component';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, WidgetComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  /** Viene del parámetro de ruta /panel/:id */
  id = input.required<string>();

  private router = inject(Router);
  private title = inject(Title);

  dash = computed(() => findDashboard(this.id()));
  index = computed(() => DASHBOARDS.findIndex((d) => d.id === this.id()));
  prev = computed(() => DASHBOARDS[(this.index() - 1 + DASHBOARDS.length) % DASHBOARDS.length]);
  next = computed(() => DASHBOARDS[(this.index() + 1) % DASHBOARDS.length]);

  constructor() {
    effect(() => {
      const d = this.dash();
      if (!d) {
        this.router.navigate(['/']);
        return;
      }
      this.title.setTitle(`${d.title} · Bayron Pérez`);
    });
  }
}
