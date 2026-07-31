import { Routes } from '@angular/router';
import { spaceExistsGuard } from '@features/spaces/data-access/space-exists.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'espacios' },
  {
    path: 'espacios',
    loadComponent: () =>
      import('@features/spaces/feature/space-list.page').then((m) => m.SpaceListPage),
    title: 'Espacios · CoworkSpace',
    // Reused across navigations (see CwRouteReuseStrategy): revisiting the
    // space list after opening a calendar/report doesn't re-fetch or
    // re-render from scratch.
    data: { reuse: true },
  },
  {
    path: 'espacios/:spaceId/calendario',
    canActivate: [spaceExistsGuard],
    loadComponent: () =>
      import('@features/reservations/feature/calendar.page').then((m) => m.CalendarPage),
    title: 'Calendario de ocupación · CoworkSpace',
  },
  {
    path: 'reservas',
    loadComponent: () =>
      import('@features/reservations/feature/reservation-list.page').then((m) => m.ReservationListPage),
    title: 'Reservas · CoworkSpace',
  },
  {
    path: 'reportes',
    loadComponent: () =>
      import('@features/reports/feature/report.page').then((m) => m.ReportPage),
    title: 'Reporte de ocupación · CoworkSpace',
  },
  { path: '**', redirectTo: 'espacios' },
];
