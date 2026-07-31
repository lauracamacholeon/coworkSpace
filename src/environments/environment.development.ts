/**
 * Development environment configuration. Used automatically by `ng serve`
 * and `ng build --configuration development` via `fileReplacements` in
 * angular.json. Deliberately NOT importing environment.ts: fileReplacements
 * substitutes this file's content for every import of './environment', so
 * importing that path here would create a self-reference once swapped.
 */
export const environment = {
  production: false,
  appName: 'CoworkSpace',
  appVersion: '1.0.0-dev',

  apiBaseUrl: '/api',
  simulatedLatencyMs: 300,
  cacheTtlMs: 60_000,
  toastDurationMs: 4000,
  defaultReportRangeDays: 30,
  defaultCalendarRangeDays: 6,
  enableStoreDevtools: true,
} as const;
