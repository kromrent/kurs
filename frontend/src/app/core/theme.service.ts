import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'restaurant-booking-theme';
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<Theme>(this.readTheme());

  constructor() {
    effect(() => {
      this.document.documentElement.setAttribute('data-theme', this.theme());
    });
  }

  setTheme(theme: Theme): void {
    localStorage.setItem(this.storageKey, theme);
    this.theme.set(theme);
  }

  private readTheme(): Theme {
    const value = localStorage.getItem(this.storageKey);
    return value === 'light' ? 'light' : 'dark';
  }
}
