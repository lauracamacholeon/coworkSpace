import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withPreloading, PreloadAllModules, RouteReuseStrategy } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { InMemoryReservationRepository } from '@core/infrastructure/repositories/in-memory-reservation.repository';
import { ReservationRepository } from '@core/infrastructure/repositories/reservation.repository';
import { InMemorySpaceRepository } from '@core/infrastructure/repositories/in-memory-space.repository';
import { SpaceRepository } from '@core/infrastructure/repositories/space.repository';
import { securityHeadersInterceptor } from '@core/infrastructure/interceptors/security-headers.interceptor';
import { CwRouteReuseStrategy } from '@core/infrastructure/routing/cw-route-reuse-strategy';
import { spacesFeature } from '@features/spaces/data-access/spaces.reducer';
import { SpacesEffects } from '@features/spaces/data-access/spaces.effects';
import { reservationsFeature } from '@features/reservations/data-access/reservations.reducer';
import { ReservationsEffects } from '@features/reservations/data-access/reservations.effects';
import { environment } from '@env/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding(), withPreloading(PreloadAllModules)),
    { provide: RouteReuseStrategy, useClass: CwRouteReuseStrategy },
    provideHttpClient(withInterceptors([securityHeadersInterceptor])),

    // Material needs an async-loaded animations driver; deferred so it never
    // blocks the initial paint and stays out of the critical bundle.
    provideAnimationsAsync(),
    provideNativeDateAdapter(),
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: { duration: environment.toastDurationMs, horizontalPosition: 'end', verticalPosition: 'bottom' },
    },

    // Infrastructure adapters bound to their domain ports (DDD "hexagonal" wiring).
    // Swapping to a real backend later means changing only these two lines.
    { provide: SpaceRepository, useClass: InMemorySpaceRepository },
    { provide: ReservationRepository, useClass: InMemoryReservationRepository },

    // NgRx: global store + per-feature state/effects.
    provideStore(),
    provideState(spacesFeature),
    provideState(reservationsFeature),
    provideEffects([SpacesEffects, ReservationsEffects]),
    provideStoreDevtools({ maxAge: 25, logOnly: !environment.enableStoreDevtools, connectInZone: true }),
  ],
};
