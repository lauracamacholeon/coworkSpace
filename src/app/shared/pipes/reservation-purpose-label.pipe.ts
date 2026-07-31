import { Pipe, PipeTransform } from '@angular/core';
import { RESERVATION_PURPOSE_LABELS, ReservationPurpose } from '@core/domain/enums/reservation-purpose.enum';

@Pipe({ name: 'reservationPurposeLabel', standalone: true })
export class ReservationPurposeLabelPipe implements PipeTransform {
  transform(value: ReservationPurpose): string {
    return RESERVATION_PURPOSE_LABELS[value] ?? value;
  }
}
