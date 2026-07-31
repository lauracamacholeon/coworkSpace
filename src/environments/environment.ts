/**
 * Production environment configuration.
 * Swapped in automatically for `ng build` (default configuration = production)
 * via the `fileReplacements` entry in angular.json. Never import this file's
 * *sibling* (environment.development.ts) directly — always import from
 * '@env/environment' and let the build system pick the right file.
 */
export const environment = {
  production: true,
  appName: 'CoworkSpace',
  appVersion: '1.0.0',

  /** Base URL a real backend would live at. Unused today (mock repositories only). */
  apiBaseUrl: '/api',

  /** Simulated network latency for the in-memory repositories, in milliseconds. */
  simulatedLatencyMs: 300,

  /** Time-to-live for the repository read-through cache, in milliseconds. */
  cacheTtlMs: 60_000,

  /** Auto-dismiss delay for snackbar/toast notifications, in milliseconds. */
  toastDurationMs: 4000,

  /** Default size of the occupancy report lookback window, in days. */
  defaultReportRangeDays: 30,

  /** Default size of the calendar view range, in days. */
  defaultCalendarRangeDays: 6,

  /** Enables Redux DevTools / NgRx Store DevTools connection. */
  enableStoreDevtools: false,
} as const;

export type Environment = typeof environment;
