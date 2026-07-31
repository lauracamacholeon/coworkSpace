import { Injectable } from '@angular/core';
import { NewReservationInput, Reservation } from '@core/domain/entities/reservation.entity';
import { Space } from '@core/domain/entities/space.entity';
import { BusinessHoursPolicy } from '@core/domain/policies/business-hours.policy';
import { CapacityPolicy } from '@core/domain/policies/capacity.policy';
import { DurationPolicy } from '@core/domain/policies/duration.policy';
import { OverbookingPolicy } from '@core/domain/policies/overbooking.policy';
import { TimeRange } from '@core/domain/value-objects/time-range.vo';
import { ValidationResult, combine, fail } from '@core/domain/value-objects/validation-result.vo';

/**
 * ReservationValidatorService is a domain service that composes every
 * business rule (RN-01, RN-02, RN-03, RN-05) that a reservation must satisfy.
 * It is framework-agnostic aside from the `@Injectable` decorator, which only
 * enables Angular's functional DI (`inject()`) — the logic itself has no
 * Angular dependency and can be unit tested in isolation.
 */
@Injectable({ providedIn: 'root' })
export class ReservationValidatorService {
  validate(
    input: Pick<NewReservationInput, 'date' | 'startTime' | 'endTime' | 'attendeesCount'> & { spaceId: string },
    space: Space | undefined,
    existingReservations: readonly Reservation[],
    excludeReservationId?: string,
  ): ValidationResult {
    if (!space) {
      return fail('El espacio seleccionado no existe.');
    }

    if (!TimeRange.isValidTime(input.startTime) || !TimeRange.isValidTime(input.endTime)) {
      return fail('El formato de hora ingresado no es válido.');
    }

    const range = TimeRange.of(input.startTime, input.endTime);

    return combine([
      BusinessHoursPolicy.validate(range),
      DurationPolicy.validate(range),
      CapacityPolicy.validate(input.attendeesCount, space),
      OverbookingPolicy.validate(
        { spaceId: input.spaceId, date: input.date, range, excludeReservationId },
        existingReservations,
      ),
    ]);
  }
}
