import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { ReservationsApiActions, ReservationsPageActions } from './reservations.actions';
import {
  initialReservationFilters,
  initialReservationsState,
  reservationsAdapter,
} from './reservations.state';

const { selectAll, selectEntities } = reservationsAdapter.getSelectors();

export const reservationsFeature = createFeature({
  name: 'reservations',
  reducer: createReducer(
    initialReservationsState,

    on(ReservationsApiActions.loadReservations, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ReservationsApiActions.loadReservationsSuccess, (state, { reservations }) =>
      reservationsAdapter.setAll(reservations, { ...state, loading: false }),
    ),
    on(ReservationsApiActions.loadReservationsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(ReservationsPageActions.createReservation, (state) => ({
      ...state,
      submitting: true,
      validationErrors: [],
      error: null,
    })),
    on(ReservationsApiActions.createReservationSuccess, (state, { reservation }) =>
      reservationsAdapter.addOne(reservation, { ...state, submitting: false }),
    ),
    on(ReservationsApiActions.createReservationFailure, (state, { error }) => ({
      ...state,
      submitting: false,
      error,
    })),
    on(ReservationsApiActions.createReservationValidationFailure, (state, { errors }) => ({
      ...state,
      submitting: false,
      validationErrors: errors,
    })),
    on(ReservationsPageActions.dismissValidationErrors, (state) => ({
      ...state,
      validationErrors: [],
    })),

    on(ReservationsApiActions.updateStatusSuccess, (state, { reservation }) =>
      reservationsAdapter.upsertOne(reservation, state),
    ),
    on(ReservationsApiActions.updateStatusFailure, (state, { error }) => ({ ...state, error })),

    on(ReservationsPageActions.setFilters, (state, { filters }) => ({
      ...state,
      filters: { ...state.filters, ...filters },
    })),
    on(ReservationsPageActions.clearFilters, (state) => ({
      ...state,
      filters: initialReservationFilters,
    })),
  ),
  extraSelectors: ({ selectReservationsState, selectFilters }) => ({
    selectAllReservations: createSelector(selectReservationsState, selectAll),
    selectReservationEntities: createSelector(selectReservationsState, selectEntities),
    selectFilteredReservations: createSelector(
      createSelector(selectReservationsState, selectAll),
      selectFilters,
      (reservations, filters) =>
        reservations.filter(
          (r) =>
            (!filters.date || r.date === filters.date) &&
            (!filters.spaceId || r.spaceId === filters.spaceId) &&
            (!filters.status || r.status === filters.status),
        ),
    ),
  }),
});
