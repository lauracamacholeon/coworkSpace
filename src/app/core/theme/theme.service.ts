import { Injectable, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'coworkspace:theme';
const DARK_CLASS = 'dark-theme';

/**
 * ThemeService: controls the light/dark M3 theme by toggling a class on
 * <html> (see `:root.dark-theme` in styles/_material-theme.scss).
 *
 * Uses `localStorage` — not `sessionStorage` — because a color-scheme
 * preference is a durable user setting that should survive closing the
 * browser entirely, unlike the demo reservation data.
 *
 * Falls back to the OS-level `prefers-color-scheme` media query the first
 * time a person visits (no stored preference yet), then respects whatever
 * they explicitly choose from then on.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly mode = signal<ThemeMode>(this.resolveInitialMode());

  constructor() {
    effect(() => {
      const mode = this.mode();
      document.documentElement.classList.toggle(DARK_CLASS, mode === 'dark');
      try {
        window.localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        /* private-browsing/quota — theme just won't persist, non-fatal */
      }
    });
  }

  toggle(): void {
    this.mode.set(this.mode() === 'dark' ? 'light' : 'dark');
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  private resolveInitialMode(): ThemeMode {
    if (typeof window === 'undefined') {
      return 'light';
    }
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') {
        return stored;
      }
    } catch {
      /* ignore */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
