import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { PROFILE } from './data/profile';

type Theme = 'light' | 'dark';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  profile = PROFILE;
  year = new Date().getFullYear();
  menuOpen = signal(false);
  theme = signal<Theme>(this.initialTheme());

  links = [
    { frag: 'paneles', text: 'Paneles' },
    { frag: 'sql', text: 'SQL · BigQuery' },
    { frag: 'web', text: 'Proyectos' },
    { frag: 'experiencia', text: 'Experiencia' },
    { frag: 'contacto', text: 'Contacto' },
  ];

  constructor() {
    document.documentElement.setAttribute('data-theme', this.theme());
  }

  toggleTheme() {
    const t: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(t);
    document.documentElement.setAttribute('data-theme', t);
    try {
      localStorage.setItem('theme', t);
    } catch {
      /* almacenamiento no disponible: solo se pierde la preferencia */
    }
  }

  private initialTheme(): Theme {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      /* sin acceso a localStorage */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
