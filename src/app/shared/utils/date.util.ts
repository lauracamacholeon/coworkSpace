/** Returns today's date as an ISO "YYYY-MM-DD" string, in local time. */
export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
}

/** Adds `days` (can be negative) to an ISO date string and returns a new ISO date string. */
export function addDaysIso(dateIso: string, days: number): string {
  const date = new Date(`${dateIso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Formats an ISO date ("YYYY-MM-DD") as "DD/MM/YYYY" for display. */
export function formatIsoDate(dateIso: string): string {
  const [year, month, day] = dateIso.split('-');
  return `${day}/${month}/${year}`;
}

/** Converts a JS `Date` (e.g. from MatDatepicker) to an ISO "YYYY-MM-DD" string, in local time. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Converts an ISO "YYYY-MM-DD" string to a local JS `Date` (for binding into MatDatepicker). */
export function fromIsoDate(dateIso: string): Date {
  return new Date(`${dateIso}T00:00:00`);
}
