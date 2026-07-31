import { EntityState, createEntityAdapter } from '@ngrx/entity';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';

export interface ReservationFilters {
  readonly date: string | null;
  readonly spaceId: string | null;
  readonly status: ReservationStatus | null;
}

export interface ReservationsState extends EntityState<Reservation> {
  readonly loading: boolean;
  readonly submitting: boolean;
  readonly error: string | null;
  readonly validationErrors: readonly string[];
  readonly filters: ReservationFilters;
}

export const reservationsAdapter = createEntityAdapter<Reservation>({
  selectId: (reservation) => reservation.id,
  sortComparer: (a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
});

export const initialReservationFilters: ReservationFilters = {
  date: null,
  spaceId: null,
  status: null,
};

export const initialReservationsState: ReservationsState = reservationsAdapter.getInitialState({
  loading: false,
  submitting: false,
  error: null,
  validationErrors: [],
  filters: initialReservationFilters,
});
