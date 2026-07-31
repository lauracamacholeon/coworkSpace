import { Pipe, PipeTransform } from '@angular/core';
import { RESERVATION_STATUS_LABELS, ReservationStatus } from '@core/domain/enums/reservation-status.enum';

@Pipe({ name: 'reservationStatusLabel', standalone: true })
export class ReservationStatusLabelPipe implements PipeTransform {
  transform(value: ReservationStatus): string {
    return RESERVATION_STATUS_LABELS[value] ?? value;
  }
}
