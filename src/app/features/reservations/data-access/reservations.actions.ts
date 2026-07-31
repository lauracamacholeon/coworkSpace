import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { NewReservationInput, Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationFilters } from './reservations.state';

export const ReservationsApiActions = createActionGroup({
  source: 'Reservations API',
  events: {
    'Load Reservations': emptyProps(),
    'Load Reservations Success': props<{ reservations: Reservation[] }>(),
    'Load Reservations Failure': props<{ error: string }>(),

    'Create Reservation Success': props<{ reservation: Reservation }>(),
    'Create Reservation Failure': props<{ error: string }>(),
    'Create Reservation Validation Failure': props<{ errors: string[] }>(),

    'Update Status Success': props<{ reservation: Reservation }>(),
    'Update Status Failure': props<{ error: string }>(),
  },
});

export const ReservationsPageActions = createActionGroup({
  source: 'Reservations Page',
  events: {
    'Create Reservation': props<{ input: NewReservationInput }>(),
    'Cancel Reservation': props<{ id: string }>(),
    'Complete Reservation': props<{ id: string }>(),
    'Set Filters': props<{ filters: Partial<ReservationFilters> }>(),
    'Clear Filters': emptyProps(),
    'Dismiss Validation Errors': emptyProps(),
  },
});
