import { Reservation } from '@core/domain/entities/reservation.entity';
import { ReservationStatus } from '@core/domain/enums/reservation-status.enum';
import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { ValidationResult, fail, ok } from '@core/domain/value-objects/validation-result.vo';

/**
 * RN-01: Prevención de Overbooking.
 * Un espacio no puede tener dos reservas activas ("Confirmada") que se
 * solapen en el mismo horario y fecha.
 */
export class OverbookingPolicy {
  static validate(
    candidate: { spaceId: string; date: string; range: TimeRange; excludeReservationId?: string },
    existingReservations: readonly Reservation[],
  ): ValidationResult {
    const conflict = existingReservations
      .filter((r) => r.id !== candidate.excludeReservationId)
      .filter((r) => r.spaceId === candidate.spaceId)
      .filter((r) => r.date === candidate.date)
      .filter((r) => r.status === ReservationStatus.Confirmed)
      .some((r) => TimeRange.of(r.startTime, r.endTime).overlaps(candidate.range));

    return conflict
      ? fail('El espacio ya tiene una reserva confirmada que se solapa con ese horario.')
      : ok();
  }
}
