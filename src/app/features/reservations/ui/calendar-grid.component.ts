import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { addDaysIso, formatIsoDate } from '@shared/utils';

export interface HourSlot {
  readonly hour: number;
  readonly label: string;
  readonly reservation: Reservation | null;
}

export interface DayRow {
  readonly dateIso: string;
  readonly dateLabel: string;
  readonly slots: readonly HourSlot[];
}

const OPENING_HOUR = 8;
const CLOSING_HOUR = 20;

@Component({
  selector: 'cw-calendar-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './calendar-grid.component.html',
  styleUrl: './calendar-grid.component.scss',
})
export class CalendarGridComponent {
  readonly rangeStart = input.required<string>();
  readonly rangeEnd = input.required<string>();
  readonly reservations = input.required<readonly Reservation[]>();
  readonly slotSelected = output<Reservation>();

  protected readonly hours = Array.from({ length: CLOSING_HOUR - OPENING_HOUR }, (_, i) => OPENING_HOUR + i);

  protected readonly days = computed<readonly DayRow[]>(() => {
    const start = this.rangeStart();
    const end = this.rangeEnd();
    const reservations = this.reservations();
    const days: DayRow[] = [];

    let cursor = start;
    let guard = 0;
    while (cursor <= end && guard < 62) {
      const dayReservations = reservations.filter(
        (r) => r.date === cursor && r.status === ReservationStatus.Confirmed,
      );

      const slots: HourSlot[] = this.hours.map((hour) => {
        const label = `${hour.toString().padStart(2, '0')}:00`;
        const reservation =
          dayReservations.find((r) => {
            const startHour = Number(r.startTime.split(':')[0]);
            const endHour = Number(r.endTime.split(':')[0]);
            const endMinute = Number(r.endTime.split(':')[1]);
            const effectiveEndHour = endMinute > 0 ? endHour : endHour - 1;
            return hour >= startHour && hour <= effectiveEndHour;
          }) ?? null;
        return { hour, label, reservation };
      });

      days.push({ dateIso: cursor, dateLabel: formatIsoDate(cursor), slots });
      cursor = addDaysIso(cursor, 1);
      guard++;
    }

    return days;
  });

  onSlotClick(slot: HourSlot): void {
    if (slot.reservation) {
      this.slotSelected.emit(slot.reservation);
    }
  }
}
