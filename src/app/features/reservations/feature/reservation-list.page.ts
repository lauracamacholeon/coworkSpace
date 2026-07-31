import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTableModule } from '@angular/material/table';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { BadgeComponent, BadgeTone, ButtonComponent, ConfirmDialogComponent, EmptyStateComponent, PageLoaderComponent } from '@shared/ui';
import { faCalendarXmark } from '@shared/icons/icons';
import { ReservationPurposeLabelPipe, ReservationStatusLabelPipe } from '@shared/pipes';
import { formatIsoDate, fromIsoDate, toIsoDate } from '@shared/utils';
import { selectAllSpaces, SpacesApiActions } from '@features/spaces/data-access';
import {
  ReservationsApiActions,
  ReservationsPageActions,
  selectFilteredReservations,
  selectReservationFilters,
  selectReservationsLoading,
} from '../data-access';
import { ReservationFormDialogComponent } from '../ui';

const STATUS_TONE: Record<ReservationStatus, BadgeTone> = {
  [ReservationStatus.Confirmed]: 'success',
  [ReservationStatus.Completed]: 'info',
  [ReservationStatus.Cancelled]: 'neutral',
  [ReservationStatus.CancelledWithPenalty]: 'danger',
};

@Component({
  selector: 'cw-reservation-list-page',
  standalone: true,
  imports: [
    ButtonComponent,
    BadgeComponent,
    PageLoaderComponent,
    EmptyStateComponent,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatTableModule,
    ReservationStatusLabelPipe,
    ReservationPurposeLabelPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reservation-list.page.html',
  styleUrl: './reservation-list.page.scss',
})
export class ReservationListPage implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);

  protected readonly spaces = toSignal(this.store.select(selectAllSpaces), { initialValue: [] });
  protected readonly reservations = toSignal(this.store.select(selectFilteredReservations), {
    initialValue: [] as Reservation[],
  });
  protected readonly loading = toSignal(this.store.select(selectReservationsLoading), { initialValue: true });
  protected readonly filters = toSignal(this.store.select(selectReservationFilters), {
    initialValue: { date: null, spaceId: null, status: null },
  });
  protected readonly filterDateValue = computed(() => {
    const date = this.filters().date;
    return date ? fromIsoDate(date) : null;
  });

  protected readonly statusOptions = Object.values(ReservationStatus);
  protected readonly columns: string[] = ['space', 'date', 'time', 'requester', 'purpose', 'status', 'actions'];

  protected readonly spaceNameById = computed(() => {
    const map = new Map<string, string>();
    for (const space of this.spaces()) {
      map.set(space.id, space.name);
    }
    return map;
  });

  protected readonly formatIsoDate = formatIsoDate;
  protected readonly ReservationStatus = ReservationStatus;

  toneFor(status: ReservationStatus): BadgeTone {
    return STATUS_TONE[status];
  }

  ngOnInit(): void {
    this.store.dispatch(ReservationsApiActions.loadReservations());
    this.store.dispatch(SpacesApiActions.loadSpaces());
  }

  onDateFilterChange(value: Date | null): void {
    this.store.dispatch(ReservationsPageActions.setFilters({ filters: { date: value ? toIsoDate(value) : null } }));
  }

  onSpaceFilterChange(value: string): void {
    this.store.dispatch(ReservationsPageActions.setFilters({ filters: { spaceId: value || null } }));
  }

  onStatusFilterChange(value: string): void {
    this.store.dispatch(
      ReservationsPageActions.setFilters({ filters: { status: (value || null) as ReservationStatus | null } }),
    );
  }

  clearFilters(): void {
    this.store.dispatch(ReservationsPageActions.clearFilters());
  }

  cancelReservation(reservation: Reservation): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: 'min(420px, 92vw)',
      data: {
        title: 'Cancelar reserva',
        message: `¿Seguro que deseas cancelar la reserva de ${reservation.requesterName} para el ${formatIsoDate(
          reservation.date,
        )} de ${reservation.startTime} a ${reservation.endTime}? Si faltan menos de 24 horas se aplicará penalización.`,
        confirmLabel: 'Sí, cancelar',
        cancelLabel: 'No, volver',
        destructive: true,
        icon: faCalendarXmark,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.store.dispatch(ReservationsPageActions.cancelReservation({ id: reservation.id }));
      }
    });
  }

  completeReservation(reservation: Reservation): void {
    this.store.dispatch(ReservationsPageActions.completeReservation({ id: reservation.id }));
  }

  openCreateDialog(): void {
    this.dialog.open(ReservationFormDialogComponent, {
      data: { spaces: this.spaces() },
      width: 'min(560px, 92vw)',
      autoFocus: 'first-tabbable',
    });
  }
}
