import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap } from 'rxjs';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { CancellationPolicy } from '@core/domain/policies/cancellation.policy';
import { ReservationValidatorService } from '@core/domain/services/reservation-validator.service';
import { ReservationRepository } from '@core/infrastructure/repositories/reservation.repository';
import { NotificationService } from '@shared/notifications/notification.service';
import { selectSpaceEntities } from '@features/spaces/data-access/spaces.selectors';
import { ReservationsApiActions, ReservationsPageActions } from './reservations.actions';
import { selectAllReservations, selectReservationEntities } from './reservations.selectors';

@Injectable()
export class ReservationsEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly reservationRepository = inject(ReservationRepository);
  private readonly validator = inject(ReservationValidatorService);
  private readonly notifications = inject(NotificationService);

  loadReservations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationsApiActions.loadReservations),
      switchMap(() =>
        this.reservationRepository.findAll().pipe(
          map((reservations) => ReservationsApiActions.loadReservationsSuccess({ reservations })),
          catchError((error: Error) =>
            of(
              ReservationsApiActions.loadReservationsFailure({
                error: error.message ?? 'No se pudieron cargar las reservas.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  createReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationsPageActions.createReservation),
      concatLatestFrom(() => [this.store.select(selectSpaceEntities), this.store.select(selectAllReservations)]),
      switchMap(([{ input }, spaceEntities, reservations]) => {
        const space = spaceEntities[input.spaceId];
        const result = this.validator.validate(
          {
            spaceId: input.spaceId,
            date: input.date,
            startTime: input.startTime,
            endTime: input.endTime,
            attendeesCount: input.attendeesCount,
          },
          space,
          reservations,
        );

        if (!result.valid) {
          return of(ReservationsApiActions.createReservationValidationFailure({ errors: [...result.errors] }));
        }

        return this.reservationRepository.create(input).pipe(
          map((reservation) => ReservationsApiActions.createReservationSuccess({ reservation })),
          catchError((error: Error) =>
            of(
              ReservationsApiActions.createReservationFailure({
                error: error.message ?? 'No se pudo crear la reserva.',
              }),
            ),
          ),
        );
      }),
    ),
  );

  createReservationSuccessToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationsApiActions.createReservationSuccess),
        map(() => this.notifications.success('Reserva creada correctamente.')),
      ),
    { dispatch: false },
  );

  cancelReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationsPageActions.cancelReservation),
      concatLatestFrom(() => this.store.select(selectReservationEntities)),
      filter(([{ id }, entities]) => Boolean(entities[id])),
      switchMap(([{ id }, entities]) => {
        const reservation = entities[id]!;
        const nextStatus = CancellationPolicy.resolveStatus(reservation.date, reservation.startTime);
        return this.reservationRepository.updateStatus(id, nextStatus).pipe(
          map((updated) => ReservationsApiActions.updateStatusSuccess({ reservation: updated })),
          catchError((error: Error) =>
            of(ReservationsApiActions.updateStatusFailure({ error: error.message ?? 'No se pudo cancelar la reserva.' })),
          ),
        );
      }),
    ),
  );

  cancelReservationToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReservationsApiActions.updateStatusSuccess),
        map(({ reservation }) => {
          this.notifications.success(`Reserva actualizada a "${reservation.status}".`);
        }),
      ),
    { dispatch: false },
  );

  completeReservation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReservationsPageActions.completeReservation),
      switchMap(({ id }) =>
        this.reservationRepository.updateStatus(id, ReservationStatus.Completed).pipe(
          map((updated) => ReservationsApiActions.updateStatusSuccess({ reservation: updated })),
          catchError((error: Error) =>
            of(ReservationsApiActions.updateStatusFailure({ error: error.message ?? 'No se pudo completar la reserva.' })),
          ),
        ),
      ),
    ),
  );
}
