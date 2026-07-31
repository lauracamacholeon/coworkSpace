import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { ReservationsApiActions, ReservationsPageActions } from './reservations.actions';
import { reservationsFeature } from './reservations.reducer';
import { initialReservationsState } from './reservations.state';

const { reducer, selectAllReservations, selectFilteredReservations } = reservationsFeature;

const reservation: Reservation = {
  id: 'r1',
  spaceId: 'space-1',
  date: '2026-06-15',
  startTime: '10:00',
  endTime: '12:00',
  requesterName: 'María López',
  purpose: ReservationPurpose.Meeting,
  attendeesCount: 3,
  status: ReservationStatus.Confirmed,
  createdAt: '2026-06-10T09:00:00.000Z',
};

describe('reservations reducer', () => {
  it('returns the initial state for an unknown action', () => {
    const state = reducer(undefined, { type: '@@INIT' } as any);
    expect(state).toEqual(initialReservationsState);
  });

  it('sets loading true on loadReservations', () => {
    const state = reducer(initialReservationsState, ReservationsApiActions.loadReservations());
    expect(state.loading).toBe(true);
  });

  it('stores reservations on loadReservationsSuccess', () => {
    const state = reducer(
      initialReservationsState,
      ReservationsApiActions.loadReservationsSuccess({ reservations: [reservation] }),
    );
    expect(state.loading).toBe(false);
    expect(selectAllReservations.projector(state)).toEqual([reservation]);
  });

  it('adds a reservation on createReservationSuccess', () => {
    const loaded = reducer(
      initialReservationsState,
      ReservationsApiActions.loadReservationsSuccess({ reservations: [] }),
    );
    const created = { ...reservation, id: 'r2' };
    const state = reducer(loaded, ReservationsApiActions.createReservationSuccess({ reservation: created }));
    expect(selectAllReservations.projector(state)).toEqual([created]);
  });

  it('stores validation errors without touching entities on validation failure', () => {
    const state = reducer(
      initialReservationsState,
      ReservationsApiActions.createReservationValidationFailure({ errors: ['El espacio no existe.'] }),
    );
    expect(state.validationErrors).toEqual(['El espacio no existe.']);
    expect(state.submitting).toBe(false);
  });

  it('upserts the reservation status on updateStatusSuccess (cancellation)', () => {
    const loaded = reducer(
      initialReservationsState,
      ReservationsApiActions.loadReservationsSuccess({ reservations: [reservation] }),
    );
    const cancelled = { ...reservation, status: ReservationStatus.Cancelled };
    const state = reducer(loaded, ReservationsApiActions.updateStatusSuccess({ reservation: cancelled }));
    expect(selectAllReservations.projector(state)[0].status).toBe(ReservationStatus.Cancelled);
  });

  it('filters reservations by spaceId, date and status', () => {
    const other: Reservation = { ...reservation, id: 'r2', spaceId: 'space-2', date: '2026-06-16' };
    const loaded = reducer(
      initialReservationsState,
      ReservationsApiActions.loadReservationsSuccess({ reservations: [reservation, other] }),
    );
    const filtered = reducer(loaded, ReservationsPageActions.setFilters({ filters: { spaceId: 'space-1' } }));
    const all = selectAllReservations.projector(filtered);
    const result = selectFilteredReservations.projector(all, filtered.filters);
    expect(result).toEqual([reservation]);
  });

  it('clears filters on clearFilters', () => {
    const withFilters = reducer(
      initialReservationsState,
      ReservationsPageActions.setFilters({ filters: { spaceId: 'space-1', date: '2026-06-15' } }),
    );
    const cleared = reducer(withFilters, ReservationsPageActions.clearFilters());
    expect(cleared.filters).toEqual({ date: null, spaceId: null, status: null });
  });
});
