import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationPurposeLabelPipe, ReservationStatusLabelPipe } from '@shared/pipes';
import { formatIsoDate } from '@shared/utils';

/** Purely presentational: receives a Reservation snapshot, no store access needed. */
@Component({
  selector: 'cw-reservation-detail-dialog',
  standalone: true,
  imports: [MatDialogModule, ReservationStatusLabelPipe, ReservationPurposeLabelPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 matDialogTitle>Detalle de la reserva</h2>
    <mat-dialog-content>
      <dl class="cw-detail">
        <div><dt>Solicitante</dt><dd>{{ reservation.requesterName }}</dd></div>
        <div><dt>Fecha</dt><dd>{{ formatIsoDate(reservation.date) }}</dd></div>
        <div><dt>Horario</dt><dd>{{ reservation.startTime }} – {{ reservation.endTime }}</dd></div>
        <div><dt>Propósito</dt><dd>{{ reservation.purpose | reservationPurposeLabel }}</dd></div>
        <div><dt>Personas</dt><dd>{{ reservation.attendeesCount }}</dd></div>
        <div><dt>Estado</dt><dd>{{ reservation.status | reservationStatusLabel }}</dd></div>
      </dl>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .cw-detail {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.9rem;
        margin: 0;
      }
      .cw-detail dt {
        font-size: 0.72rem;
        text-transform: uppercase;
        color: var(--color-text-muted);
      }
      .cw-detail dd {
        margin: 0.15rem 0 0;
        font-weight: 700;
      }

      @media (max-width: 520px) {
        .cw-detail {
          grid-template-columns: 1fr;
        }
        mat-dialog-actions button {
          width: 100%;
        }
      }
    `,
  ],
})
export class ReservationDetailDialogComponent {
  readonly reservation = inject<Reservation>(MAT_DIALOG_DATA);
  protected readonly formatIsoDate = formatIsoDate;
}