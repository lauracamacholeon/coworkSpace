import { Injectable } from '@angular/core';

/**
 * Thin, safe wrapper around the Web Storage API (`sessionStorage`).
 * `sessionStorage` was chosen over `localStorage` deliberately: reservation
 * data should survive a page *refresh* (F5) — which is what the requirement
 * asks for — but should NOT silently persist forever across unrelated
 * browser sessions/tabs, which better matches how ephemeral "demo" mock
 * data should behave.
 *
 * All reads/writes are wrapped in try/catch: private browsing modes, storage
 * quota errors, or SSR (`window` undefined) must never crash the app — they
 * just fall back to "no persisted data".
 */
@Injectable({ providedIn: 'root' })
export class SessionStorageService {
  private readonly isAvailable = typeof window !== 'undefined' && !!window.sessionStorage;

  get<T>(key: string): T | null {
    if (!this.isAvailable) {
      return null;
    }
    try {
      const raw = window.sessionStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    if (!this.isAvailable) {
      return;
    }
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Quota exceeded or serialization error — persistence is a nice-to-have,
      // never let it break the actual user action that triggered it.
    }
  }

  remove(key: string): void {
    if (!this.isAvailable) {
      return;
    }
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      /* no-op */
    }
  }
}
