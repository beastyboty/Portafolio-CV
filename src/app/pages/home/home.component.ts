import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DASHBOARDS, Tool } from '../../data/dashboards';
import { EDUCATION, EXPERIENCE, PROFILE, SKILLS, SQL_SAMPLES, WEB_PROJECTS } from '../../data/profile';
import { SparklineComponent } from '../../shared/sparkline.component';
import { SqlHighlightPipe } from '../../shared/sql-highlight.pipe';

@Component({
  selector: 'app-home',
  imports: [RouterLink, SparklineComponent, SqlHighlightPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  profile = PROFILE;
  experience = EXPERIENCE;
  education = EDUCATION;
  skills = SKILLS;
  projectGroups = [
    {
      title: 'En el trabajo',
      note: 'Descritos de forma general, sin datos ni información interna de la empresa.',
      items: WEB_PROJECTS.filter((p) => p.scope === 'trabajo'),
    },
    {
      title: 'Personales',
      note: 'Proyectos propios de desarrollo web.',
      items: WEB_PROJECTS.filter((p) => p.scope === 'personal'),
    },
  ];
  samples = SQL_SAMPLES;
  dashboards = DASHBOARDS;

  tools = ['Todos', ...new Set(DASHBOARDS.map((d) => d.tool))] as ('Todos' | Tool)[];
  tool = signal<'Todos' | Tool>('Todos');
  filtered = computed(() => (this.tool() === 'Todos' ? this.dashboards : this.dashboards.filter((d) => d.tool === this.tool())));

  hero = DASHBOARDS.find((d) => d.id === 'ventas-ecommerce')!;

  sqlId = signal(SQL_SAMPLES[0].id);
  sample = computed(() => this.samples.find((s) => s.id === this.sqlId())!);
  copied = signal(false);

  copy() {
    navigator.clipboard?.writeText(this.sample().sql).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1600);
    });
  }
}
