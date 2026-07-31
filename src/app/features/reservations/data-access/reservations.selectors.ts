import { createSelector } from '@ngrx/store';
import { reservationsFeature } from './reservations.reducer';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';

export const {
  selectLoading: selectReservationsLoading,
  selectSubmitting: selectReservationsSubmitting,
  selectError: selectReservationsError,
  selectValidationErrors: selectReservationValidationErrors,
  selectFilters: selectReservationFilters,
  selectAllReservations,
  selectReservationEntities,
  selectFilteredReservations,
} = reservationsFeature;

export const selectReservationsBySpace = (spaceId: string) =>
  createSelector(selectAllReservations, (reservations) => reservations.filter((r) => r.spaceId === spaceId));

export const selectConfirmedReservationsBySpace = (spaceId: string) =>
  createSelector(selectReservationsBySpace(spaceId), (reservations) =>
    reservations.filter((r) => r.status === ReservationStatus.Confirmed),
  );
