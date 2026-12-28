import { Injectable, effect, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly KEY = 'rentease_theme';

  readonly mode = signal<'light' | 'dark'>(this.initial());

  constructor() {
    effect(() => {
      document.documentElement.style.colorScheme = this.mode(); // switches every Material colour at once
      localStorage.setItem(this.KEY, this.mode());
    });
  }

  toggle() {
    this.mode.update(m => (m === 'light' ? 'dark' : 'light'));
  }

  private initial(): 'light' | 'dark' {
    const saved = localStorage.getItem(this.KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
