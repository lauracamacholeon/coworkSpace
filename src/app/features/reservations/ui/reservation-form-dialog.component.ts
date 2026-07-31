import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, take } from 'rxjs';
import { NewReservationInput } from '@core/domain/entities/reservation.entity';
import { Space } from '@core/domain/entities/space.entity';
import {
  ReservationsApiActions,
  ReservationsPageActions,
  selectReservationValidationErrors,
  selectReservationsSubmitting,
} from '@features/reservations/data-access';
import { ReservationFormComponent } from './reservation-form.component';

export interface ReservationFormDialogData {
  readonly spaces: readonly Space[];
  readonly preselectedSpaceId?: string;
}

/**
 * Smart dialog host: owns the store wiring (dispatch + submitting/validation
 * signals) so the presentational `ReservationFormComponent` stays a pure,
 * fully input/output-driven component that's trivial to unit test in
 * isolation. Closes itself automatically on `createReservationSuccess` by
 * listening to the NgRx actions stream, rather than guessing from state
 * transitions.
 */
@Component({
  selector: 'cw-reservation-form-dialog',
  standalone: true,
  imports: [MatDialogModule, ReservationFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 matDialogTitle>Nueva reserva</h2>
    <mat-dialog-content>
      <cw-reservation-form
        [spaces]="data.spaces"
        [preselectedSpaceId]="data.preselectedSpaceId ?? null"
        [submitting]="submitting()"
        [serverErrors]="validationErrors()"
        (submitted)="onSubmit($event)"
        (cancelled)="dialogRef.close()"
      />
    </mat-dialog-content>
  `,
})
export class ReservationFormDialogComponent {
  readonly dialogRef = inject(MatDialogRef<ReservationFormDialogComponent>);
  readonly data = inject<ReservationFormDialogData>(MAT_DIALOG_DATA);

  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  protected readonly submitting = toSignal(this.store.select(selectReservationsSubmitting), {
    initialValue: false,
  });
  protected readonly validationErrors = toSignal(this.store.select(selectReservationValidationErrors), {
    initialValue: [] as string[],
  });

  constructor() {
    this.actions$
      .pipe(ofType(ReservationsApiActions.createReservationSuccess), take(1))
      .subscribe(() => this.dialogRef.close());
  }

  onSubmit(input: NewReservationInput): void {
    this.store.dispatch(ReservationsPageActions.createReservation({ input }));
  }
}
