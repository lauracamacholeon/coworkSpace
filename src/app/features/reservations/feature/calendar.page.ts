import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { EmptyStateComponent } from '@shared/ui';
import { addDaysIso, fromIsoDate, toIsoDate, todayIso } from '@shared/utils';
import { environment } from '@env/environment';
import { selectAllSpaces } from '@features/spaces/data-access';
import { selectAllReservations, ReservationsApiActions } from '../data-access';
import { CalendarGridComponent, ReservationDetailDialogComponent } from '../ui';

@Component({
  selector: 'cw-calendar-page',
  standalone: true,
  imports: [CalendarGridComponent, EmptyStateComponent, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatDatepickerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calendar.page.html',
  styleUrl: './calendar.page.scss',
})
export class CalendarPage implements OnInit {
  private readonly store = inject(Store);
  private readonly dialog = inject(MatDialog);

  /** Bound automatically from the `:spaceId` route param via withComponentInputBinding(). */
  readonly spaceId = input.required<string>();

  protected readonly spaces = toSignal(this.store.select(selectAllSpaces), { initialValue: [] });
  protected readonly space = computed(() => this.spaces().find((s) => s.id === this.spaceId()));

  protected readonly rangeStart = signal(todayIso());
  protected readonly rangeEnd = signal(addDaysIso(todayIso(), environment.defaultCalendarRangeDays));

  protected readonly rangeStartDate = computed(() => fromIsoDate(this.rangeStart()));
  protected readonly rangeEndDate = computed(() => fromIsoDate(this.rangeEnd()));

  private readonly allReservations = toSignal(this.store.select(selectAllReservations), { initialValue: [] });
  protected readonly reservations = computed(() =>
    this.allReservations().filter((r) => r.spaceId === this.spaceId()),
  );

  ngOnInit(): void {
    this.store.dispatch(ReservationsApiActions.loadReservations());
  }

  onRangeStartChange(value: Date | null): void {
    if (value) {
      this.rangeStart.set(toIsoDate(value));
    }
  }

  onRangeEndChange(value: Date | null): void {
    if (value) {
      this.rangeEnd.set(toIsoDate(value));
    }
  }

  onSlotSelected(reservation: Reservation): void {
    this.dialog.open(ReservationDetailDialogComponent, {
      data: reservation,
      width: 'min(480px, 92vw)',
    });
  }
}
